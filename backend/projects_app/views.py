import json

from django.contrib.auth.models import User
from django.contrib.auth.forms import PasswordResetForm, SetPasswordForm
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.http import HttpResponse

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .cv_pdf import build_cv_pdf

from .models import Profile, Pathway, Opportunity, WorkExperience, Education, Certification, Language
from .serializers import (
    ProfileSerializer, ProfileWriteSerializer, MilestoneSerializer,
    WorkExperienceSerializer, EducationSerializer,
    CertificationSerializer, LanguageSerializer,
)
from agents_app.services.llm_config import LLMConfigurationError
from agents_app.services.profiler_agent import translate_profile_skills


# ─────────────────────────────────────────────────────────────────────────────
# Auth
# ─────────────────────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([AllowAny])
def signup_view(request):
    """POST /api/projects/signup/ — crée un utilisateur et son profil."""
    username   = request.data.get("username", "").strip()
    password   = request.data.get("password", "")
    email      = request.data.get("email", "").strip()
    first_name = request.data.get("first_name", "").strip()
    last_name  = request.data.get("last_name", "").strip()

    if not username or not password:
        return Response(
            {"error": "Nom d'utilisateur et mot de passe requis"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(password) < 8:
        return Response(
            {"error": "Le mot de passe doit contenir au moins 8 caractères."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(username=username).exists():
        return Response(
            {"error": "Ce nom d'utilisateur est déjà pris"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.create_user(
        username=username,
        password=password,
        email=email,
        first_name=first_name,
        last_name=last_name,
    )
    profile = Profile.objects.create(
        user=user,
        full_name=f"{first_name} {last_name}".strip() or username,
    )
    token, _ = Token.objects.get_or_create(user=user)

    return Response(
        {
            "token":      token.key,
            "user_id":    user.id,
            "profile_id": profile.id,
            "username":   user.username,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_request(request):
    """
    POST /api/projects/password-reset/
    Body : { "email": "..." }
    Envoie un email avec le lien de réinitialisation via Django.
    """
    email = request.data.get("email", "").strip()
    if not email:
        return Response({"error": "Email requis."}, status=400)

    form = PasswordResetForm({"email": email})
    if form.is_valid():
        form.save(
            request            = request,
            use_https          = request.is_secure(),
            from_email         = None,
            email_template_name= "registration/password_reset_email.html",
        )
    # On retourne toujours 200 pour ne pas révéler si l'email existe
    return Response({"status": "Si un compte existe avec cet email, un lien vous a été envoyé."})


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    """
    POST /api/projects/password-reset-confirm/
    Body : { "uid": "...", "token": "...", "new_password": "..." }
    """
    uid          = request.data.get("uid", "")
    token        = request.data.get("token", "")
    new_password = request.data.get("new_password", "")

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user    = User.objects.get(pk=user_id)
    except (TypeError, ValueError, User.DoesNotExist):
        return Response({"error": "Lien invalide."}, status=400)

    if not default_token_generator.check_token(user, token):
        return Response({"error": "Lien expiré ou invalide."}, status=400)

    form = SetPasswordForm(user, {"new_password1": new_password, "new_password2": new_password})
    if form.is_valid():
        form.save()
        return Response({"status": "Mot de passe mis à jour avec succès."})
    return Response({"error": form.errors}, status=400)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    """
    POST /api/projects/change-password/
    Body : { "old_password": "...", "new_password": "..." }
    """
    old_password = request.data.get("old_password", "")
    new_password = request.data.get("new_password", "")

    if not request.user.check_password(old_password):
        return Response({"error": "Ancien mot de passe incorrect."}, status=400)
    if len(new_password) < 8:
        return Response({"error": "Le nouveau mot de passe doit contenir au moins 8 caractères."}, status=400)

    request.user.set_password(new_password)
    request.user.save()
    # Invalider le token actuel et en générer un nouveau
    Token.objects.filter(user=request.user).delete()
    token, _ = Token.objects.get_or_create(user=request.user)
    return Response({"status": "Mot de passe mis à jour.", "token": token.key})


# ─────────────────────────────────────────────────────────────────────────────
# Profil
# ─────────────────────────────────────────────────────────────────────────────

def _get_profile_queryset():
    return Profile.objects.select_related("user").prefetch_related(
        "work_experiences",
        "educations",
        "certifications",
        "languages",
        "projects",
        "pathways__milestones",
        "achievements",
        "opportunities",
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_current_profile(request):
    """GET /api/projects/me/ — profil de l'utilisateur connecté."""
    try:
        profile = _get_profile_queryset().get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)
    return Response(ProfileSerializer(profile).data)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def profile_detail_view(request, profile_id):
    """
    GET  /api/projects/profile/<id>/ — lire un profil (le sien uniquement)
    PATCH /api/projects/profile/<id>/ — mettre à jour son propre profil
    """
    try:
        profile = _get_profile_queryset().get(id=profile_id)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    # On ne permet de voir/modifier que son propre profil
    if profile.user != request.user:
        return Response({"error": "Accès refusé."}, status=403)

    if request.method == "PATCH":
        serializer = ProfileWriteSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(ProfileSerializer(_get_profile_queryset().get(id=profile_id)).data)
        return Response(serializer.errors, status=400)

    return Response(ProfileSerializer(profile).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_milestone(request):
    """POST /api/projects/add-milestone/ — ajoute un jalon au parcours professionnel."""
    try:
        profile = Profile.objects.get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    pathway, _ = Pathway.objects.get_or_create(
        profile=profile,
        type="PROFESSIONAL",
        defaults={"title": "Mon Parcours Pro"},
    )

    data            = request.data.copy()
    data["pathway"] = pathway.id

    serializer = MilestoneSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def translate_skills_view(request, profile_id):
    """
    POST /api/projects/profile/<id>/translate/
    Déclenche la traduction IA du récit de compétences.
    """
    try:
        profile = Profile.objects.get(id=profile_id)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    if profile.user != request.user:
        return Response({"error": "Accès refusé."}, status=403)

    if not profile.skills_context:
        return Response({"error": "Le récit de compétences est vide."}, status=400)

    try:
        result_str = translate_profile_skills(profile.skills_context)
    except LLMConfigurationError as exc:
        return Response({"error": str(exc)}, status=503)

    if result_str:
        clean_json = result_str.replace("```json", "").replace("```", "").strip()
        start = clean_json.find("{")
        end   = clean_json.rfind("}") + 1
        if start != -1:
            try:
                data = json.loads(clean_json[start:end])
                profile.headline          = data.get("headline", profile.headline)
                profile.translated_skills = data.get("skills", {})
                profile.save(update_fields=["headline", "translated_skills"])
                return Response({
                    "status":           "success",
                    "headline":         profile.headline,
                    "translated_skills": profile.translated_skills,
                })
            except json.JSONDecodeError:
                pass

    return Response({"error": "L'IA n'a pas pu générer de résultat."}, status=500)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_opportunity_status(request, opportunity_id):
    """PATCH /api/projects/opportunity/<id>/status/ — met à jour le statut."""
    try:
        opportunity = Opportunity.objects.get(
            id=opportunity_id,
            profile__user=request.user,
        )
    except Opportunity.DoesNotExist:
        return Response({"error": "Opportunité non trouvée."}, status=404)

    new_status = request.data.get("status")
    valid_statuses = [c[0] for c in Opportunity.STATUS_CHOICES]
    if new_status not in valid_statuses:
        return Response(
            {"error": f"Statut invalide. Valeurs acceptées : {valid_statuses}"},
            status=400,
        )

    opportunity.status = new_status
    opportunity.save(update_fields=["status"])
    return Response({"status": "success", "new_status": opportunity.status})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def generate_cv_pdf(request):
    """GET /api/projects/export-cv/ — génère le CV en PDF."""
    try:
        profile = _get_profile_queryset().get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    try:
        pdf_bytes = build_cv_pdf(profile)
    except Exception as exc:
        return Response({"error": f"Erreur lors de la génération du PDF: {exc}"}, status=500)

    safe_name = (profile.full_name or "CV").replace(" ", "_")
    response = HttpResponse(pdf_bytes, content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="CV_{safe_name}.pdf"'
    return response


# ─────────────────────────────────────────────────────────────────────────────
# Sections CV — helper générique
# ─────────────────────────────────────────────────────────────────────────────

def _get_profile_or_403(request):
    """Retourne le profil de l'utilisateur ou lève une Response d'erreur."""
    try:
        return Profile.objects.get(user=request.user), None
    except Profile.DoesNotExist:
        return None, Response({"error": "Profil non trouvé."}, status=404)


def _cv_section_view(request, Model, Serializer, item_id=None):
    """
    Générique pour les sections CV.
    POST   → crée un item lié au profil
    PATCH  → met à jour l'item (si item_id fourni)
    DELETE → supprime l'item (si item_id fourni)
    """
    profile, err = _get_profile_or_403(request)
    if err:
        return err

    if request.method == "POST":
        serializer = Serializer(data=request.data)
        if serializer.is_valid():
            serializer.save(profile=profile)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    # PATCH ou DELETE nécessitent item_id
    try:
        item = Model.objects.get(id=item_id, profile=profile)
    except Model.DoesNotExist:
        return Response({"error": "Élément introuvable."}, status=404)

    if request.method == "PATCH":
        serializer = Serializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        item.delete()
        return Response(status=204)


# ── Expériences professionnelles ───────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def work_experience_create(request):
    """POST /api/projects/work-experience/"""
    return _cv_section_view(request, WorkExperience, WorkExperienceSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def work_experience_detail(request, item_id):
    """PATCH|DELETE /api/projects/work-experience/<id>/"""
    return _cv_section_view(request, WorkExperience, WorkExperienceSerializer, item_id)


# ── Formations ─────────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def education_create(request):
    """POST /api/projects/education/"""
    return _cv_section_view(request, Education, EducationSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def education_detail(request, item_id):
    """PATCH|DELETE /api/projects/education/<id>/"""
    return _cv_section_view(request, Education, EducationSerializer, item_id)


# ── Certifications ─────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def certification_create(request):
    """POST /api/projects/certification/"""
    return _cv_section_view(request, Certification, CertificationSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def certification_detail(request, item_id):
    """PATCH|DELETE /api/projects/certification/<id>/"""
    return _cv_section_view(request, Certification, CertificationSerializer, item_id)


# ── Langues ────────────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def language_create(request):
    """POST /api/projects/language/"""
    return _cv_section_view(request, Language, LanguageSerializer)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def language_detail(request, item_id):
    """PATCH|DELETE /api/projects/language/<id>/"""
    return _cv_section_view(request, Language, LanguageSerializer, item_id)
