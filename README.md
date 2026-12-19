# Kit de vibecoding — Site web de la JEB 2027

**Événement :** Journée des Étudiants Biotechnologues (JEB) — 1ʳᵉ édition
**Organisateur :** BSFE ENSBBA (UNSTIM) — Dassa-Zoumè, Bénin
**Dates :** vendredi 5 et samedi 6 février 2027, 09h00 (pré-JEB : tournoi de football inter-promotions en amont)
**Thème :** « Sciences au service de l'Homme » — baseline flyers : « Ensemble pour la science et l'excellence »

## Contenu du kit

| Fichier | Rôle |
|---|---|
| `AGENTS.md` (= `CLAUDE.md`) | Règles permanentes à donner à l'IA de code (à placer à la racine du repo) |
| `docs/01_PRD.md` | Product Requirements : vision, personas, fonctionnalités, critères d'acceptation |
| `docs/02_TRD.md` | Technical Requirements : stack, architecture, modèle de données, API, sécurité |
| `docs/03_SITE_FLOW.md` | Arborescence, navigation, parcours utilisateurs, wireframes textuels page par page |
| `docs/04_DESIGN_SYSTEM.md` | Identité visuelle, tokens, typo, composants, motion, accessibilité, gabarits d'affiches |
| `docs/05_PLAN_IMPLEMENTATION.md` | Phases, tâches cochables, livrables, critères de fin, calendrier jusqu'au 5 février |
| `docs/06_SPEC_JY_SERAI.md` | Spécification détaillée du générateur d'affiches « J'y serai » |
| `docs/07_SPEC_BILLETTERIE.md` | Spécification pass + tee-shirt, paiement, billets QR, scan à l'entrée |
| `docs/08_CONTENU_EDITORIAL.md` | Tous les textes FR prêts à intégrer (hero, programme, filières, FAQ, microcopy, SEO) |
| `docs/09_SEO_ANALYTICS_PERF.md` | SEO, partage social, analytics, budget de performance (réseaux mobiles) |
| `docs/10_QA_TESTS.md` | Checklist de recette et scénarios de test |
| `docs/11_PROMPTS_VIBECODING.md` | Prompts prêts à copier-coller, phase par phase |
| `docs/12_RISQUES_ET_QUESTIONS_OUVERTES.md` | Points à confirmer avec le BSFE, hypothèses retenues, risques |
| `technical/schema.sql` | Schéma Postgres/Supabase + RLS |
| `technical/tokens.css` | Variables CSS du design system |
| `technical/tailwind.preset.ts` | Preset Tailwind reprenant les tokens |
| `technical/seed.json` | Données initiales (programme, filières, FAQ, produits) |
| `technical/.env.example` | Variables d'environnement |
| `assets-reference/` | Flyer officiel d'appel aux sponsors (référence couleurs/logos) |

## Comment l'utiliser avec une IA de code (Claude Code, Cursor, Lovable, Bolt…)

1. Créer le repo, y copier `AGENTS.md` (+ `CLAUDE.md`), le dossier `docs/` et `technical/`.
2. Ouvrir `docs/11_PROMPTS_VIBECODING.md`, lancer le **Prompt 0** (cadrage), puis les phases dans l'ordre.
3. À chaque phase, demander à l'IA de cocher les tâches de `05_PLAN_IMPLEMENTATION.md` et de lancer la checklist de `10_QA_TESTS.md`.
4. Remplacer les valeurs marquées `⚠️ À CONFIRMER` dès que le BSFE les valide (prix, horaires, intervenants…).

## Constats issus de l'analyse du dossier Drive

- Le dossier contient le **projet JEB (PDF)**, 3 flyers d'annonce et **1 flyer d'appel aux sponsors**.
- **Dates :** deux flyers annonçaient les 29–30 janvier ; un flyer « report » et le flyer sponsors indiquent **5–6 février 2027**. Le kit retient **5–6 février 2027** (le 5 février 2027 est bien un vendredi, cohérent avec le PDF).
- **Prix et tee-shirt :** le PDF cite « 2500 F par tête : restauration et t-shirt » et 100 tee-shirts à 1 500 F l'unité en première commande. Aucun prix de pass n'est officiel → paramétrable dans l'admin, marqué à confirmer.
- **Site de référence** (Gala de Confraternité des STIM) : bonnes idées reprises (hero + compte à rebours, générateur d'affiche 3 étapes, pass simple/binôme/groupe, commande par WhatsApp) ; défauts corrigés (numérotation incohérente 01-02-04-03, pas de menu ni de footer identifiables, paiement 100 % manuel).
