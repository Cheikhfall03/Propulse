# ProPulse

ProPulse is an AI career platform built for the Senegalese job market, where much of the work happens in the informal sector. It turns a person's own account of their experience into standardized, verifiable skills and connects them with local opportunities. *Version française : [README.fr.md](README.fr.md).*

## What it does

- **Augmented storytelling**: an AI agent reads a user's life story and extracts formal professional skills and a headline.
- **Scout agent**: searches job sources (LinkedIn, Emploi.sn, Expat-Dakar) and returns tailored opportunities with verified links.
- **Proof of work**: a portfolio of milestones, projects and achievements that replaces a static CV.
- **Interview simulator**: practice interviews with feedback, with optional voice input and output in the browser.

## Stack

| Part | Choice |
|---|---|
| Backend | Django, Django REST Framework, token authentication |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| AI and agents | Gemini 2.5 Flash, CrewAI, Tavily Search API |
| Database | SQLite |
| Email | Gmail SMTP for automated reports |
| Voice | Browser Web Speech API |

## The agents

**Profiler.** Turns the user's story (`skills_context`) into a professional headline and a JSON list of formal skills.

**Scout.** A pipeline designed so links cannot be invented:
1. Tavily search runs directly in Python and returns the offers.
2. Filtering rejects suspicious URLs, checks job keywords and deduplicates by domain.
3. The LLM ranks the indexed results, keeps the best three and writes a short pitch for each.
4. Python assembles the final opportunities with the original URLs, which the LLM cannot change.

**Interviewer.** Gemini 2.5 Flash, called through CrewAI, receives the profile summary and the conversation and returns brief feedback plus the next question. Speech recognition and synthesis run in the browser.

## Run locally

Requires Python 3.10+, Node.js 18+, and keys for Google AI Studio and Tavily (plus a Gmail app password for email reports).

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # then fill in the keys
python manage.py migrate
python manage.py runserver
```

```bash
# Frontend
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Project structure

```text
backend/
├── agents_app/     # AI services and agents
├── projects_app/   # profiles and portfolios
└── config/         # Django settings
frontend/
└── src/
    ├── app/        # components
    └── lib/        # API helpers
```

Author: [Cheikh Fall](https://cheikhfall03.github.io)
