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

### 2. `agents_app` (Agents Intelligents)
*   **Agent Scout :** Veille automatisée sur le web sénégalais, matching et sauvegarde en DB.
*   **Agent Interviewer :** Simulateur d'entretien d'embauche personnalisé basé sur le profil de l'utilisateur.

---

## 🚀 Fonctionnalités Premium Opérationnelles

| Fonctionnalité | Description | Statut |
| :--- | :--- | :--- |
| **Authentification** | Inscription/Connexion avec création de profil liée. | ✅ Opérationnel |
| **Profilage IA** | Extraction de compétences formelles depuis un récit. | ✅ Opérationnel |
| **Dashboard Scout** | Recherche d'offres réelles et gestion du statut. | ✅ Opérationnel |
| **Export CV PDF** | Génération d'un CV structuré prêt à l'envoi. | ✅ Opérationnel |
| **Simulateur d'Entretien** | Chat interactif avec une IA recruteuse. | ✅ Opérationnel |

---

## 🛠️ Stack de Production (2026)
*   **Core :** Django 6.0 / React 18 / Tailwind CSS.
*   **IA :** Llama 3.3 (via Groq) pour une latence minimale.
*   **Search :** Tavily API pour le sourcing d'offres en temps réel.
*   **PDF :** xhtml2pdf pour le rendu de documents officiels.

---
*Document mis à jour le 12 Avril 2026.*
