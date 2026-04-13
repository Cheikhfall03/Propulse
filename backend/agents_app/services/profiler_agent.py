"""
Agent Profiler — traduit un récit informel en compétences professionnelles formelles.
Utilise CrewAI + Gemini 2.5 Flash.
"""
from crewai import Agent, Task, Crew
from .llm_config import LLMConfigurationError, get_gemini_llm


PROFILER_BACKSTORY = """
Tu es un expert en Ressources Humaines avec 20 ans d'expérience sur le marché de
l'emploi africain, spécialisé dans la valorisation du secteur informel.
Tu excelles à identifier les compétences cachées dans les expériences de vie
quotidiennes et à les reformuler en termes professionnels reconnus par les recruteurs.
"""


def translate_profile_skills(skills_narrative: str) -> str | None:
    """
    Traduit un récit de compétences informelles en JSON de compétences formelles.

    Args:
        skills_narrative: Récit libre de l'utilisateur décrivant ses expériences.

    Returns:
        String JSON avec headline et skills, ou None en cas d'erreur.
    """
    llm = get_gemini_llm()

    profiler_agent = Agent(
        role="Expert RH Spécialiste Marché Africain",
        goal="Transformer des récits d'expériences informelles en compétences professionnelles valorisables",
        backstory=PROFILER_BACKSTORY,
        llm=llm,
        verbose=False,
    )

    profiler_task = Task(
        description=f"""
        Analyse ce récit de compétences et traduis-le en compétences professionnelles formelles.

        Récit fourni :
        ---
        {skills_narrative}
        ---

        RÈGLES STRICTES :
        1. Identifie toutes les compétences transversales (soft skills) ET techniques (hard skills).
        2. Reformule chaque compétence en vocabulaire professionnel standard.
           Exemple : "vendre au marché" → "Techniques de vente directe et négociation commerciale"
        3. Suggère un titre professionnel (headline) adapté au profil.
        4. Retourne UNIQUEMENT un objet JSON valide, sans texte avant ou après :
        {{
          "headline": "Titre professionnel suggéré",
          "skills": {{
            "Compétence 1": "Brève explication du contexte d'acquisition",
            "Compétence 2": "Brève explication du contexte d'acquisition"
          }}
        }}
        """,
        expected_output="Un objet JSON valide avec les clés 'headline' (string) et 'skills' (objet clé-valeur).",
        agent=profiler_agent,
    )

    crew = Crew(agents=[profiler_agent], tasks=[profiler_task], verbose=False)

    try:
        result = crew.kickoff()
        return result.raw
    except LLMConfigurationError:
        raise
    except Exception as e:
        print(f"[ProfilerAgent] Erreur lors de la traduction des compétences : {e}")
        return None
