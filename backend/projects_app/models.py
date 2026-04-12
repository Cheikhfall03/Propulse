from django.db import models
from django.contrib.auth.models import User

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    full_name = models.CharField(max_length=200)
    headline = models.CharField(max_length=255, blank=True, help_text="Titre professionnel accrocheur")
    story = models.TextField(help_text="Votre parcours fidèle et authentique (récit)")
    values = models.TextField(help_text="Ce qui compte pour vous (ex: impact social, autonomie, innovation)")
    aspirations = models.TextField(help_text="Ce que vous visez à long terme")
    skills_context = models.TextField(help_text="Compétences racontées, pas juste des mots-clés")
    
    # Stockage des compétences extraites par l'IA (format JSON : {"skill": "niveau/contexte"})
    translated_skills = models.JSONField(default=dict, blank=True, help_text="Compétences formalisées par l'IA")
    
    # Statistiques dynamiques (déjà présentes en migration)
    views = models.IntegerField(default=0)
    matching_score = models.IntegerField(default=0)
    
    def __str__(self):
        return f"Profil de {self.full_name}"

class Project(models.Model):
    profile = models.ForeignKey(Profile, related_name="projects", on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    role = models.CharField(max_length=100, help_text="Votre rôle spécifique dans ce projet")
    technologies = models.CharField(max_length=255, blank=True, help_text="Outils ou techniques utilisés")
    link = models.URLField(blank=True, help_text="Lien vers une preuve (GitHub, photo, article)")
    date_completed = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.title

class Pathway(models.Model):
    PATHWAY_TYPES = [
        ("PROFESSIONAL", "Professionnel"),
        ("PERSONAL", "Personnel"),
        ("SKILL", "Compétence/Formation"),
    ]
    profile = models.ForeignKey(Profile, related_name="pathways", on_delete=models.CASCADE, null=True, blank=True)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    type = models.CharField(max_length=20, choices=PATHWAY_TYPES)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.type} - {self.title}"

class Milestone(models.Model):
    pathway = models.ForeignKey(Pathway, related_name="milestones", on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    due_date = models.DateField(null=True, blank=True)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.title

class Achievement(models.Model):
    profile = models.ForeignKey(Profile, related_name="achievements", on_delete=models.CASCADE, null=True, blank=True)
    title = models.CharField(max_length=200)
    date_earned = models.DateField()
    category = models.CharField(max_length=100)
    evidence_url = models.URLField(blank=True)

    def __str__(self):
        return self.title

class Opportunity(models.Model):
    STATUS_CHOICES = [
        ("NEW", "Nouveau"),
        ("INTERESTED", "Intéressé"),
        ("APPLIED", "Postulé"),
        ("REJECTED", "Pas intéressé")
    ]
    profile = models.ForeignKey(Profile, related_name="opportunities", on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    company = models.CharField(max_length=200)
    location = models.CharField(max_length=200)
    match_score = models.IntegerField(default=0)
    pitch = models.TextField()
    url = models.URLField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="NEW")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} @ {self.company}"
