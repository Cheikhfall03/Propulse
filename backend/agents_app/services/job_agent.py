from dotenv import load_dotenv
from agents import Agent, Runner, function_tool
from typing import Dict
import os
import asyncio
from tavily import TavilyClient
from openai import AsyncOpenAI
from agents import OpenAIChatCompletionsModel
import json
import smtplib
from email.mime.text import MIMEText
from projects_app.models import Profile, Opportunity
from asgiref.sync import sync_to_async

# --- Configuration Initiale ---
load_dotenv(override=True)
os.environ["OPENAI_AGENT_TRACING_ENABLED"] = "false"

groq_client = AsyncOpenAI(base_url="https://api.groq.com/openai/v1", api_key=os.getenv("GROQ_API_KEY"))
llama3_model = OpenAIChatCompletionsModel(model="llama-3.3-70b-versatile", openai_client=groq_client)

# --- Logique Interne ---

def send_email_logic(content: str) -> str:
    """Logique pure d'envoi d'email."""
    from_email = os.getenv("GMAIL_USER")
    to_email = os.getenv("GMAIL_TO")
    gmail_app_password = os.getenv("GMAIL_APP_PASSWORD")
    
    if not all([from_email, to_email, gmail_app_password]):
        return "Erreur : Variables d'environnement email manquantes."
    
    subject = "Rapport ProPulse : Nouvelles opportunités détectées"
    html_body = f"""
    <html><body style="font-family: sans-serif; line-height: 1.6; color: #333;">
    <div style="background: #00698f; color: white; padding: 20px; border-radius: 8px;">
        <h1>ProPulse Scout Agent</h1>
        <p>Voici les meilleures opportunités trouvées pour vous au Sénégal.</p>
    </div>
    <div style="padding: 20px;">
        {content.replace('\n', '<br>')}
    </div>
    </body></html>
    """
    msg = MIMEText(html_body, 'html')
    msg['Subject'] = subject 
    msg['From'] = from_email
    msg['To'] = to_email
    
    try:
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(from_email, gmail_app_password)
            server.send_message(msg)
        return "Succès : Email envoyé."
    except Exception as e:
        return f"Erreur lors de l'envoi : {str(e)}"

@function_tool
def get_news(query: str) -> str:
    """Recherche des offres d'emploi réelles sur le web au Sénégal."""
    try:
        client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
        response = client.search(query, search_depth="advanced", max_results=5)
        return json.dumps(response['results'])
    except Exception as e:
        return f"Erreur de recherche : {str(e)}"

@function_tool
def send_email_tool(content: str) -> str:
    """Envoie le rapport final par email à l'utilisateur."""
    return send_email_logic(content)

# --- Agent ---

scout_instructions = """
Tu es le 'Scout Agent' de ProPulse.
1. Utilise `get_news` pour trouver des offres au Sénégal.
2. Analyse et sélectionne les 3 meilleures.
3. Appelle `send_email_tool` avec un rapport texte clair.
4. Ta réponse finale doit être UNIQUEMENT un objet JSON valide :
{
  "opportunities": [
    {"title": "...", "company": "...", "location": "...", "match_score": 90, "pitch": "...", "url": "..."}
  ],
  "report_text": "Texte du rapport"
}
"""

Scout_Agent = Agent(
    name="ProPulse_Scout",
    model=llama3_model,
    tools=[get_news, send_email_tool],
    instructions=scout_instructions
)

# --- Fonctions ORM enveloppées pour l'async ---

@sync_to_async
def get_profile_async(profile_id):
    return Profile.objects.get(id=profile_id)

@sync_to_async
def save_opportunity_async(profile, opp_data):
    return Opportunity.objects.create(
        profile=profile,
        title=opp_data.get("title", "Offre sans titre"),
        company=opp_data.get("company", "Inconnue"),
        location=opp_data.get("location", "Sénégal"),
        match_score=opp_data.get("match_score", 0),
        pitch=opp_data.get("pitch", ""),
        url=opp_data.get("url", "")
    )

@sync_to_async
def update_profile_stats_async(profile, avg_score):
    profile.matching_score = avg_score
    profile.views += 1 # On simule une vue lors de la recherche
    profile.save()

async def main(profile_id=1):
    try:
        profile = await get_profile_async(profile_id)
        message = f"Trouve des offres pour ce profil : {profile.story}. Aspirations : {profile.aspirations}."
        
        result = await Runner.run(Scout_Agent, message)
        output = result.final_output
        
        try:
            start_idx = output.find('{')
            end_idx = output.rfind('}') + 1
            if start_idx != -1 and end_idx != 0:
                clean_json = output[start_idx:end_idx]
                data = json.loads(clean_json)
                
                opps = data.get("opportunities", [])
                total_score = 0
                for opp_data in opps:
                    await save_opportunity_async(profile, opp_data)
                    total_score += opp_data.get("match_score", 0)
                
                # Mise à jour du score global (moyenne)
                if opps:
                    avg_score = int(total_score / len(opps))
                    await update_profile_stats_async(profile, avg_score)
                
                return result
            else:
                send_email_logic(output)
                return result
        except Exception as json_err:
            print(f"Erreur parsing/sauvegarde : {json_err}")
            send_email_logic(output)
            return result
            
    except Exception as e:
        print(f"Une erreur majeure est survenue : {e}")
        return None
