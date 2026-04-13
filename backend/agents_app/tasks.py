"""
Tâches Celery pour ProPulse.
Les appels IA longs (30-60s) sont exécutés en arrière-plan
afin de ne pas bloquer les requêtes HTTP.
"""
from celery import shared_task
from .services.job_agent import run_job_search


@shared_task(
    bind=True,
    name="agents_app.search_jobs",
    max_retries=2,
    default_retry_delay=60,
    time_limit=300,
    soft_time_limit=240,
)
def search_jobs_task(self, profile_id: int, user_email: str | None = None):
    """
    Lance la recherche d'opportunités pour un profil donné.

    Args:
        profile_id: ID du profil Django.
        user_email: Email de l'utilisateur pour le rapport (optionnel).

    Returns:
        Dict avec opportunities et report_text, ou None.
    """
    try:
        return run_job_search(profile_id=profile_id, user_email=user_email)
    except Exception as exc:
        raise self.retry(exc=exc)
