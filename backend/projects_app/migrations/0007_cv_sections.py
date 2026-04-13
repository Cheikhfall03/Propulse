from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("projects_app", "0006_profile_updated_at_alter_fields_blank"),
    ]

    operations = [
        # ── Champs contact sur Profile ────────────────────────────────────────
        migrations.AddField(
            model_name="profile",
            name="phone",
            field=models.CharField(blank=True, default="", max_length=30),
        ),
        migrations.AddField(
            model_name="profile",
            name="city",
            field=models.CharField(blank=True, default="Dakar", max_length=100),
        ),
        migrations.AddField(
            model_name="profile",
            name="country",
            field=models.CharField(blank=True, default="Sénégal", max_length=100),
        ),
        migrations.AddField(
            model_name="profile",
            name="linkedin_url",
            field=models.URLField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="profile",
            name="github_url",
            field=models.URLField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="profile",
            name="portfolio_url",
            field=models.URLField(blank=True, default=""),
        ),

        # ── WorkExperience ────────────────────────────────────────────────────
        migrations.CreateModel(
            name="WorkExperience",
            fields=[
                ("id",          models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("company",     models.CharField(max_length=200)),
                ("title",       models.CharField(help_text="Intitulé du poste", max_length=200)),
                ("location",    models.CharField(blank=True, default="", max_length=200)),
                ("start_date",  models.DateField()),
                ("end_date",    models.DateField(blank=True, null=True, help_text="Laisser vide si poste actuel")),
                ("is_current",  models.BooleanField(default=False)),
                ("description", models.TextField(blank=True, default="")),
                ("order",       models.PositiveIntegerField(default=0)),
                ("profile",     models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="work_experiences", to="projects_app.profile")),
            ],
            options={"ordering": ["-start_date"]},
        ),

        # ── Education ─────────────────────────────────────────────────────────
        migrations.CreateModel(
            name="Education",
            fields=[
                ("id",             models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("institution",    models.CharField(max_length=200)),
                ("degree",         models.CharField(
                    choices=[
                        ("BEPC","BEPC / Brevet"),("BAC","Baccalauréat"),("BTS","BTS"),
                        ("DUT","DUT"),("LICENCE","Licence (Bac+3)"),("MASTER","Master (Bac+5)"),
                        ("DOCTORAT","Doctorat"),("DIPLOME","Diplôme professionnel"),
                        ("FORMATION","Formation"),("AUTRE","Autre"),
                    ],
                    default="AUTRE", max_length=20,
                )),
                ("field_of_study", models.CharField(blank=True, default="", max_length=200)),
                ("start_year",     models.PositiveIntegerField()),
                ("end_year",       models.PositiveIntegerField(blank=True, null=True)),
                ("is_current",     models.BooleanField(default=False)),
                ("description",    models.TextField(blank=True, default="")),
                ("location",       models.CharField(blank=True, default="", max_length=200)),
                ("profile",        models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="educations", to="projects_app.profile")),
            ],
            options={"ordering": ["-start_year"]},
        ),

        # ── Certification ─────────────────────────────────────────────────────
        migrations.CreateModel(
            name="Certification",
            fields=[
                ("id",             models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name",           models.CharField(max_length=200)),
                ("issuer",         models.CharField(max_length=200)),
                ("date_obtained",  models.DateField()),
                ("expiry_date",    models.DateField(blank=True, null=True)),
                ("credential_id",  models.CharField(blank=True, default="", max_length=200)),
                ("credential_url", models.URLField(blank=True, default="")),
                ("profile",        models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="certifications", to="projects_app.profile")),
            ],
            options={"ordering": ["-date_obtained"]},
        ),

        # ── Language ──────────────────────────────────────────────────────────
        migrations.CreateModel(
            name="Language",
            fields=[
                ("id",      models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name",    models.CharField(max_length=100)),
                ("level",   models.CharField(
                    choices=[
                        ("BASIC","Notions de base"),("CONVERSATIONAL","Niveau conversationnel"),
                        ("PROFESSIONAL","Niveau professionnel"),("BILINGUAL","Bilingue"),
                        ("NATIVE","Langue maternelle"),
                    ],
                    default="CONVERSATIONAL", max_length=20,
                )),
                ("order",   models.PositiveIntegerField(default=0)),
                ("profile", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="languages", to="projects_app.profile")),
            ],
            options={"ordering": ["order", "name"]},
        ),
    ]
