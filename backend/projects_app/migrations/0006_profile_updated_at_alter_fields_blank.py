from django.db import migrations, models
import django.core.validators


class Migration(migrations.Migration):

    dependencies = [
        ("projects_app", "0005_opportunity_status"),
    ]

    operations = [
        # Champs texte de Profile : blank=True + default=''
        migrations.AlterField(
            model_name="profile",
            name="story",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Votre parcours fidèle et authentique (récit)",
            ),
        ),
        migrations.AlterField(
            model_name="profile",
            name="values",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Ce qui compte pour vous (ex: impact social, autonomie, innovation)",
            ),
        ),
        migrations.AlterField(
            model_name="profile",
            name="aspirations",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Ce que vous visez à long terme",
            ),
        ),
        migrations.AlterField(
            model_name="profile",
            name="skills_context",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Compétences racontées, pas juste des mots-clés",
            ),
        ),
        # Ajout updated_at
        migrations.AddField(
            model_name="profile",
            name="updated_at",
            field=models.DateTimeField(auto_now=True),
        ),
        # Validators sur matching_score
        migrations.AlterField(
            model_name="profile",
            name="matching_score",
            field=models.IntegerField(
                default=0,
                validators=[
                    django.core.validators.MinValueValidator(0),
                    django.core.validators.MaxValueValidator(100),
                ],
            ),
        ),
        # Validators + ordering sur Opportunity
        migrations.AlterField(
            model_name="opportunity",
            name="match_score",
            field=models.IntegerField(
                default=0,
                validators=[
                    django.core.validators.MinValueValidator(0),
                    django.core.validators.MaxValueValidator(100),
                ],
            ),
        ),
        migrations.AlterModelOptions(
            name="opportunity",
            options={"ordering": ["-match_score", "-created_at"]},
        ),
        migrations.AlterUniqueTogether(
            name="opportunity",
            unique_together={("profile", "title", "company")},
        ),
    ]
