from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .services.job_agent import main
from projects_app.models import Profile
import asyncio
import json

from .services.interview_agent import chat_with_interviewer

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def interview_chat_view(request):
    """
    Endpoint pour discuter avec le simulateur d'entretien.
    """
    try:
        history = request.data.get("history", [])
        profile = Profile.objects.get(user=request.user)
        
        # Résumé du profil pour l'agent
        profile_summary = f"""
        Nom: {profile.full_name}
        Titre: {profile.headline}
        Parcours: {profile.story}
        Valeurs: {profile.values}
        Compétences: {json.dumps(profile.translated_skills)}
        """
        
        response_text = asyncio.run(chat_with_interviewer(history, profile_summary))
        
        return Response({"response": response_text})
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def trigger_job_search(request):
    try:
        profile = Profile.objects.get(user=request.user)
        # Note: In a real app, use Celery or BackgroundTasks
        result = asyncio.run(main(profile_id=profile.id))
        return Response({
            "status": "success", 
            "message": "Agent de recherche lance.",
            "data": result.final_output if result else None
        })
    except Profile.DoesNotExist:
        return Response({"status": "error", "message": "Profil non trouve."}, status=404)
    except Exception as e:
        return Response({"status": "error", "message": str(e)}, status=500)
