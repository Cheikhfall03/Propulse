from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import Profile, Pathway
from .serializers import ProfileSerializer, MilestoneSerializer
from agents_app.services.profiler_agent import translate_profile_skills
import asyncio
import json

@api_view(["POST"])
@permission_classes([AllowAny])
def signup_view(request):
    """
    Crée un nouvel utilisateur et son profil associé.
    """
    username = request.data.get("username")
    password = request.data.get("password")
    email = request.data.get("email")
    first_name = request.data.get("first_name", "")
    last_name = request.data.get("last_name", "")

    if not username or not password:
        return Response({"error": "Nom d'utilisateur et mot de passe requis"}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({"error": "Ce nom d'utilisateur est déjà pris"}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(
        username=username, 
        password=password, 
        email=email,
        first_name=first_name,
        last_name=last_name
    )
    
    # Création du profil associé
    profile = Profile.objects.create(
        user=user, 
        full_name=f"{first_name} {last_name}".strip() or username
    )
    
    token, _ = Token.objects.get_or_create(user=user)
    
    return Response({
        "token": token.key,
        "user_id": user.id,
        "profile_id": profile.id,
        "username": user.username
    }, status=status.HTTP_201_CREATED)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_current_profile(request):
    """
    Récupère le profil de l'utilisateur connecté.
    """
    try:
        profile = Profile.objects.get(user=request.user)
        serializer = ProfileSerializer(profile)
        return Response(serializer.data)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=status.HTTP_404_NOT_FOUND)

@api_view(["GET", "PATCH"])
def profile_detail_view(request, profile_id):
    """
    Récupère ou met à jour les détails d'un profil.
    """
    try:
        profile = Profile.objects.get(id=profile_id)
        if request.method == "PATCH":
            serializer = ProfileSerializer(profile, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = ProfileSerializer(profile)
        return Response(serializer.data)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=status.HTTP_404_NOT_FOUND)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_milestone(request):
    """
    Ajoute un jalon (milestone) à un parcours de l'utilisateur.
    """
    try:
        profile = Profile.objects.get(user=request.user)
        # On crée ou récupère un parcours par défaut si nécessaire
        pathway, _ = Pathway.objects.get_or_create(
            profile=profile, 
            type="PROFESSIONAL",
            defaults={"title": "Mon Parcours Pro"}
        )
        
        data = request.data.copy()
        data["pathway"] = pathway.id
        
        from .serializers import MilestoneSerializer
        serializer = MilestoneSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

@api_view(["POST"])
def translate_skills_view(request, profile_id):
    """
    Déclenche la traduction IA du récit de compétences en compétences formelles.
    """
    try:
        profile = Profile.objects.get(id=profile_id)
        if not profile.skills_context:
            return Response({"error": "Le récit de compétences est vide."}, status=status.HTTP_400_BAD_REQUEST)
        
        # On exécute l'appel IA. Puisque c'est asynchrone, on utilise asyncio.run
        # L'IA ici ne touche pas à la DB, donc pas besoin de sync_to_async à l'intérieur
        result_str = asyncio.run(translate_profile_skills(profile.skills_context))
        
        if result_str:
            clean_json = result_str.replace("```json", "").replace("```", "").strip()
            # Parfois l'IA met du texte avant, on cherche l'accolade
            start_idx = clean_json.find('{')
            end_idx = clean_json.rfind('}') + 1
            if start_idx != -1:
                data = json.loads(clean_json[start_idx:end_idx])
                
                profile.headline = data.get("headline", profile.headline)
                profile.translated_skills = data.get("skills", {})
                profile.save()
                
                return Response({
                    "status": "success",
                    "headline": profile.headline,
                    "translated_skills": profile.translated_skills
                })
        
        return Response({"error": "L'IA n'a pas pu générer de résultat."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

from django.template.loader import render_to_string
from django.http import HttpResponse
from xhtml2pdf import pisa

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def generate_cv_pdf(request):
    """
    Génère un CV PDF basé sur le profil de l'utilisateur.
    """
    try:
        profile = Profile.objects.get(user=request.user)
        html_content = render_to_string("cv_template.html", {"profile": profile})
        
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="CV_{profile.full_name.replace(" ", "_")}.pdf"'
        
        # Création du PDF
        pisa_status = pisa.CreatePDF(html_content, dest=response)
        
        if pisa_status.err:
            return Response({"error": "Erreur lors de la génération du PDF"}, status=500)
            
        return response
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_opportunity_status(request, opportunity_id):
    """
    Met à jour le statut d'une opportunité.
    """
    try:
        opportunity = Opportunity.objects.get(id=opportunity_id, profile__user=request.user)
        new_status = request.data.get("status")
        if new_status in [choice[0] for choice in Opportunity.STATUS_CHOICES]:
            opportunity.status = new_status
            opportunity.save()
            return Response({"status": "success", "new_status": opportunity.status})
        return Response({"error": "Statut invalide."}, status=400)
    except Opportunity.DoesNotExist:
        return Response({"error": "Opportunité non trouvée."}, status=404)
