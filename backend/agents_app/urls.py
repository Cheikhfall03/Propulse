from django.urls import path
from .views import (
    trigger_job_search,
    interview_chat_view,
    task_status_view,
    list_interview_sessions,
    delete_interview_session,
)

urlpatterns = [
    # Scout Agent
    path("search-jobs/",                          trigger_job_search,        name="search_jobs"),
    path("task-status/<str:task_id>/",            task_status_view,          name="task_status"),

    # Simulateur d'entretien
    path("interview-chat/",                       interview_chat_view,        name="interview_chat"),
    path("interview-sessions/",                   list_interview_sessions,    name="interview_sessions"),
    path("interview-sessions/<int:session_id>/",  delete_interview_session,  name="delete_interview_session"),
]
