from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("projects_app", "0006_profile_updated_at_alter_fields_blank"),
    ]

    operations = [
        migrations.CreateModel(
            name="InterviewSession",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("messages", models.JSONField(
                    default=list,
                    help_text='[{"role": "user"|"assistant", "content": "..."}]',
                )),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("profile", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="interview_sessions",
                    to="projects_app.profile",
                )),
            ],
            options={
                "ordering": ["-updated_at"],
            },
        ),
    ]
