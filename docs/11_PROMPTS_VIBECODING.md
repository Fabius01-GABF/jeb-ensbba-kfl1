# 11 — Prompts de vibecoding (à copier-coller dans l'ordre)

> Conseils : une phase = une session. Joindre `AGENTS.md` et les docs cités. Après chaque phase, demander à l'IA de cocher `05_PLAN_IMPLEMENTATION.md` et de lister ce qui reste `⚠️`.

## Prompt 0 — Cadrage
```
Tu es mon développeur senior. Lis AGENTS.md puis docs/01_PRD.md, 02_TRD.md, 03_SITE_FLOW.md, 04_DESIGN_SYSTEM.md et 05_PLAN_IMPLEMENTATION.md.
Résume en 15 lignes : le produit, les 2 fonctions prioritaires, la stack, les risques. Liste les points ⚠️ À CONFIRMER qui bloquent le plus, et propose des hypothèses par défaut. N'écris pas de code. Attends mon "go".
```

## Prompt P0 — Fondations
```
Exécute la phase P0 de docs/05_PLAN_IMPLEMENTATION.md. Initialise Next.js 15 (App Router, TS strict), Tailwind avec technical/tailwind.preset.ts et technical/tokens.css, polices via next/font (Bricolage Grotesque, Plus Jakarta Sans, Caveat), ESLint/Prettier, Vitest, Playwright, GitHub Actions. Crée Header, Footer, BottomBar mobile, lien d'évitement et la page /_styleguide (noindex) qui montre couleurs, typo, boutons, cartes, champs avec le design system 04. Prépare Supabase : migration depuis technical/schema.sql et script db:seed depuis technical/seed.json. Respecte AGENTS.md. Termine par la liste des fichiers créés et les commandes à lancer.
```

## Prompt P1a — Accueil
```
Construis la page d'accueil selon docs/03_SITE_FLOW.md §3 avec le contenu exact de docs/08_CONTENU_EDITORIAL.md et le design system (docs/04). Sections numérotées 01→08 automatiquement. Compte à rebours vers 2027-02-05T09:00:00+01:00 (états avant/pendant/après). Mobile-first 360 px, animations d'entrée sobres désactivables (prefers-reduced-motion), motifs SVG hélice ADN et vagues. Les données (programme, filières, FAQ, produits) viennent de la base/seed. Pas d'images lourdes : crée des illustrations SVG si pas de photos. Ajoute metadata, JSON-LD Event et image OG.
```

## Prompt P1b — J'y serai
```
Implémente le générateur "J'y serai" en suivant à la lettre docs/06_SPEC_JY_SERAI.md : 3 étapes, aperçu temps réel en Canvas 2D, 4 gabarits (Royal, Science, Nuit, Filière) × 2 formats (1080×1080, 1080×1920), gestes déplacer/pincer, EXIF, HEIC à la demande, nom long géré, export PNG nommé proprement, Web Share avec repli, légende copiable, localStorage sans la photo, compteur anonyme POST /api/jys/count, service worker pour usage hors-ligne. La photo ne doit JAMAIS être envoyée au réseau. Écris les tests unitaires (cadrage, fit du texte, slug) et un test Playwright de snapshot pour les 8 combinaisons avec données factices. Respecte les tokens du design system.
```

## Prompt P2 — Pages & précommande
```
Phase P2 de docs/05 : crée les pages Programme (onglets Pré-JEB/Vendredi/Samedi, filtre par type, export .ics), Filières, Pré-JEB football, Infos pratiques, Partenaires (formulaire), FAQ (accordéon + recherche), Contact (formulaire), Comité, Intervenants, Culture, pages légales. Routes /api/contact et /api/partners avec Zod, Turnstile et rate limit. Ajoute la précommande WhatsApp (formulaire → commande pending/manual → lien wa.me pré-rempli avec la référence) et un mini-admin protégé (Supabase Auth) : liste des commandes, "Marquer payé", export CSV. Aucun horaire ou prix inventé : utilise les valeurs ⚠️ avec le libellé "Annoncé prochainement" ou "À confirmer" selon seed.json.
```

## Prompt P3 — Billetterie
```
Phase P3 : implémente la billetterie selon docs/07_SPEC_BILLETTERIE.md et docs/02_TRD.md §5–6. Catalogue avec variantes/tailles et stock, panier persistant, POST /api/orders transactionnel (réservation de stock atomique via reserve_stock, idempotency key, expiration 24 h), interface PaymentProvider avec implémentations "manual" et "<fedapay|kkiapay>" (clés en variables d'env, mode sandbox), payments/init, webhook signé et idempotent, polling du statut, cron de réconciliation/expiration. Écris les tests : stock concurrent, double webhook, montant altéré. Ne stocke aucune donnée de carte/compte Mobile Money.
```

## Prompt P4 — Billets & admin
```
Phase P4 : à la transition pending→paid, crée les billets (code JEB-XXXXXXXX + signature HMAC-SHA256 avec TICKET_HMAC_SECRET), QR vers /t/<code>.<sig>. Page /commande/[ref] (billets, téléchargement PNG via @vercel/og, partage), /mes-billets (téléphone + référence, rate limit, message d'erreur générique). Admin complet selon docs/07 §7 : tableau de bord, commandes (marquer payé/annuler/renvoyer), produits/stocks, contenus (programme, FAQ, partenaires), messages/leads, stats J'y serai, exports CSV (commandes, tee-shirts par taille, émargement), rôles owner/staff/scanner, journal d'audit. Vérifie les policies RLS.
```

## Prompt P5 — Qualité
```
Phase P5 : sitemap, robots, JSON-LD, OG par page; audit Lighthouse mobile (≥90) et applique les correctifs (budget JS < 150 Ko, images, polices); audit axe + parcours clavier; tests e2e Playwright 360 px (achat B1/B3, J'y serai J1, contact, admin); test de charge léger; revue sécurité (CSP, RLS, secrets, webhooks). Déroule docs/10_QA_TESTS.md et fournis un rapport tableau OK/KO avec correctifs.
```

## Prompt P6 — Jour J
```
Phase P6 : construis /admin/scan en PWA (caméra, vérification locale de la signature, confirmation en ligne, file hors-ligne + synchro, résultats VALIDE/DÉJÀ UTILISÉ/INVALIDE en couleur + texte + son/vibration, recherche manuelle, compteur du jour, case "tee-shirt remis"). Ajoute le "mode événement" du site (badge EN DIRECT, programme maintenant/ensuite, CTA adaptés selon la date). Produis un guide d'une page pour les agents d'accueil et un plan B.
```

## Prompt P8 — Après l'événement
```
Passe le site en mode "après" : hero "Merci d'avoir fait la JEB 2027", billetterie fermée, galerie (albums par jour, lightbox, lazy-loading), palmarès/distinctions, page remerciements sponsors, bilan chiffré, formulaire liste d'attente pour l'édition 2.
```

## Prompts utilitaires
- **Relecture contenu :** « Parcours toutes les pages et signale tout texte non conforme à docs/08, toute donnée ⚠️ affichée comme officielle, toute faute. »
- **Débogage :** « Reproduis le bug [..] avec un test qui échoue, corrige, vérifie qu'aucun test existant ne casse, explique la cause en 3 lignes. »
- **Refactor sûr :** « Sans changer le comportement, extrais [..], conserve les tests verts, ne touche pas au schéma. »
- **Design :** « Compare cette page au design system 04 : liste les écarts (couleurs, typo, espacements, états) et corrige-les uniquement avec les tokens. »
