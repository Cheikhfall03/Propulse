from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Profile, Project, Pathway, Milestone, Achievement, Opportunity

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name"]

class OpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunity
        fields = "__all__"

class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Milestone
        fields = "__all__"

class PathwaySerializer(serializers.ModelSerializer):
    milestones = MilestoneSerializer(many=True, read_only=True)
    class Meta:
        model = Pathway
        fields = "__all__"

class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = "__all__"

class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = "__all__"

class ProfileSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source="user", read_only=True)
    projects = ProjectSerializer(many=True, read_only=True)
    pathways = PathwaySerializer(many=True, read_only=True)
    achievements = AchievementSerializer(many=True, read_only=True)
    opportunities = OpportunitySerializer(many=True, read_only=True)
    
    class Meta:
        model = Profile
        fields = "__all__"
