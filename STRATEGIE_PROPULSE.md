# ProPulse : Accélérateur de Carrière Intelligent 

## 1. Le Problème (Contexte Sénégalais)
Le marché de l'emploi au Sénégal souffre d'un paradoxe structurel :
*   **Invisibilité des compétences :** 90% de l'économie est informelle. Des milliers de jeunes acquièrent des compétences réelles (gestion, vente, technique) qui ne sont jamais formalisées sur un CV standard.
*   **Le fossé de l'opérationnalité :** Les recruteurs (PME/PMI) rejettent les diplômés trop "théoriques" et privilégient le réseau, faute d'outils de vérification fiables.
*   **Saturation des Job Boards :** Les plateformes actuelles (LinkedIn, Emploi.sn) se concentrent sur les cadres, laissant de côté le "Missing Middle" (techniciens, gestionnaires de proximité, métiers de services).

## 2. La Solution ProPulse
ProPulse ne se contente pas de lister des offres. C'est une **infrastructure de confiance** qui transforme le parcours de vie en capital professionnel.

### A. Le Storytelling Augmenté (IA Narrative)
Au lieu d'un CV statique, l'utilisateur construit son **"Profil Narratif"**. Notre IA analyse le langage naturel pour extraire des compétences normées à partir d'expériences informelles.
*   *Exemple :* "J'ai géré la logistique d'une boutique à Sandaga" → Traduit en : "Gestion de stocks, optimisation de chaîne d'approvisionnement, comptabilité de caisse".

### B. L'Agent Scout (Talent Agent Personnel)
Notre agent autonome (`Job_Agent`) agit comme un agent de joueur de foot pour chaque utilisateur :
1.  **Sourcing Web Fiable :** Recherche via Tavily, filtrage Python, validation des URLs et déduplication des sources.
2.  **Matching par Potentiel :** Identifie les opportunités là où les compétences transversales de l'utilisateur peuvent briller.
3.  **Candidature Assistée :** Génère des notes d'intérêt qui expliquent au recruteur la valeur ajoutée spécifique du candidat.

### B bis. Le Simulateur d'Entretien Vocal
Le simulateur d'entretien combine un LLM rapide et les capacités natives du navigateur :
1.  **Cerveau conversationnel :** Gemini 2.5 Flash génère les réponses du recruteur en fonction du profil et de l'historique.
2.  **Entrée vocale :** Le navigateur convertit la voix du candidat en texte via Web Speech API.
3.  **Sortie vocale :** Le navigateur lit ensuite la réponse texte à voix haute via SpeechSynthesis.
4.  **Conséquence produit :** coût faible, faible latence, pas de pipeline audio serveur complexe.

### C. La Preuve de Compétence (Milestones & Achievements)
Un système de validation de jalons (projets réalisés, micro-certifications, témoignages vérifiés) qui remplace la simple déclaration par la preuve.

## 3. Modèle Économique & Impact (Pitch Investisseur)
*   **Cible :** Les 1,3 million d'utilisateurs LinkedIn au Sénégal et les 34% de jeunes NEET cherchant une insertion.
*   **Différenciateur :** Nous sommes les seuls à "formaliser" le capital humain issu du secteur informel.
*   **Scalabilité :** Une solution 100% logicielle (IA + API web natives) capable d'offrir un coaching de carrière de haut niveau pour un coût marginal quasi nul, là où les structures étatiques (ANPEJ) sont limitées par leur présence physique.

## 4. Architecture de Confiance
Pour éviter les effets de démonstration trompeurs, ProPulse sépare les responsabilités critiques :
*   **Authentification :** Tokens DRF côté API pour sécuriser les parcours utilisateur.
*   **Recherche d'offres :** URLs gardées sous contrôle Python, jamais inventées par le LLM.
*   **Voix :** Audio produit localement par le navigateur, pas par un service externe opaque.
*   **LLM :** Gemini 2.5 Flash concentré sur l'analyse et la conversation, pas sur les fonctions de transport ou de sécurité.


