"""
Singleton LLM Gemini 2.5 Flash partagé par tous les agents CrewAI.
Instancié une seule fois au démarrage du worker pour éviter des créations répétées.
"""
import os
from crewai import LLM
from dotenv import load_dotenv

load_dotenv(override=True)

# Singleton — instancié une seule fois à l'import du module
_llm_instance: LLM | None = None


class LLMConfigurationError(RuntimeError):
    """Erreur de configuration ou de dépendance du provider LLM."""


def get_gemini_llm() -> LLM:
    """Retourne l'instance singleton du LLM Gemini 2.5 Flash."""
    global _llm_instance
    api_key = os.getenv("GOOGLE_API_KEY", "").strip()
    if not api_key:
        raise LLMConfigurationError(
            "GOOGLE_API_KEY est manquante. Configurez-la dans le fichier .env du backend."
        )

    if _llm_instance is None:
        try:
            _llm_instance = LLM(
                model="gemini/gemini-2.5-flash",
                api_key=api_key,
                temperature=0.7,
            )
        except ImportError as exc:
            raise LLMConfigurationError(
                "Le provider Gemini de CrewAI n'est pas installé. Installez les dépendances IA du backend."
            ) from exc
        except Exception as exc:
            raise LLMConfigurationError(f"Impossible d'initialiser Gemini: {exc}") from exc
    return _llm_instance
