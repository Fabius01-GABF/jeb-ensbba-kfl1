# 10 — Recette (QA) & tests

## A. Checklist globale (chaque phase)
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` OK
- [ ] 360 px, 390 px, 768 px, 1280 px : aucune coupure horizontale
- [ ] Navigation clavier complète, focus visible
- [ ] Aucun texte « lorem », aucun TODO visible, aucune donnée `⚠️` présentée comme officielle
- [ ] Orthographe/accents relus ; dates et chiffres identiques partout (5–6 fév. 2027, +700)
- [ ] Lighthouse mobile ≥ 90

## B. Scénarios J'y serai
| # | Scénario | Attendu |
|---|---|---|
| J1 | Photo portrait JPEG, nom court | Aperçu live, PNG 1080×1080 correct |
| J2 | Photo iPhone avec rotation EXIF | Orientation correcte |
| J3 | Photo HEIC | Convertie ou message d'aide clair |
| J4 | Nom 30 caractères / accents / apostrophe | Texte réduit ou 2 lignes, pas de débordement |
| J5 | Format Story | 1080×1920, zones de sécurité respectées |
| J6 | Partage sans Web Share | Repli téléchargement + lien WhatsApp |
| J7 | Hors-ligne après 1ʳᵉ visite | Générateur fonctionne |
| J8 | Aucune photo | Placeholder, bouton télécharger inactif ou message |
| J9 | Réseau : vérifier que la photo n'est jamais envoyée | Aucune requête contenant l'image |

## C. Scénarios billetterie
| # | Scénario | Attendu |
|---|---|---|
| B1 | Achat Pack taille M ×1, paiement OK | Commande `paid`, 1 billet QR |
| B2 | Pack ×3 avec 3 noms | 3 billets nominatifs |
| B3 | Double clic sur « Payer » | Une seule commande (idempotence) |
| B4 | Dernier tee-shirt taille L pris par 2 acheteurs simultanés | Un seul réussit, l'autre reçoit `OUT_OF_STOCK` |
| B5 | Webhook reçu 2 fois | Un seul jeu de billets |
| B6 | Webhook avec montant altéré / mauvaise signature | Rejeté, commande reste `pending`, alerte |
| B7 | Paiement abandonné | Commande expire à 24 h, stock libéré |
| B8 | Paiement réussi, webhook perdu | Réconciliation passe la commande à `paid` |
| B9 | Mode manuel : admin marque payé | Billets émis ; journal d'audit |
| B10 | `Mes billets` mauvais téléphone | Message générique, rate limit après 10 essais |
| B11 | Ventes clôturées | CTA désactivés + WhatsApp |
| B12 | Prix modifié en admin | Pris en compte immédiatement ; anciennes commandes inchangées |

## D. Scan
| # | Scénario | Attendu |
|---|---|---|
| S1 | QR valide jour 1 | VALIDE vert + nom |
| S2 | Même QR re-scanné jour 1 | DÉJÀ UTILISÉ orange |
| S3 | Même QR jour 2 | VALIDE |
| S4 | QR modifié / signature fausse | INVALIDE rouge |
| S5 | QR d'une commande non payée | INVALIDE |
| S6 | Hors-ligne | Validation locale + synchro ensuite |
| S7 | Rôle `staff` sans accès scan / `scanner` sans accès commandes | Droits respectés |

## E. Sécurité
RLS : un client anon ne peut lire ni `orders`, `tickets`, `payments`, `contact_messages` ; secrets absents du bundle client ; CSP active ; `/admin` redirige si non connecté ; injection HTML dans les formulaires neutralisée ; rate limits effectifs ; webhooks authentifiés.

## F. Accessibilité
axe sans erreur critique ; lecteur d'écran (TalkBack) sur achat et J'y serai ; contrastes ; zoom 200 % ; `prefers-reduced-motion`.

## G. Contenu
Chaque page affiche des données issues de la base/seed ; aucune heure inventée ; états vides corrects ; version « événement passé » testée en simulant la date.

## H. Tests automatisés minimaux
Unitaires : `formatFcfa`, calcul total panier, génération/vérification HMAC, fit du texte du gabarit, calcul de cadrage, slug de fichier, expiration commande. Intégration : création de commande + stock concurrent, webhook idempotent. e2e : B1, B3, J1, S1–S4.
