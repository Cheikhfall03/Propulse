from django.db import models
from projects_app.models import Profile


class InterviewSession(models.Model):
    """
    Persiste l'historique d'une session de simulation d'entretien.
    Chaque session appartient à un profil et stocke les messages en JSON.
    """
    profile    = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="interview_sessions",
    )
    messages   = models.JSONField(
        default=list,
        help_text='[{"role": "user"|"assistant", "content": "..."}]',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Session d'entretien #{self.pk} — {self.profile.full_name}"
