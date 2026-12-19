# 09 — SEO, partage social, analytics, performance

## SEO technique
- `metadata` par page (title ≤ 60 car., description ≤ 155) — textes dans `08_CONTENU_EDITORIAL.md`.
- `sitemap.xml` + `robots.txt` (exclure `/admin`, `/api`, `/_styleguide`, `/commande/*`, `/t/*`).
- **JSON-LD `Event`** sur l'accueil : name, startDate `2027-02-05T09:00+01:00`, endDate `2027-02-06`, location (ENSBBA, Dassa-Zoumè, BJ), organizer (BSFE ENSBBA), eventAttendanceMode offline, offers (liens billetterie, prix, devise XOF, disponibilité).
- URLs en français, propres, canoniques ; `hreflang` inutile (FR seul).
- Pages principales rendues côté serveur (lisibles sans JS).

## Partage social (crucial : le site circule sur WhatsApp)
- Open Graph + Twitter Card ; image **1200×630** générée (`/og`) : fond flyer, titre, dates. Image distincte pour J'y serai et Billetterie.
- Titre ≤ 60 car., description ≤ 110 car. (WhatsApp tronque). Tester avec un statut WhatsApp et un message privé.
- Lien court/QR de campagne (`/?utm_source=whatsapp`).

## Analytics (sans cookie → pas de bannière)
Umami/Plausible. Événements : `cta_pass_click`, `cta_poster_click`, `jys_*` (cf. spec), `add_to_cart`, `checkout_start`, `payment_method_selected`, `order_paid`, `partner_form_submit`, `contact_submit`, `faq_open`, `program_add_calendar`. Entonnoir : visite → billetterie → panier → commande → payé. Tableau de bord admin résumant J'y serai et ventes.

## Performance (réseaux mobiles du Bénin, Android d'entrée de gamme)
| Métrique | Cible |
|---|---|
| LCP (4G) | < 2,5 s |
| INP | < 200 ms |
| CLS | < 0,1 |
| JS initial | < 150 Ko gzip (hors générateur, chargé en dynamique) |
| Poids page d'accueil | < 800 Ko |
| Lighthouse mobile | ≥ 90 perf, ≥ 95 a11y/SEO/bonnes pratiques |
Techniques : `next/image` (AVIF/WebP, `sizes`), hero sans vidéo, polices self-host + subset, import dynamique du générateur et de `heic2any`, ISR, `prefetch` limité, SVG optimisés (SVGO), pas de bibliothèque d'animation lourde au-dessus de la ligne de flottaison, `loading="lazy"` sous la ligne, mode « économie de données » (`Save-Data`) → désactiver animations/ images décoratives.
Tests : Lighthouse CI en PR ; test throttlé « Slow 4G » et « 3G » ; appareil réel Android (Tecno/Itel type) si possible.

## Accessibilité & i18n
`lang="fr"`, dates formatées `fr-BJ`/`fr-FR` (`vendredi 5 février 2027`), nombres `2 500 F CFA` (espace insécable fine). Pas de dépendance à l'e-mail (beaucoup d'étudiants n'en consultent pas) : **le téléphone/WhatsApp est l'identifiant principal**.
