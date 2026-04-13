from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator


class Profile(models.Model):
    user        = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    full_name   = models.CharField(max_length=200)
    headline    = models.CharField(max_length=255, blank=True, default="",
                                   help_text="Titre professionnel accrocheur")
    story       = models.TextField(blank=True, default="",
                                   help_text="Résumé / profil professionnel")
    values      = models.TextField(blank=True, default="",
                                   help_text="Ce qui compte pour vous")
    aspirations = models.TextField(blank=True, default="",
                                   help_text="Ce que vous visez à long terme")
    skills_context = models.TextField(blank=True, default="",
                                      help_text="Compétences racontées, pas juste des mots-clés")

    # Compétences extraites par l'IA
    translated_skills = models.JSONField(default=dict, blank=True,
                                         help_text="Compétences formalisées par l'IA")

    # ── Informations de contact ───────────────────────────────────────────────
    phone         = models.CharField(max_length=30, blank=True, default="")
    city          = models.CharField(max_length=100, blank=True, default="Dakar")
    country       = models.CharField(max_length=100, blank=True, default="Sénégal")
    linkedin_url  = models.URLField(blank=True, default="")
    github_url    = models.URLField(blank=True, default="")
    portfolio_url = models.URLField(blank=True, default="")

    # Statistiques
    views          = models.IntegerField(default=0)
    matching_score = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )

    # Horodatage
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profil de {self.full_name}"


class WorkExperience(models.Model):
    """Expérience professionnelle structurée pour le CV."""
    profile     = models.ForeignKey(Profile, related_name="work_experiences", on_delete=models.CASCADE)
    company     = models.CharField(max_length=200)
    title       = models.CharField(max_length=200, help_text="Intitulé du poste")
    location    = models.CharField(max_length=200, blank=True, default="")
    start_date  = models.DateField()
    end_date    = models.DateField(null=True, blank=True, help_text="Laisser vide si poste actuel")
    is_current  = models.BooleanField(default=False)
    description = models.TextField(blank=True, default="",
                                   help_text="Missions, réalisations, responsabilités")
    order       = models.PositiveIntegerField(default=0, help_text="Ordre d'affichage")

    class Meta:
        ordering = ["-start_date"]

    def __str__(self):
        return f"{self.title} @ {self.company}"


class Education(models.Model):
    """Formation académique."""
    DEGREE_CHOICES = [
        ("BEPC",      "BEPC / Brevet"),
        ("BAC",       "Baccalauréat"),
        ("BTS",       "BTS"),
        ("DUT",       "DUT"),
        ("LICENCE",   "Licence (Bac+3)"),
        ("MASTER",    "Master (Bac+5)"),
        ("DOCTORAT",  "Doctorat"),
        ("DIPLOME",   "Diplôme professionnel"),
        ("FORMATION", "Formation"),
        ("AUTRE",     "Autre"),
    ]
    profile        = models.ForeignKey(Profile, related_name="educations", on_delete=models.CASCADE)
    institution    = models.CharField(max_length=200, help_text="Nom de l'établissement")
    degree         = models.CharField(max_length=20, choices=DEGREE_CHOICES, default="AUTRE")
    field_of_study = models.CharField(max_length=200, blank=True, default="",
                                      help_text="Spécialité / filière")
    start_year     = models.PositiveIntegerField()
    end_year       = models.PositiveIntegerField(null=True, blank=True,
                                                  help_text="Laisser vide si en cours")
    is_current     = models.BooleanField(default=False)
    description    = models.TextField(blank=True, default="",
                                      help_text="Mention, activités, projets notables")
    location       = models.CharField(max_length=200, blank=True, default="")

    class Meta:
        ordering = ["-start_year"]

    def __str__(self):
        return f"{self.get_degree_display()} — {self.institution}"


class Certification(models.Model):
    """Certifications et diplômes professionnels."""
    profile        = models.ForeignKey(Profile, related_name="certifications", on_delete=models.CASCADE)
    name           = models.CharField(max_length=200, help_text="Nom de la certification")
    issuer         = models.CharField(max_length=200, help_text="Organisme délivrant la certification")
    date_obtained  = models.DateField()
    expiry_date    = models.DateField(null=True, blank=True, help_text="Laisser vide si pas d'expiration")
    credential_id  = models.CharField(max_length=200, blank=True, default="",
                                      help_text="Identifiant / numéro de la certification")
    credential_url = models.URLField(blank=True, default="",
                                     help_text="Lien de vérification")

    class Meta:
        ordering = ["-date_obtained"]

    def __str__(self):
        return f"{self.name} — {self.issuer}"


class Language(models.Model):
    """Langues maîtrisées."""
    LEVEL_CHOICES = [
        ("BASIC",          "Notions de base"),
        ("CONVERSATIONAL", "Niveau conversationnel"),
        ("PROFESSIONAL",   "Niveau professionnel"),
        ("BILINGUAL",      "Bilingue"),
        ("NATIVE",         "Langue maternelle"),
    ]
    profile = models.ForeignKey(Profile, related_name="languages", on_delete=models.CASCADE)
    name    = models.CharField(max_length=100, help_text="Ex : Français, Anglais, Wolof")
    level   = models.CharField(max_length=20, choices=LEVEL_CHOICES, default="CONVERSATIONAL")
    order   = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return f"{self.name} — {self.get_level_display()}"


class Project(models.Model):
    profile      = models.ForeignKey(Profile, related_name="projects", on_delete=models.CASCADE)
    title        = models.CharField(max_length=200)
    description  = models.TextField()
    role         = models.CharField(max_length=100, help_text="Votre rôle spécifique dans ce projet")
    technologies = models.CharField(max_length=255, blank=True,
                                    help_text="Outils ou techniques utilisés")
    link         = models.URLField(blank=True, help_text="Lien vers une preuve (GitHub, photo, article)")
    date_completed = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.title


class Pathway(models.Model):
    PATHWAY_TYPES = [
        ("PROFESSIONAL", "Professionnel"),
        ("PERSONAL",     "Personnel"),
        ("SKILL",        "Compétence/Formation"),
    ]
    profile     = models.ForeignKey(Profile, related_name="pathways",
                                    on_delete=models.CASCADE, null=True, blank=True)
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    type        = models.CharField(max_length=20, choices=PATHWAY_TYPES)
    created_at  = models.DateTimeField(auto_now_add=True)
    is_active   = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.type} — {self.title}"


class Milestone(models.Model):
    pathway      = models.ForeignKey(Pathway, related_name="milestones", on_delete=models.CASCADE)
    title        = models.CharField(max_length=200)
    description  = models.TextField(blank=True)
    due_date     = models.DateField(null=True, blank=True)
    completed    = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.title


class Achievement(models.Model):
    profile      = models.ForeignKey(Profile, related_name="achievements",
                                     on_delete=models.CASCADE, null=True, blank=True)
    title        = models.CharField(max_length=200)
    date_earned  = models.DateField()
    category     = models.CharField(max_length=100)
    evidence_url = models.URLField(blank=True)

    def __str__(self):
        return self.title


class Opportunity(models.Model):
    STATUS_CHOICES = [
        ("NEW",        "Nouveau"),
        ("INTERESTED", "Intéressé"),
        ("APPLIED",    "Postulé"),
        ("REJECTED",   "Pas intéressé"),
    ]
    profile     = models.ForeignKey(Profile, related_name="opportunities", on_delete=models.CASCADE)
    title       = models.CharField(max_length=200)
    company     = models.CharField(max_length=200)
    location    = models.CharField(max_length=200)
    match_score = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    pitch      = models.TextField()
    url        = models.URLField(blank=True)
    posted_at  = models.DateField(null=True, blank=True, help_text="Date de publication de l'annonce sur le web")
    status     = models.CharField(max_length=20, choices=STATUS_CHOICES, default="NEW")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering       = ["-created_at", "-match_score"]
        unique_together = [("profile", "title", "company")]

    def __str__(self):
        return f"{self.title} @ {self.company}"
