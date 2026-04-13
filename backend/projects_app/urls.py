from django.urls import path
from .views import (
    signup_view,
    get_current_profile,
    profile_detail_view,
    add_milestone,
    translate_skills_view,
    update_opportunity_status,
    generate_cv_pdf,
    password_reset_request,
    password_reset_confirm,
    change_password,
    # Sections CV
    work_experience_create, work_experience_detail,
    education_create,       education_detail,
    certification_create,   certification_detail,
    language_create,        language_detail,
)

urlpatterns = [
    # Auth
    path("signup/",                 signup_view,            name="signup"),
    path("password-reset/",         password_reset_request, name="password_reset"),
    path("password-reset-confirm/", password_reset_confirm, name="password_reset_confirm"),
    path("change-password/",        change_password,        name="change_password"),

    # Profil
    path("me/",                                      get_current_profile,       name="current_profile"),
    path("export-cv/",                               generate_cv_pdf,           name="export_cv"),
    path("add-milestone/",                           add_milestone,             name="add_milestone"),
    path("profile/<int:profile_id>/",                profile_detail_view,       name="profile_detail"),
    path("profile/<int:profile_id>/translate/",      translate_skills_view,     name="translate_skills"),
    path("opportunity/<int:opportunity_id>/status/", update_opportunity_status, name="update_opportunity_status"),

    # Sections CV
    path("work-experience/",              work_experience_create, name="work_experience_create"),
    path("work-experience/<int:item_id>/", work_experience_detail, name="work_experience_detail"),

    path("education/",              education_create, name="education_create"),
    path("education/<int:item_id>/", education_detail, name="education_detail"),

    path("certification/",              certification_create, name="certification_create"),
    path("certification/<int:item_id>/", certification_detail, name="certification_detail"),

    path("language/",              language_create, name="language_create"),
    path("language/<int:item_id>/", language_detail, name="language_detail"),
]
