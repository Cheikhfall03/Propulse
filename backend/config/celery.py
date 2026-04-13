"""
Configuration Celery pour ProPulse.
Les tâches IA longues (job search) tournent en arrière-plan via Redis.
"""
import os
from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("propulse")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
