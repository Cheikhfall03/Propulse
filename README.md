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
- **IA & Agents :** Llama 3.3 (via Groq), Tavily Search API.
- **Animations :** Motion (framer-motion).
- **Base de données :** SQLite.

## 🚀 Installation et Démarrage

### 1. Prérequis
- Python 3.10+
- Node.js 18+
- Clés API : Groq, Tavily, et un mot de passe d'application Gmail (pour le Scout).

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
# GROQ_API_KEY=votre_cle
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

### Agent Scout
Déclenche une veille automatisée :
1. Recherche sur le web via Tavily.
2. Analyse de l'adéquation profil/offre.
3. Génération d'un pitch de candidature personnalisé.
4. Envoi d'un rapport complet par Email.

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
