# AGENTS.md — Règles permanentes pour l'IA de code (projet « JEB 2027 »)

## Projet
Site officiel de la **Journée des Étudiants Biotechnologues (JEB) — 1ʳᵉ édition**, ENSBBA / BSFE, Dassa-Zoumè (Bénin), **5–6 février 2027**.
Deux fonctions prioritaires : **« J'y serai »** (générateur d'affiches personnalisées) et **Billetterie** (pass + tee-shirt officiel). Autres sections : programme, filières, pré-JEB football, partenaires, FAQ, contact, infos pratiques, galerie.

## Documents de référence (lire AVANT de coder)
`docs/01_PRD.md` → `02_TRD.md` → `03_SITE_FLOW.md` → `04_DESIGN_SYSTEM.md` → `05_PLAN_IMPLEMENTATION.md`. Specs détaillées : `06_SPEC_JY_SERAI.md`, `07_SPEC_BILLETTERIE.md`. Textes : `08_CONTENU_EDITORIAL.md`. En cas de conflit : PRD > TRD > Design System > reste.

## Stack imposée
Next.js (App Router) + TypeScript strict + Tailwind CSS (preset `technical/tailwind.preset.ts`) + Supabase (Postgres, Storage, Auth admin) + Vercel. Canvas 2D natif pour le générateur. Pas de dépendance lourde sans justification.

## Règles non négociables
1. **Langue de l'interface : français (Bénin).** Tutoiement, ton festif mais sérieux (voir `08_CONTENU_EDITORIAL.md`). Aucun texte en lorem ipsum.
2. **Mobile-first**, testé à 360 px. Public majoritairement sur smartphone, réseaux 3G/4G instables : budget de performance dans `09_SEO_ANALYTICS_PERF.md`.
3. **Ne jamais inventer** une donnée officielle (heure, prix, nom d'intervenant, lieu précis). Utiliser les valeurs `⚠️ À CONFIRMER` via la table `settings`/`seed.json` et afficher « Annoncé prochainement » si vide.
4. **Montants en FCFA**, entiers, formatés `2 500 F CFA`. Fuseau `Africa/Porto-Novo` (UTC+1).
5. **Design : uniquement les tokens** de `technical/tokens.css`. Pas de couleur/espacement en dur.
6. **Accessibilité** : contraste AA, focus visible, `alt`, labels, `prefers-reduced-motion`.
7. **Sécurité** : validation Zod côté serveur, RLS Supabase activée, aucune clé secrète côté client, rate limiting + Turnstile sur formulaires publics, QR billets signés HMAC.
8. **Données personnelles** : minimum nécessaire (nom, téléphone). Photos du générateur **traitées uniquement dans le navigateur**, jamais envoyées au serveur.
9. Petits commits, un par tâche du plan ; cocher la tâche dans `05_PLAN_IMPLEMENTATION.md`.
10. Après chaque phase : lancer `pnpm lint && pnpm typecheck && pnpm test` et dérouler la checklist de `10_QA_TESTS.md` concernée.

## Commandes
`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm db:migrate` · `pnpm db:seed`

## Ce qu'il ne faut pas faire
Pas de refonte de la stack, pas de CMS externe, pas de login obligatoire pour acheter ou générer une affiche, pas de popup bloquante, pas de carrousel auto-défilant sans pause, pas d'images > 300 Ko sans optimisation.
