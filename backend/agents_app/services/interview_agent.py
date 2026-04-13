"""
Agent Recruteur — simule un entretien d'embauche personnalisé.
Utilise CrewAI + Gemini 2.5 Flash.
"""
from crewai import Agent, Task, Crew
from .llm_config import LLMConfigurationError, get_gemini_llm


INTERVIEWER_BACKSTORY = """
Tu es un recruteur senior avec 15 ans d'expérience sur le marché sénégalais,
spécialisé dans l'insertion professionnelle des jeunes talents.
Tu connais parfaitement les attentes des entreprises locales et internationales
opérant au Sénégal. Tu adoptes une posture exigeante mais bienveillante,
en aidant les candidats à valoriser leur parcours unique.
"""


def _format_history(history: list[dict]) -> str:
    """Formate l'historique de conversation pour l'injecter dans le contexte."""
    if not history:
        return ""
    lines = []
    for msg in history:
        role = "Candidat" if msg.get("role") == "user" else "Recruteur"
        lines.append(f"{role} : {msg.get('content', '')}")
    return "\n".join(lines)


def chat_with_interviewer(history: list[dict], profile_summary: str) -> str:
    """
    Génère la prochaine réponse du recruteur simulé.

    Args:
        history: Historique complet de la conversation
                 [{"role": "user"|"assistant", "content": "..."}]
        profile_summary: Résumé textuel du profil du candidat.

    Returns:
        Réponse textuelle du recruteur simulé.
    """
    llm = get_gemini_llm()

    current_message = (
        history[-1]["content"] if history else "Bonjour, je suis prêt pour l'entretien."
    )
    # Historique sans le dernier message (déjà dans la description de la tâche)
    prior_history = _format_history(history[:-1])
    history_section = (
        f"Historique de l'entretien jusqu'ici :\n{prior_history}\n" if prior_history else ""
    )

    interviewer_agent = Agent(
        role="Recruteur Expert ProPulse",
        goal="Préparer le candidat à réussir son entretien d'embauche en simulant un vrai entretien",
        backstory=INTERVIEWER_BACKSTORY,
        llm=llm,
        verbose=False,
    )

    task = Task(
        description=f"""
        Tu mènes un entretien d'embauche simulé avec un candidat.

        PROFIL DU CANDIDAT :
        {profile_summary}

        {history_section}
        DERNIER MESSAGE DU CANDIDAT : {current_message}

        CONSIGNES :
        - Si c'est le début de l'entretien (pas d'historique), présente-toi brièvement
          en tant que recruteur et demande au candidat de se présenter.
        - Si l'entretien est en cours, commence par donner un feedback constructif et concis
          sur la réponse précédente du candidat (points forts + un point à améliorer).
        - Ensuite, pose UNE SEULE question pertinente liée au profil du candidat.
        - Adapte les questions au secteur et aux aspirations du candidat.
        - Réponds TOUJOURS en Français.
        - Adopte une posture professionnelle et encourageante.
        """,
        expected_output=(
            "Une réponse de recruteur en français : feedback (si applicable) suivi d'une question."
        ),
        agent=interviewer_agent,
    )

    crew = Crew(agents=[interviewer_agent], tasks=[task], verbose=False)

    try:
        result = crew.kickoff()
        return result.raw
    except LLMConfigurationError:
        raise
    except Exception as e:
        raise RuntimeError(f"Erreur lors de la simulation de l'entretien: {e}") from e
