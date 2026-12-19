# 05 — Plan d'implémentation

Aujourd'hui : 18 déc. 2026 · Événement : 5 fév. 2027 → **≈ 7 semaines**. Stratégie : **livrer vite ce qui fait de la viralité (J'y serai) puis sécuriser l'argent (billetterie)**. Chaque tâche = `[ ]` à cocher par l'IA. Chaque phase se termine par : lint + typecheck + tests + checklist QA correspondante + déploiement preview.

## Vue d'ensemble
| Phase | Période | Objectif | Livrable de sortie |
|---|---|---|---|
| P0 | 18–20 déc | Fondations | Repo, CI, déploiement preview, design tokens |
| P1 | 21–25 déc | **Lancement J'y serai** | Accueil + J'y serai en ligne (V0 publique) |
| P2 | 26 déc–1ᵉʳ janv | Contenu & précommande | Pages d'info + précommande WhatsApp + mini-admin |
| P3 | 2–10 janv | Billetterie en ligne | Panier, commande, paiement (ou manuel), stock |
| P4 | 11–17 janv | Billets & admin | QR, « mes billets », admin complet, exports |
| P5 | 18–24 janv | Qualité & lancement V1 | SEO, perf, accessibilité, tests e2e, bascule prod |
| P6 | 25 janv–4 fév | Jour J ready | Scan PWA, répétition, gel contenus, plan B |
| P7 | 5–6 fév | Événement | Programme live, support, scan |
| P8 | 7–14 fév | Après | Galerie, palmarès, bilan, remerciements |

---
## P0 — Fondations (18–20 déc)
- [x] Initialiser Next.js 15 + TS strict + Tailwind + ESLint + Prettier + Vitest + Playwright
- [x] Ajouter `AGENTS.md`/`CLAUDE.md`, `docs/`, `technical/`
- [x] Intégrer `tokens.css` + `tailwind.preset.ts` ; charger polices via `next/font`
- [ ] Créer projet Supabase ; exécuter `schema.sql` ; script `db:seed` depuis `seed.json` *(fichiers `supabase/schema.sql`, `supabase/migrations/`, `scripts/db-migrate.ts` et `scripts/db-seed.ts` prêts ; exécution sur le projet Supabase en attente des clés `.env.local`)*
- [ ] Variables d'env locales/preview/prod ; projet Vercel + domaine provisoire *(`.env.example` prêt ; liaison Vercel/Supabase à faire)*
- [x] GitHub Actions : lint, typecheck, test, build
- [x] Layout global : Header, Footer, BottomBar mobile, lien d'évitement, `lang="fr"`
- [x] Page `/_styleguide` (non indexée)
**Fin de phase :** site vide stylé en ligne en preview, CI verte.

## P1 — Lancement J'y serai (21–25 déc) ⭐
- [x] Composants UI : Button, Badge, Card, SectionHeader, Countdown, Tabs, Accordion
- [x] **Accueil complet** (sections 0→11 de `03_SITE_FLOW.md`) avec contenu de `08_CONTENU_EDITORIAL.md`
- [x] **Générateur J'y serai** (cf. `06_SPEC_JY_SERAI.md`) : upload, EXIF, cadrage, 4 gabarits, 2 formats, export PNG, partage
- [x] Compteur anonyme `/api/jys/count` + affichage « X affiches créées »
- [x] OG image dynamique + métadonnées + favicon
- [x] Analytics sans cookie *(script Umami sans cookie intégré dans `app/layout.tsx`, activé si `NEXT_PUBLIC_UMAMI_ID` est défini)*
- [x] Tests : cadrage, rendu texte long (noms longs), HEIC, orientation EXIF
- [ ] **Mise en ligne publique + annonce** (statut WhatsApp du BSFE)
**Fin :** une personne peut créer et partager son affiche en < 60 s sur un Android d'entrée de gamme.

## P2 — Contenu & précommande (26 déc–1ᵉʳ janv)
- [x] Pages : Programme, Filières, Pré-JEB football, Infos pratiques, Partenaires (+ formulaire), FAQ, Contact (+ formulaire), Comité, Intervenants, Culture, légales
- [x] Routes `/api/contact`, `/api/partners` (Zod + Turnstile + rate limit + stockage)
- [x] Programme depuis la base, onglets, `.ics`
- [x] **Précommande WhatsApp** : formulaire (produit, taille, qté, nom, tél) → crée `orders(pending, manual)` → ouvre `wa.me` pré-rempli avec référence
- [x] Admin minimal : login, liste commandes, bouton `Marquer payé`, export CSV
- [x] Revalidation à la demande
**Fin :** on peut déjà encaisser manuellement et tracer chaque commande.

## P3 — Billetterie en ligne (2–10 janv)
- [x] Catalogue produits depuis DB, variantes/tailles, badges de stock
- [x] Panier (état persistant local), validations, totaux (tests unitaires)
- [x] `POST /api/orders` transactionnel : réservation de stock, idempotence, expiration 24 h
- [x] Abstraction `PaymentProvider` ; implémentations `manual` *(confirmé 100 % WhatsApp sans paiement direct sur le site)*
- [x] `payments/init` + `payments/webhook` (signature, idempotence, montants)
- [x] Page paiement + polling statut + gestion échec/annulation
- [x] Cron de réconciliation + expiration des commandes
- [x] Tests : concurrence de stock, double webhook, montant altéré
**Fin :** achat de bout en bout en environnement sandbox du fournisseur.

## P4 — Billets & admin (11–17 janv)
- [x] Génération des billets à `paid` (transaction) : code + signature HMAC + QR
- [x] Page `/commande/[ref]` : billets, téléchargement PNG (`/api/tickets/[code]/image`), partage
- [x] `/mes-billets` (téléphone + référence), rate limit
- [x] Admin : tableau de bord (CA, ventes/jour, stock tailles, affiches J'y serai), produits/prix/stocks, contenus (programme, FAQ, partenaires), messages & leads, renvoi billet, annulation/remboursement manuel
- [x] Journal d'audit ; rôles `owner/staff/scanner`
- [x] Exports CSV (commandes, liste tee-shirts par taille, liste émargement)
**Fin :** le BSFE gère la billetterie seul.

## P5 — Qualité & V1 (18–24 janv)
- [x] SEO : sitemap, robots, JSON-LD Event, OG par page
- [ ] Perf : audit Lighthouse mobile ≥ 90 ; images optimisées ; budget JS *(budget JS `/` mesuré à `108,3 Ko` gzip < 150 Ko via `scripts/load-test.ts` ; Lighthouse mobile CI à exécuter après déploiement Vercel)*
- [ ] A11y : audit axe + test clavier + lecteur d'écran sur achat et J'y serai *(audit `axe-core` WCAG 2.1 AA + parcours clavier Tab validés à 0 violation critique/sérieuse sur `mobile-360` et `desktop` ; contrôle manuel TalkBack sur Android physique à faire avant lancement)*
- [x] e2e Playwright 360 px : achat, J'y serai, contact, admin
- [x] Test de charge léger (k6/Artillery) : 300 utilisateurs *(`scripts/load-test.ts` : 300 requêtes simultanées, 0 échec, p95 1 324 ms)*
- [x] Sécurité : revue RLS, headers CSP, secrets, webhooks
- [ ] Bascule en production, domaine final, paiements en mode **live** (petit test réel) *(à exécuter après liaison Vercel + Supabase et test WhatsApp réel ; aucun paiement en ligne direct conformément à la décision 3)*
- [ ] Communication de lancement billetterie *(à publier par le BSFE après bascule prod)*
**Fin :** V1 stable.

## P6 — Jour J ready (25 janv–4 fév)
- [x] **PWA scan** : caméra, validation signature hors-ligne, file de synchro, feedback couleur/son/vibration
- [x] Mode « événement » : hero adaptatif, programme maintenant/ensuite, banderole « EN DIRECT »
- [ ] Gel des contenus 48 h avant ; relecture complète orthographe *(procédure et checklist dans `docs/13_GUIDE_AGENTS_JOUR_J.md` à appliquer le 3 fév. 2027)*
- [ ] Répétition de scan avec 20 faux billets ; formation de 3 agents d'accueil *(script `scripts/generate-scan-rehearsal.ts` générant les 20 billets HMAC prêt ; séance terrain de 30 min avec les 3 agents à exécuter avant le 5 fév.)*
- [ ] Sauvegarde/export, plan B papier (liste imprimée), plan B réseau (hotspot) *(exports CSV émargement + tee-shirts disponibles en admin ; impression papier et hotspot à préparer à J-1 selon `docs/13_GUIDE_AGENTS_JOUR_J.md`)*
- [x] Page « Mur de remerciements » prête (sponsors)
**Fin :** check-list jour J signée (`docs/13_GUIDE_AGENTS_JOUR_J.md`).

## P7 — Événement (5–6 fév)
Surveillance (Vercel/Sentry), support WhatsApp, scan, mise à jour du programme en direct, collecte photos.

## P8 — Après (7–14 fév)
- [ ] Galerie (albums, lightbox), palmarès/distinctions, vidéo récap
- [ ] Bilan chiffré (participants, ventes, affiches) ; remerciements
- [ ] Archivage : hero « Merci », billetterie fermée, formulaire « Je veux l'édition 2 » (liste d'attente)

## Règles de pilotage
- Définition de « fait » : code + tests + QA + déployé en preview + validé par le BSFE (pour contenus).
- Les `⚠️ À CONFIRMER` bloquent la mise en production de la partie concernée (prix, tee-shirt, horaires).
- Chaque vendredi : démo au BSFE, relevé des décisions dans `12_RISQUES_ET_QUESTIONS_OUVERTES.md`.
