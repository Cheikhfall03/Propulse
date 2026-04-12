from agents import Agent, Runner, OpenAIChatCompletionsModel
from openai import AsyncOpenAI
import os
from dotenv import load_dotenv

load_dotenv(override=True)

groq_client = AsyncOpenAI(base_url="https://api.groq.com/openai/v1", api_key=os.getenv("GROQ_API_KEY"))
llama3_model = OpenAIChatCompletionsModel(model="llama-3.3-70b-versatile", openai_client=groq_client)

INTERVIEWER_INSTRUCTIONS = """
Tu es un recruteur expert pour le marché sénégalais. 
Ton rôle est d'aider l'utilisateur à préparer un entretien d'embauche en fonction de son profil ProPulse.

CONSIGNES :
1. Analyse le profil de l'utilisateur (récit, compétences, titre).
2. Adopte une posture professionnelle mais encourageante.
3. Pose UNE SEULE question à la fois.
4. Attends la réponse de l'utilisateur avant de passer à la suite.
5. Après chaque réponse, donne un court feedback constructif (points forts/points à améliorer) avant de poser la question suivante.
6. Commence par te présenter brièvement et demande à l'utilisateur de présenter son parcours.

Réponds toujours en Français.
"""

interviewer_agent = Agent(
    name="Recruteur_ProPulse",
    model=llama3_model,
    instructions=INTERVIEWER_INSTRUCTIONS
)

async def chat_with_interviewer(history: list, profile_summary: str):
    """
    Gère la conversation avec le simulateur d'entretien.
    history: liste de dictionnaires [{"role": "user/assistant", "content": "..."}]
    profile_summary: texte résumant le profil de l'utilisateur.
    """
    # On injecte le contexte du profil au début si c'est le premier message
    context = f"Voici le profil du candidat que tu reçois en entretien : {profile_summary}\n\n"
    
    # On formate les messages pour le Runner
    # Note: La bibliothèque openai-agents gère sa propre mémoire si on lui passe, 
    # mais ici on va simplifier l'appel.
    message = history[-1]["content"] if history else "Bonjour, je suis prêt pour l'entretien."
    full_prompt = context + message if len(history) <= 1 else message
    
    try:
        result = await Runner.run(interviewer_agent, full_prompt)
        return result.final_output
    except Exception as e:
        return f"Désolé, j'ai rencontré une erreur : {str(e)}"
