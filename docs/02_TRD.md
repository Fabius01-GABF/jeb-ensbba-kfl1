# 02 — TRD : Exigences techniques

## 1. Stack
| Couche | Choix | Raison |
|---|---|---|
| Framework | **Next.js 15 (App Router) + React 19 + TypeScript strict** | SSR/ISR pour SEO et vitesse, API routes, déploiement Vercel simple |
| Style | **Tailwind CSS 4** + preset tokens (`technical/tailwind.preset.ts`) + `tokens.css` | cohérence design system |
| UI | composants maison + **Radix UI** primitives (accordion, dialog, tabs) | accessibilité |
| Animations | CSS + **Motion** (framer-motion) sobre ; respecter `prefers-reduced-motion` | perf |
| Données | **Supabase** (Postgres + RLS + Storage + Auth) | gratuit pour démarrer, admin rapide |
| Validation | **Zod** (partagé client/serveur) ; formulaires **react-hook-form** | |
| Générateur | **Canvas 2D natif** + `createImageBitmap` ; EXIF via `exifr` ; pas de lib de canvas lourde | léger, offline |
| QR | `qrcode` (génération) ; `@zxing/browser` ou `qr-scanner` (scan admin) | |
| Billet image | `@vercel/og` (satori) pour PNG serveur ; PDF optionnel `pdf-lib` | |
| Paiement | **FedaPay** (MTN MoMo/Moov, Bénin) **ou KkiaPay** — abstrait derrière `PaymentProvider` ; repli « manuel WhatsApp » | ⚠️ choix à confirmer |
| Messagerie | Lien `wa.me` pré-rempli (MVP) ; e-mail transactionnel Resend (V1, optionnel car peu d'e-mails étudiants) ; WhatsApp Business API = hors périmètre | |
| Anti-spam | **Cloudflare Turnstile** + rate limit (Upstash Redis ou table + `pg`) | |
| Analytics | **Umami** ou **Plausible** (sans cookie) | |
| Tests | Vitest (unitaires), Playwright (e2e mobile 360 px) | |
| CI/CD | GitHub Actions → Vercel (preview par PR) | |
| Gestionnaire | pnpm | |

## 2. Architecture
```mermaid
flowchart LR
  U[Visiteur mobile] -->|HTTPS| V[Vercel Edge / Next.js]
  V -->|SSR/ISR| P[Pages publiques]
  V -->|Route Handlers| API[/api/*]
  API --> DB[(Supabase Postgres)]
  API --> ST[(Supabase Storage)]
  API -->|init paiement| PAY[FedaPay / KkiaPay]
  PAY -->|webhook signé| API
  A[Admin BSFE] -->|Auth email| V
  S[Agent scan PWA] -->|/api/scan| API
  U -.photo locale.-> G[Générateur Canvas (navigateur uniquement)]
```
Principes : **public en lecture via SSR/ISR** (contenu `revalidate: 300`, révalidation à la demande depuis l'admin) ; **écritures uniquement via Route Handlers** avec clé `service_role` côté serveur ; le client n'a que la clé `anon` + RLS lecture seule sur contenu public.

## 3. Structure du repo
```
/app
  (public)/page.tsx                 # accueil
  (public)/j-y-serai/page.tsx
  (public)/billetterie/page.tsx     # catalogue
  (public)/billetterie/panier/page.tsx
  (public)/billetterie/paiement/[ref]/page.tsx
  (public)/commande/[ref]/page.tsx  # confirmation + billets
  (public)/mes-billets/page.tsx
  (public)/programme/page.tsx
  (public)/filieres/page.tsx
  (public)/pre-jeb-football/page.tsx
  (public)/intervenants/page.tsx
  (public)/culture/page.tsx
  (public)/partenaires/page.tsx
  (public)/infos-pratiques/page.tsx
  (public)/comite/page.tsx
  (public)/faq/page.tsx
  (public)/contact/page.tsx
  (public)/galerie/page.tsx
  (public)/legal/[slug]/page.tsx
  admin/(auth)/...                  # dashboard, commandes, produits, contenus, scan
  api/orders/route.ts               # POST créer commande
  api/orders/[ref]/route.ts         # GET statut
  api/payments/init/route.ts
  api/payments/webhook/route.ts
  api/tickets/lookup/route.ts
  api/tickets/[code]/image/route.ts # PNG du billet
  api/scan/route.ts
  api/contact/route.ts
  api/partners/route.ts
  api/jys/count/route.ts            # compteur anonyme d'affiches
  api/revalidate/route.ts
  og/route.tsx                      # images Open Graph
/components  /ui /sections /jys /tickets /admin
/lib  supabase/ payments/ tickets/ jys/ validators/ format/ dates/
/content   seed.json
/supabase  migrations/ schema.sql
/tests
```

## 4. Modèle de données
Schéma complet : `technical/schema.sql`. Tables : `settings`, `event_days`, `program_items`, `filieres`, `faq_items`, `team_members`, `partners`, `products`, `product_variants`, `orders`, `order_items`, `payments`, `tickets`, `scan_logs`, `contact_messages`, `partner_leads`, `jys_events` (compteur anonyme), `gallery_items`, `admin_profiles`.
Règles : `orders.reference` lisible `JEB-27-XXXXX` (base32 sans I/O/0/1) ; `tickets.code` = `JEB-<8 car>` ; `tickets.sig` = HMAC-SHA256(`code|order_id|day_mask`, `TICKET_HMAC_SECRET`) tronqué 16 octets base32. **QR = `https://<domaine>/t/<code>.<sig>`** (scan admin vérifie la signature sans réseau, puis confirme en ligne).

## 5. API (contrats)
Toutes les entrées validées Zod ; réponses JSON `{ ok: boolean, data?, error?: { code, message } }`. Codes d'erreur : `VALIDATION`, `RATE_LIMIT`, `OUT_OF_STOCK`, `NOT_FOUND`, `PAYMENT_FAILED`, `ALREADY_USED`, `INVALID_SIGNATURE`, `FORBIDDEN`.

| Méthode & route | Entrée | Sortie | Notes |
|---|---|---|---|
| `POST /api/orders` | `{ items:[{variantId, qty}], buyer:{fullName, phone, filiere?, status?}, turnstileToken, idempotencyKey }` | `{ reference, total, expiresAt }` | réserve le stock (transaction), statut `pending` |
| `GET /api/orders/[ref]?phone=` | — | commande + billets si `paid` | exige le téléphone (4 derniers chiffres min) |
| `POST /api/payments/init` | `{ reference, method:'momo_mtn'\|'momo_moov'\|'manual' }` | `{ checkoutUrl }` ou `{ whatsappUrl }` | |
| `POST /api/payments/webhook` | payload fournisseur | 200 | **vérifier signature**, idempotent, passe commande à `paid`, émet billets |
| `POST /api/tickets/lookup` | `{ phone, reference }` | billets | rate limit strict |
| `POST /api/scan` | `{ qr, day }` (auth scanner) | `{ status:'valid'\|'already_used'\|'invalid', holder, product }` | écrit `scan_logs` |
| `POST /api/contact` · `POST /api/partners` | formulaires + Turnstile | `{ ok }` | notification admin |
| `POST /api/jys/count` | `{ template, format }` | `{ ok }` | **aucune donnée perso, aucune photo** |
| `POST /api/revalidate` | secret | — | appelé après édition admin |

## 6. Flux paiement (V1)
1. Création commande `pending` + réservation stock. 2. `payments/init` → FedaPay/KkiaPay transaction (montant, callback, `reference`). 3. Redirection / widget ; l'utilisateur valide sur son téléphone. 4. **Webhook** → vérif signature + montant + devise + référence → `orders.status='paid'` + création billets (transaction SQL). 5. Page `/commande/[ref]` interroge le statut (polling 3 s, 2 min max) puis affiche billets. 6. **Réconciliation** : cron (Vercel Cron, 10 min) interroge le fournisseur pour les commandes `pending` < 24 h ; expire les anciennes.
**Mode manuel (MVP/repli) :** commande `pending` + lien `wa.me/<numéro>?text=...` avec référence et récap ; l'admin voit la commande, marque `paid` après réception Mobile Money → billets émis.

## 7. Générateur J'y serai (technique) — voir `06_SPEC_JY_SERAI.md`
Rendu **100 % client**. Polices chargées via `document.fonts.load` avant dessin. Canvas hors écran pour export (1080×1080 / 1080×1920) ; aperçu en canvas redimensionné (`devicePixelRatio` plafonné à 2). Photo : `createImageBitmap(file, { imageOrientation:'from-image' })`, redimension max 2048 px côté long avant traitement (mémoire mobile). Export via `canvas.toBlob('image/png')` ; partage `navigator.share({files})` si supporté, sinon téléchargement + lien `wa.me`. Détourage de fond **non inclus** (option V2 : `@imgly/background-removal` chargé à la demande).

## 8. Sécurité
RLS activée sur toutes les tables ; `anon` : SELECT seulement sur contenu publié ; aucune écriture directe client. Admin : Supabase Auth + table `admin_profiles(role)` (`owner`, `staff`, `scanner`) ; middleware Next protégeant `/admin`. Secrets uniquement serveur. Webhook : signature + IP allowlist si disponible. Rate limit : commandes 5/10 min/IP, lookup 10/10 min/IP, contact 3/10 min/IP. Turnstile sur commande, contact, partenaires. Headers : CSP stricte, HSTS, `X-Content-Type-Options`, `Referrer-Policy`. QR signés ; comparaison en temps constant. Journalisation admin (`audit_log`). Sauvegarde : export CSV commandes quotidien (J-7→J+2).
**Données personnelles :** collecter nom + téléphone (+ filière) ; durée de conservation 12 mois ; page confidentialité ; suppression sur demande.

## 9. Performance & hors-ligne
Budget : HTML < 40 Ko, JS initial < 150 Ko gzip, CSS < 40 Ko, images WebP/AVIF via `next/image`, polices self-hosted (`font-display: swap`, sous-ensemble latin, 2 familles max), pas de vidéo autoplay. ISR pour pages publiques. **PWA légère** : manifest + service worker (cache shell, générateur, billets déjà vus). Scan admin : fonctionne en mode dégradé hors-ligne (liste de codes valides pré-chargée, file de synchro).

## 10. Environnements & variables
`technical/.env.example`. Environnements : `local`, `preview` (par PR), `production`. Domaine ⚠️ (ex. `jeb-ensbba.bj`/`jeb2027.vercel.app` en attendant). Région Supabase proche (EU).

## 11. Observabilité
Vercel Analytics + Umami ; Sentry (erreurs) ; alertes webhook en échec (e-mail/WhatsApp admin) ; page `/admin/health`.

## 12. Définition de « terminé » technique
Types stricts sans `any`, lint propre, tests unitaires sur : calcul du total, génération/vérification de signature, idempotence webhook, décrément de stock concurrent, cadrage du générateur ; e2e : parcours achat (mock paiement), parcours J'y serai, parcours scan.
