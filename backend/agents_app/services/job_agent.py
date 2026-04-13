"""
Agent Scout — recherche autonome d'opportunités d'emploi et envoi par email.
Utilise CrewAI + Gemini 2.5 Flash + Tavily.
"""
import os
import json
import smtplib
import logging
import re
from email.mime.text import MIMEText
from urllib.parse import urlparse

from crewai import Agent, Task, Crew
from crewai.tools import tool
from tavily import TavilyClient
from dotenv import load_dotenv

from projects_app.models import Profile, Opportunity
from .llm_config import get_gemini_llm

load_dotenv(override=True)

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Validation des URLs
# ---------------------------------------------------------------------------

def _is_valid_url(url: str) -> bool:
    """Vérifie qu'une URL est syntaxiquement valide et de confiance."""
    if not url or not isinstance(url, str):
        return False
    if not url.startswith(("http://", "https://")):
        return False
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        
        # Rejeter les domaines suspects
        if any(x in domain for x in ["localhost", "127.0.0.1", "0.0.0.0", "bit.ly", "tinyurl"]):
            return False
        if domain.count(".") < 1:
            return False
        if len(url) > 2000:
            return False
        return True
    except Exception:
        return False


def _contains_job_keywords(text: str) -> bool:
    """Vérifie qu'un texte contient des mots-clés de poste/emploi."""
    if not text:
        return False
    keywords = [
        "offre", "emploi", "poste", "recrutement", "candidat",
        "travail", "job", "hiring", "recruit", "position",
        "développeur", "ingénieur", "manager", "consultant", "analyst",
        "internship", "stage", "alternance", "apprentissage",
        "vacant", "opening", "disponible", "à pourvoir"
    ]
    text_lower = text.lower()
    return any(kw in text_lower for kw in keywords)


# ---------------------------------------------------------------------------
# Recherche Tavily directement en Python (hors LLM)
# ---------------------------------------------------------------------------

def _fetch_tavily_results(query: str, max_results: int = 8) -> list[dict]:
    """Appelle Tavily et retourne les résultats bruts filtrés et validés."""
    try:
        client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
        logger.info(f"[Scout] Recherche Tavily : '{query}'")
        
        response = client.search(query, search_depth="advanced", max_results=max_results)
        results = response.get("results", [])
        
        logger.info(f"[Scout] {len(results)} résultats retournés par Tavily")
        
        # Filtrer et valider
        valid_results = []
        for r in results:
            url = r.get("url", "")
            
            # Validation URL
            if not _is_valid_url(url):
                logger.debug(f"[Scout] URL rejetée (invalide) : {url}")
                continue
            
            # Vérifier le contenu pour mots-clés emploi
            content = r.get("content", "")
            title = r.get("title", "")
            if not (_contains_job_keywords(title) or _contains_job_keywords(content)):
                logger.debug(f"[Scout] Résultat rejeté (pas mots-clés emploi) : {title}")
                continue
            
            # Rejeter les doublons de domaine
            domain = urlparse(url).netloc
            if any(urlparse(vr["url"]).netloc == domain for vr in valid_results):
                logger.debug(f"[Scout] Domaine dupliqué : {domain}")
                continue
            
            valid_results.append(r)
        
        logger.info(f"[Scout] Après filtrage : {len(valid_results)} résultats valides")
        return valid_results
        
    except Exception as e:
        logger.error(f"[Scout] Erreur Tavily : {e}")
        return []


def _build_search_query(profile: Profile) -> str:
    """Construit une requête de recherche ciblée depuis le profil."""
    parts = []
    if profile.headline:
        parts.append(f'"{profile.headline}"')
    if profile.translated_skills:
        top_skills = list(profile.translated_skills.keys())[:2]
        parts.extend(top_skills)
    parts.append("offre emploi Sénégal")
    query = " ".join(parts)
    logger.info(f"[Scout] Requête construite : {query}")
    return query


# ---------------------------------------------------------------------------
# Outil email
# ---------------------------------------------------------------------------

@tool("Envoi du rapport par email")
def send_email_tool(content: str) -> str:
    """
    Envoie le rapport final des opportunités par email HTML.
    Utilise l'adresse configurée dans GMAIL_TO (fallback) ou celle passée en contexte.
    """
    return _send_email(content, to_email=os.getenv("GMAIL_TO", ""))


# ---------------------------------------------------------------------------
# Logique d'envoi d'email
# ---------------------------------------------------------------------------

def _send_email(content: str, to_email: str) -> str:
    """Envoie un rapport HTML par SMTP Gmail."""
    from_email          = os.getenv("GMAIL_USER", "")
    gmail_app_password  = os.getenv("GMAIL_APP_PASSWORD", "")

    if not all([from_email, to_email, gmail_app_password]):
        logger.error("Variables GMAIL manquantes")
        return "Erreur : variables GMAIL_USER, GMAIL_APP_PASSWORD ou adresse destinataire manquantes."

    subject = "ProPulse Scout — Nouvelles opportunités détectées"
    html_body = f"""
    <html><body style="font-family:sans-serif;line-height:1.6;color:#333;">
      <div style="background:#00698f;color:white;padding:20px;border-radius:8px;">
        <h1>ProPulse Scout Agent</h1>
        <p>Voici les meilleures opportunités trouvées pour vous.</p>
      </div>
      <div style="padding:20px;">{content.replace(chr(10), "<br>")}</div>
    </body></html>
    """
    msg = MIMEText(html_body, "html")
    msg["Subject"] = subject
    msg["From"]    = from_email
    msg["To"]      = to_email

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(from_email, gmail_app_password)
            server.send_message(msg)
        logger.info(f"[Scout] Email envoyé à {to_email}")
        return f"Email envoyé à {to_email}."
    except Exception as e:
        logger.error(f"[Scout] Erreur email : {e}")
        return f"Erreur lors de l'envoi : {str(e)}"


# ---------------------------------------------------------------------------
# Fonctions ORM (synchrones — appelées depuis le worker Celery)
# ---------------------------------------------------------------------------

def _save_opportunity(profile: Profile, opp_data: dict) -> tuple[Opportunity, bool]:
    """Crée l'opportunité si elle n'existe pas encore (déduplication)."""
    url = opp_data.get("url", "")
    if not url or not url.startswith("http"):
        url = ""

    posted_at = None
    raw_date = opp_data.get("posted_at")
    if raw_date and raw_date != "null":
        try:
            from datetime import date
            posted_at = date.fromisoformat(str(raw_date)[:10])
        except (ValueError, TypeError):
            posted_at = None

    obj, created = Opportunity.objects.get_or_create(
        profile = profile,
        title   = opp_data.get("title", "Offre sans titre")[:200],
        company = opp_data.get("company", "Inconnue")[:200],
        defaults={
            "location":    opp_data.get("location", "Sénégal")[:200],
            "match_score": min(max(int(opp_data.get("match_score", 0)), 0), 100),
            "pitch":       opp_data.get("pitch", ""),
            "url":         url,
            "posted_at":   posted_at,
        },
    )
    updates = {}
    if not created and url and not obj.url:
        updates["url"] = url
    if not created and posted_at and not obj.posted_at:
        updates["posted_at"] = posted_at
    if updates:
        for k, v in updates.items():
            setattr(obj, k, v)
        obj.save(update_fields=list(updates.keys()))
    return obj, created


def _update_profile_matching_score(profile: Profile, avg_score: int) -> None:
    profile.matching_score = min(max(avg_score, 0), 100)
    profile.save(update_fields=["matching_score"])


# ---------------------------------------------------------------------------
# Instructions de l'agent Scout
# ---------------------------------------------------------------------------

SCOUT_BACKSTORY = """
Tu es le Scout Agent de ProPulse, spécialiste en détection d'opportunités
professionnelles pour le marché sénégalais et ouest-africain.
Tu maîtrises l'analyse d'offres d'emploi et la rédaction de pitches personnalisés.
"""

SCOUT_TASK_TEMPLATE = """
Analyse ces résultats de recherche pour le profil suivant et sélectionne les 3 meilleures correspondances.

=== PROFIL ===
Nom : {full_name}
Titre : {headline}
Récit : {story}
Aspirations : {aspirations}
Compétences : {skills}

=== RÉSULTATS DE RECHERCHE (indexés) ===
{search_results}

=== INSTRUCTIONS ===
Pour chaque résultat, évalue son adéquation avec le profil.
Sélectionne les 3 meilleurs et retourne UNIQUEMENT ce JSON valide (sans texte avant/après) :
{{
  "selections": [
    {{
      "index": 0,
      "title": "Titre exact du poste trouvé dans le résultat",
      "company": "Entreprise ou source",
      "location": "Ville, Sénégal",
      "match_score": 85,
      "pitch": "Pourquoi ce poste correspond au profil (2-3 phrases percutantes)",
      "posted_at": "YYYY-MM-DD si présent dans le résultat, sinon null"
    }}
  ],
  "report_text": "Résumé narratif des 3 opportunités"
}}

RÈGLE ABSOLUE : Le champ "index" doit correspondre exactement à l'index [N] du résultat listé ci-dessus.
Ne pas inventer de titre ou d'entreprise — utilise uniquement ce qui est dans les résultats fournis.
"""


# ---------------------------------------------------------------------------
# Fonction principale
# ---------------------------------------------------------------------------

def run_job_search(profile_id: int, user_email: str | None = None) -> dict | None:
    """
    Lance l'agent Scout pour un profil donné.
    Appelée directement par le worker Celery (contexte synchrone).
    """
    try:
        profile = Profile.objects.select_related("user").get(id=profile_id)
    except Profile.DoesNotExist:
        logger.error(f"[Scout] Profil {profile_id} introuvable")
        return None

    recipient = user_email or (profile.user.email if profile.user else "") or os.getenv("GMAIL_TO", "")
    logger.info(f"[Scout] Démarrage pour profil {profile_id} ({profile.full_name}) → {recipient}")

    # ── Étape 1 : Tavily cherche en Python, URLs garanties ──────────────────
    query = _build_search_query(profile)
    tavily_results = _fetch_tavily_results(query)

    if not tavily_results:
        logger.error("[Scout] Aucun résultat Tavily valide")
        _send_email("Aucune offre n'a été trouvée correspondant à votre profil.", to_email=recipient)
        return None

    logger.info(f"[Scout] {len(tavily_results)} résultats valides pour traitement")

    # Formater les résultats avec index pour le LLM
    formatted_results = "\n\n".join(
        f"[{i}] Titre : {r.get('title', 'N/A')}\n"
        f"    URL : {r['url']}\n"
        f"    Source : {urlparse(r['url']).netloc}\n"
        f"    Date : {r.get('published_date', 'inconnue')}\n"
        f"    Extrait : {r.get('content', '')[:300]}"
        for i, r in enumerate(tavily_results)
    )

    llm = get_gemini_llm()

    @tool("Envoi du rapport par email")
    def send_email_with_user(content: str) -> str:
        """Envoie le rapport à l'adresse email de l'utilisateur."""
        return _send_email(content, to_email=recipient)

    scout_agent = Agent(
        role      = "Scout d'Opportunités Professionnelles",
        goal      = "Sélectionner et analyser les 3 meilleures opportunités parmi les résultats fournis",
        backstory = SCOUT_BACKSTORY,
        tools     = [send_email_with_user],
        llm       = llm,
        verbose   = False,
    )

    skills_str = json.dumps(profile.translated_skills or {}, ensure_ascii=False)
    task_desc  = SCOUT_TASK_TEMPLATE.format(
        full_name      = profile.full_name,
        headline       = profile.headline or "Non défini",
        story          = profile.story or "Non renseigné",
        aspirations    = profile.aspirations or "Non renseignées",
        skills         = skills_str,
        search_results = formatted_results,
    )

    scout_task = Task(
        description     = task_desc,
        expected_output = "Objet JSON valide avec 'selections' et 'report_text'.",
        agent           = scout_agent,
    )

    crew = Crew(agents=[scout_agent], tasks=[scout_task], verbose=False)

    try:
        logger.info("[Scout] Lancement du LLM pour analyse")
        result     = crew.kickoff()
        raw_output = result.raw

        start = raw_output.find("{")
        end   = raw_output.rfind("}") + 1
        if start == -1 or end == 0:
            logger.error("[Scout] Pas de JSON valide dans la réponse du LLM")
            return None

        data       = json.loads(raw_output[start:end])
        selections = data.get("selections", [])
        
        if not selections:
            logger.warning("[Scout] Aucune sélection retournée par le LLM")
            return None

        # ── Étape 2 : Python assemble les opportunités avec les vraies URLs ──
        opportunities_out = []
        total_score = 0
        saved_count = 0

        logger.info(f"[Scout] Traitement de {len(selections)} sélections de l'agent")

        for i, sel in enumerate(selections):
            idx = sel.get("index")
            if idx is None or not isinstance(idx, int) or idx >= len(tavily_results):
                logger.warning(f"[Scout] Sélection {i} : index invalide {idx}")
                continue

            # URL vient de Tavily directement — le LLM ne peut pas la modifier
            real_url    = tavily_results[idx]["url"]
            real_date   = tavily_results[idx].get("published_date")
            
            logger.info(f"[Scout] Sélection {i} : index={idx}, url={real_url}")

            opp_data = {
                "title":       sel.get("title", tavily_results[idx].get("title", "Offre"))[:200],
                "company":     sel.get("company", tavily_results[idx].get("url", "").split("/")[2])[:200],
                "location":    sel.get("location", "Sénégal")[:200],
                "match_score": sel.get("match_score", 0),
                "pitch":       sel.get("pitch", ""),
                "url":         real_url,
                "posted_at":   sel.get("posted_at") or real_date,
            }

            _, created = _save_opportunity(profile, opp_data)
            if created:
                saved_count += 1
                logger.info(f"[Scout] Nouvelle opportunité créée : {opp_data['title']}")
            else:
                logger.info(f"[Scout] Opportunité existante : {opp_data['title']}")
            
            total_score += min(max(int(opp_data["match_score"]), 0), 100)
            opportunities_out.append(opp_data)

        if opportunities_out:
            avg_score = int(total_score / len(opportunities_out))
            _update_profile_matching_score(profile, avg_score)
            logger.info(f"[Scout] Score de matching mis à jour : {avg_score}%")

        logger.info(f"[Scout] Recherche terminée : {saved_count} nouvelles opportunités sauvegardées pour profil {profile_id}")

        # Envoyer l'email avec le rapport
        if data.get("report_text"):
            _send_email(data["report_text"], to_email=recipient)

        return {"opportunities": opportunities_out, "report_text": data.get("report_text", "")}

    except json.JSONDecodeError as e:
        logger.error(f"[Scout] Erreur parsing JSON : {e}")
        return None
    except Exception as e:
        logger.exception(f"[Scout] Erreur inattendue : {e}")
        return None
