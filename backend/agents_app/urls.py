from django.urls import path
from .views import trigger_job_search, interview_chat_view

urlpatterns = [
    path("search-jobs/", trigger_job_search, name="search_jobs"),
    path("interview-chat/", interview_chat_view, name="interview_chat"),
]
