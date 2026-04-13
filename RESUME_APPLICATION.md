# ProPulse : Vue d'Ensemble de l'Application (Version Premium)

## 🎯 Concept Central
ProPulse est une plateforme d'accélération de carrière hybride pour le marché sénégalais. Elle utilise l'IA pour formaliser les compétences du secteur informel et connecter intelligemment les talents aux opportunités locales.

---

## 🏗️ Architecture Technique
L'application repose sur un backend Django REST et un frontend React moderne (Vite + TypeScript).

### 1. `projects_app` (Profil & Portfolio)
*   **Identité IA :** Traduction de récit informel en compétences "bancables".
*   **Export PDF :** Génération dynamique de CV professionnels via `xhtml2pdf`.
*   **Gestion d'Opportunités :** Suivi du statut des candidatures (Nouveau, Intéressé, Postulé, Refusé).
*   **Authentification API :** DRF TokenAuthentication avec stockage du token côté frontend.

### 2. `agents_app` (Agents Intelligents)
*   **Agent Scout :** Veille automatisée sur le web sénégalais, matching et sauvegarde en DB.
*   **Agent Interviewer :** Simulateur d'entretien d'embauche personnalisé basé sur le profil de l'utilisateur.
*   **Chat Vocal :** Micro et lecture vocale gérés dans le navigateur via Web Speech API.

---

## 🚀 Fonctionnalités Premium Opérationnelles

| Fonctionnalité | Description | Statut |
| :--- | :--- | :--- |
| **Authentification** | Inscription/Connexion avec création de profil liée. | ✅ Opérationnel |
| **Profilage IA** | Extraction de compétences formelles depuis un récit. | ✅ Opérationnel |
| **Dashboard Scout** | Recherche d'offres fiables (Tavily), tri par date, durée en ligne affichée. | ✅ Opérationnel |
| **Gestion Opportunités** | Suivi (Nouveau, Intéressé, Postulé, Refusé) avec URLs validées. | ✅ Opérationnel |
| **Stats Profil** | Complétion du profil, candidatures envoyées, taux matching. | ✅ Opérationnel |
| **Export CV PDF** | Génération d'un CV structuré prêt à l'envoi. | ✅ Opérationnel |
| **Simulateur d'Entretien** | Chat interactif avec Gemini 2.5 Flash + historique de session. | ✅ Opérationnel |
| **Chat Vocal** | STT/TTS navigateur : reconnaissance vocale + lecture à voix haute. | ✅ Opérationnel |

---

## 🛠️ Stack de Production (2026)
*   **Core :** Django 6.0 / React 18 / Tailwind CSS.
*   **IA :** Gemini 2.5 Flash + CrewAI pour orchestration intelligente.
*   **Search :** Tavily API pour le sourcing d'offres en temps réel avec validation stricte.
*   **PDF :** xhtml2pdf pour le rendu de documents officiels.
*   **Automation :** Celery + Redis pour les tâches asynchrones.
*   **Auth :** Django REST TokenAuthentication + SessionAuthentication.
*   **Voice :** Web Speech API côté navigateur.

---
*Document mis à jour le 13 Avril 2026.*

## 🔍 Améliorations Récentes (v2.1)
- ✅ Architecture simplifiée de l'Agent Scout : URLs fiables garanties
- ✅ Validation stricte des liens (domaines legit, mots-clés emploi)
- ✅ Tri des offres par date de publication
- ✅ Affichage de la durée en ligne ("En ligne depuis 3 jours")
- ✅ Stat "Candidatures envoyées" au lieu de "Vues du profil"
- ✅ Logging détaillé de chaque étape pour vérifier la recherche

## 🔐 Authentification
- Le backend utilise `TokenAuthentication` de Django REST Framework pour l'API.
- À l'inscription et à la connexion, un token est généré puis renvoyé au frontend.
- Le frontend stocke ce token et l'envoie dans l'en-tête `Authorization: Token ...`.
- En cas de changement de mot de passe, l'ancien token est invalidé et un nouveau est émis.

## 🎙️ Simulateur Vocal
- Le contenu conversationnel est généré par **Gemini 2.5 Flash** via CrewAI côté backend.
- La reconnaissance vocale est gérée par `SpeechRecognition`/`webkitSpeechRecognition` côté frontend.
- La synthèse vocale est gérée par `window.speechSynthesis` côté frontend.
- Le backend ne produit pas d'audio : il produit du texte, ensuite le navigateur le lit à voix haute en `fr-FR`.
