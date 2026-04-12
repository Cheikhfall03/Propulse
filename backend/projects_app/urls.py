from django.urls import path
from .views import translate_skills_view, profile_detail_view, signup_view, get_current_profile, add_milestone, update_opportunity_status, generate_cv_pdf

urlpatterns = [
    path("signup/", signup_view, name="signup"),
    path("me/", get_current_profile, name="current_profile"),
    path("export-cv/", generate_cv_pdf, name="export_cv"),
    path("add-milestone/", add_milestone, name="add_milestone"),
    path("profile/<int:profile_id>/", profile_detail_view, name="profile_detail"),
    path("profile/<int:profile_id>/translate/", translate_skills_view, name="translate_profile_skills"),
    path("opportunity/<int:opportunity_id>/status/", update_opportunity_status, name="update_opportunity_status"),
]
