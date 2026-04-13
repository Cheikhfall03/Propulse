from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    Profile, Project, Pathway, Milestone, Achievement, Opportunity,
    WorkExperience, Education, Certification, Language,
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ["id", "username", "email", "first_name", "last_name"]


class OpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model  = Opportunity
        fields = [
            "id", "title", "company", "location",
            "match_score", "pitch", "url", "posted_at", "status", "created_at",
        ]
        read_only_fields = [
            "id", "title", "company", "location",
            "match_score", "pitch", "url", "posted_at", "created_at",
        ]


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Milestone
        fields = ["id", "pathway", "title", "description", "due_date", "completed", "completed_at"]


class PathwaySerializer(serializers.ModelSerializer):
    milestones = MilestoneSerializer(many=True, read_only=True)

    class Meta:
        model  = Pathway
        fields = ["id", "title", "description", "type", "created_at", "is_active", "milestones"]


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Project
        fields = [
            "id", "title", "description", "role",
            "technologies", "link", "date_completed",
        ]


class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Achievement
        fields = ["id", "title", "date_earned", "category", "evidence_url"]


# ── Nouvelles sections CV ──────────────────────────────────────────────────────

class WorkExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WorkExperience
        fields = [
            "id", "company", "title", "location",
            "start_date", "end_date", "is_current", "description", "order",
        ]


class EducationSerializer(serializers.ModelSerializer):
    degree_display = serializers.CharField(source="get_degree_display", read_only=True)

    class Meta:
        model  = Education
        fields = [
            "id", "institution", "degree", "degree_display", "field_of_study",
            "start_year", "end_year", "is_current", "description", "location",
        ]


class CertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Certification
        fields = [
            "id", "name", "issuer", "date_obtained",
            "expiry_date", "credential_id", "credential_url",
        ]


class LanguageSerializer(serializers.ModelSerializer):
    level_display = serializers.CharField(source="get_level_display", read_only=True)

    class Meta:
        model  = Language
        fields = ["id", "name", "level", "level_display", "order"]


# ── Profil complet (lecture) ───────────────────────────────────────────────────

class ProfileSerializer(serializers.ModelSerializer):
    user_details     = UserSerializer(source="user", read_only=True)
    projects         = ProjectSerializer(many=True, read_only=True)
    pathways         = PathwaySerializer(many=True, read_only=True)
    achievements     = AchievementSerializer(many=True, read_only=True)
    opportunities    = OpportunitySerializer(many=True, read_only=True)
    work_experiences = WorkExperienceSerializer(many=True, read_only=True)
    educations       = EducationSerializer(many=True, read_only=True)
    certifications   = CertificationSerializer(many=True, read_only=True)
    languages        = LanguageSerializer(many=True, read_only=True)

    class Meta:
        model  = Profile
        fields = [
            "id",
            # Identité narrative
            "full_name", "headline", "story", "values", "aspirations", "skills_context",
            # Contact
            "phone", "city", "country", "linkedin_url", "github_url", "portfolio_url",
            # IA
            "translated_skills",
            # Stats
            "views", "matching_score", "updated_at",
            # Relations
            "user_details",
            "work_experiences", "educations", "certifications", "languages",
            "projects", "pathways", "achievements", "opportunities",
        ]
        read_only_fields = [
            "id", "translated_skills", "matching_score", "views", "updated_at",
        ]


# ── Profil écriture (PATCH) ────────────────────────────────────────────────────

class ProfileWriteSerializer(serializers.ModelSerializer):
    """Champs éditables directement sur le profil (récit + contact)."""
    class Meta:
        model  = Profile
        fields = [
            # Narratif
            "full_name", "headline", "story", "values", "aspirations", "skills_context",
            # Contact
            "phone", "city", "country", "linkedin_url", "github_url", "portfolio_url",
        ]
