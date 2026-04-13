# 🚀 ProPulse

**ProPulse** est une plateforme d'accélération de carrière hybride conçue pour le marché sénégalais. Elle utilise l'Intelligence Artificielle pour formaliser les compétences issues du secteur informel et connecter intelligemment les talents aux opportunités locales.

![Logo ProPulse](static/logo.png) *(Note: Assurez-vous d'avoir le logo dans le dossier static)*

## 🌟 Concept Central

Le marché de l'emploi au Sénégal est marqué par une forte économie informelle. ProPulse agit comme une **infrastructure de confiance** qui transforme le parcours de vie en capital professionnel :

- **Storytelling Augmenté :** Une IA analyse votre récit de vie pour extraire des compétences professionnelles standardisées.
- **Agent Scout :** Un agent autonome qui scanne LinkedIn, Emploi.sn et Expat-Dakar pour vous trouver des opportunités sur mesure.
- **Preuve par l'Action :** Un portfolio de preuves (jalons, projets, réalisations) qui remplace le CV statique.

## 🛠️ Stack Technique

- **Backend :** Django 6.0, Django Rest Framework.
- **Frontend :** React 18, Vite, TypeScript, Tailwind CSS.
- **IA & Agents :** Gemini 2.5 Flash, CrewAI, Tavily Search API.
- **Animations :** Motion (framer-motion).
- **Base de données :** SQLite.
- **Email :** SMTP Gmail pour rapports automatisés.
- **Voix :** Web Speech API du navigateur (SpeechRecognition + SpeechSynthesis).

## 🚀 Installation et Démarrage

### 1. Prérequis
- Python 3.10+
- Node.js 18+
- Clés API : Google AI Studio, Tavily, et un mot de passe d'application Gmail.

### 2. Configuration du Backend
```bash
# Accéder au dossier
cd backend

# Créer l'environnement virtuel
python -m venv venv
# Activer (Windows)
.\venv\Scripts\activate
# Activer (Linux/Mac)
source venv/bin/activate

# Installer les dépendances
pip install django djangorestframework django-cors-headers openai-agents tavily-python python-dotenv

# Configurer le fichier .env (à la racine)
# GOOGLE_API_KEY=votre_cle
# TAVILY_API_KEY=votre_cle
# GMAIL_USER=votre_email
# GMAIL_APP_PASSWORD=votre_mot_de_passe_app

# Migrer la base de données
python manage.py migrate

# Lancer le serveur
python manage.py runserver
```

### 3. Configuration du Frontend
```bash
# Accéder au dossier
cd frontend

# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev
```

## 🤖 Les Agents ProPulse

### Agent Profiler
Analyse le récit utilisateur (`skills_context`) et le transforme en :
- Un titre professionnel percutant (`headline`).
- Une liste de compétences formelles (`translated_skills`) stockée en JSON.

### Agent Scout (Recherche d'Opportunités)
Veille automatisée avec architecture fiable :

**Architecture** :
1. **Tavily Search (Direct en Python)** → Récupère et valide les offres. Les URLs sont garanties valides.
2. **Filtrage Intelligent** → Rejet des URLs suspectes, vérification mots-clés emploi, déduplication par domaine.
3. **LLM Analyse** → Réception des résultats indexés, sélection des 3 meilleures, génération de pitches.
4. **Python Assemble** → Construction des opportunités finales avec vraies URLs (LLM ne peut pas les modifier).

**Garanties** :
- ✅ URLs 100% fiables (validation stricte + source Tavily)
- ✅ Contenu pertinent (filtrage mots-clés)
- ✅ Logging détaillé de chaque étape
- ✅ Rapport email automatique

**Données** : Titre, secteur, score matching, pitch personnalisé, URL, date publication ("En ligne depuis 3 jours")

### Agent Interviewer (Simulateur d'Entretien)
Simulation d'entretien avec retour vocal optionnel :

**LLM** :
1. **Gemini 2.5 Flash** est utilisé côté backend via CrewAI pour générer les réponses du recruteur.
2. Le modèle reçoit le résumé du profil, l'historique de la conversation et le dernier message utilisateur.
3. Il renvoie uniquement du texte en français : feedback bref + une question suivante.

**Mode vocal** :
1. **Reconnaissance vocale** côté frontend via `SpeechRecognition` ou `webkitSpeechRecognition`.
2. **Synthèse vocale** côté frontend via `window.speechSynthesis`.
3. La voix n'est donc pas générée par Gemini : le navigateur lit à voix haute le texte renvoyé par le backend.

**Authentification** :
- API sécurisée par **DRF TokenAuthentication**.
- Le frontend envoie `Authorization: Token ...` sur les requêtes protégées.
- Le token est renouvelé lors d'un changement de mot de passe.

## 📂 Structure du Projet

```text
ProPulse/
├── backend/            # Django Project
│   ├── agents_app/     # Services d'IA et Agents
│   ├── projects_app/   # Gestion des profils et portfolios
│   └── config/         # Configuration Django
├── frontend/           # React + Vite Project
│   ├── src/
│   │   ├── app/        # Composants et App
│   │   └── lib/        # Utilitaires API
└── static/             # Assets statiques (Logo, etc.)
```

---
*Développé pour l'accélération de carrière au Sénégal - 2026.*
