from agents import Agent, Runner, OpenAIChatCompletionsModel
from openai import AsyncOpenAI
import os
import json
from dotenv import load_dotenv

load_dotenv(override=True)

# Configuration du modèle (on réutilise Groq/Llama3 pour la rapidité et la pertinence)
groq_client = AsyncOpenAI(base_url="https://api.groq.com/openai/v1", api_key=os.getenv("GROQ_API_KEY"))
llama3_model = OpenAIChatCompletionsModel(model="llama-3.3-70b-versatile", openai_client=groq_client)

PROFILER_INSTRUCTIONS = """
Tu es un expert en Ressources Humaines spécialisé dans le marché de l'emploi africain et la valorisation du secteur informel.
Ta mission est de traduire des récits d'expériences de vie et de petits boulots en compétences professionnelles formelles et "bancables".

RÈGLES :
1. Analyse le récit fourni par l'utilisateur.
2. Identifie les compétences transversales (soft skills) et techniques (hard skills).
3. Reformule-les en utilisant un vocabulaire professionnel standard (ex: "vendre au marché" devient "Techniques de vente directe et négociation").
4. Retourne UNIQUEMENT un objet JSON valide au format suivant :
{
  "headline": "Titre pro suggéré",
  "skills": {
    "Compétence 1": "Brève explication du contexte",
    "Compétence 2": "Brève explication du contexte"
  }
}
"""

profiler_agent = Agent(
    name="Agent_Profiler",
    model=llama3_model,
    instructions=PROFILER_INSTRUCTIONS
)

async def translate_profile_skills(skills_narrative: str):
    """Traduit un récit de compétences en JSON formel."""
    message = f"Voici mon récit de compétences : {skills_narrative}"
    try:
        result = await Runner.run(profiler_agent, message)
        # On suppose que le résultat est un string JSON propre. 
        # On pourrait ajouter une étape de nettoyage si nécessaire.
        return result.final_output
    except Exception as e:
        print(f"Erreur lors de la traduction des compétences : {e}")
        return None
