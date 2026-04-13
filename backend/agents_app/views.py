import json

from celery.result import AsyncResult
from kombu.exceptions import OperationalError
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle

from projects_app.models import Profile
from .models import InterviewSession
from .services.llm_config import LLMConfigurationError
from .services.interview_agent import chat_with_interviewer
from .tasks import search_jobs_task


# ---------------------------------------------------------------------------
# Throttle dédié aux endpoints IA (10 appels / heure / utilisateur)
# ---------------------------------------------------------------------------
class AIThrottle(UserRateThrottle):
    scope = "ai"


# ---------------------------------------------------------------------------
# Simulateur d'entretien
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@throttle_classes([AIThrottle])
def interview_chat_view(request):
    """
    POST /api/agents/interview-chat/

    Body (optionnel) :
      { "session_id": <int>,   ← reprend une session existante
        "message": "..." }     ← nouveau message utilisateur

    Si session_id est absent, une nouvelle session est créée.
    Retourne : { "response": "...", "session_id": <int>, "messages": [...] }
    """
    try:
        profile = Profile.objects.select_related("user").get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    session_id   = request.data.get("session_id")
    user_message = request.data.get("message", "").strip()

    # ── Chargement ou création de session ────────────────────────────────────
    if session_id:
        try:
            session = InterviewSession.objects.get(id=session_id, profile=profile)
        except InterviewSession.DoesNotExist:
            return Response({"error": "Session introuvable."}, status=404)
    else:
        session = InterviewSession.objects.create(profile=profile, messages=[])

    # ── Construction de l'historique ─────────────────────────────────────────
    history = list(session.messages)
    if user_message:
        history.append({"role": "user", "content": user_message})

    # ── Appel de l'agent ─────────────────────────────────────────────────────
    profile_summary = (
        f"Nom: {profile.full_name}\n"
        f"Titre: {profile.headline}\n"
        f"Parcours: {profile.story}\n"
        f"Valeurs: {profile.values}\n"
        f"Compétences: {json.dumps(profile.translated_skills or {}, ensure_ascii=False)}"
    )

    try:
        response_text = chat_with_interviewer(history, profile_summary)
    except LLMConfigurationError as e:
        return Response({"error": str(e)}, status=503)
    except Exception as e:
        return Response({"error": f"Erreur de l'agent : {str(e)}"}, status=500)

    # ── Sauvegarde de la session ──────────────────────────────────────────────
    history.append({"role": "assistant", "content": response_text})
    session.messages = history
    session.save(update_fields=["messages", "updated_at"])

    return Response({
        "response":   response_text,
        "session_id": session.id,
        "messages":   history,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_interview_sessions(request):
    """GET /api/agents/interview-sessions/ — liste les sessions de l'utilisateur."""
    try:
        profile = Profile.objects.get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    sessions = InterviewSession.objects.filter(profile=profile).values(
        "id", "created_at", "updated_at"
    )
    return Response(list(sessions))


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_interview_session(request, session_id):
    """DELETE /api/agents/interview-sessions/<id>/ — supprime une session."""
    try:
        profile = Profile.objects.get(user=request.user)
        session = InterviewSession.objects.get(id=session_id, profile=profile)
        session.delete()
        return Response({"status": "deleted"})
    except (Profile.DoesNotExist, InterviewSession.DoesNotExist):
        return Response({"error": "Session introuvable."}, status=404)


# ---------------------------------------------------------------------------
# Scout Agent (Celery)
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@throttle_classes([AIThrottle])
def trigger_job_search(request):
    """
    POST /api/agents/search-jobs/
    Dispatch la tâche de recherche en arrière-plan.
    Retourne immédiatement un task_id pour le polling.
    """
    try:
        profile = Profile.objects.select_related("user").get(user=request.user)
    except Profile.DoesNotExist:
        return Response({"error": "Profil non trouvé."}, status=404)

    user_email = profile.user.email if profile.user else ""

    try:
        task = search_jobs_task.delay(
            profile_id=profile.id,
            user_email=user_email,
        )
    except OperationalError:
        return Response(
            {"error": "Le service de file d'attente est indisponible. Démarrez Redis puis le worker Celery."},
            status=503,
        )

    return Response({
        "status":  "queued",
        "task_id": task.id,
        "message": "La recherche a démarré en arrière-plan. Utilisez /task-status/<task_id>/ pour suivre l'avancement.",
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def task_status_view(request, task_id: str):
    """
    GET /api/agents/task-status/<task_id>/
    Retourne l'état de la tâche Celery :
      PENDING | STARTED | SUCCESS | FAILURE | RETRY
    """
    result = AsyncResult(task_id)

    payload = {
        "task_id": task_id,
        "status":  result.status,
    }

    if result.successful():
        payload["data"] = result.result
    elif result.failed():
        payload["error"] = str(result.result)

    return Response(payload)
