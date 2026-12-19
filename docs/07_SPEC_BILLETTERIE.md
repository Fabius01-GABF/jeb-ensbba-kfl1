# 07 — Spécification Billetterie (pass + tee-shirt)

## 1. Produits (modifiables en admin) — ⚠️ prix à valider
| SKU | Produit | Contenu | Prix de départ | Variantes |
|---|---|---|---|---|
| `PACK-JEB` | Pack JEB | Accès 2 jours + restauration + tee-shirt officiel | **2 500 F CFA** (seule base officielle : « 2 500 F par tête : restauration et t-shirt ») | tailles S–XXL |
| `PASS-JEB` | Pass sans tee-shirt | Accès 2 jours + restauration | **1 000 F** *(placeholder)* | — |
| `TSHIRT-JEB` | Tee-shirt seul | Tee-shirt officiel | **2 000 F** *(placeholder)* | tailles S–XXL |
Remarques : coût de revient tee-shirt 1 500 F (100 pièces, 1ʳᵉ commande) → prévoir **stock par taille** et date limite de commande pour lancer une 2ᵉ série. Option **Pass groupe/filière** (≥ 10 pers.) : commande via formulaire dédié → code promo/prix de groupe ⚠️. Variante tarifaire externe/étudiant ENSBBA ⚠️.
Visuel tee-shirt : « design en cours de validation » → afficher une maquette placeholder, étiqueter « Visuel non contractuel ».

## 2. Règles
- Quantité max par commande : 10 (configurable) ; 1 titulaire nommé par billet (par défaut l'acheteur ; modifiable avant paiement).
- **Billet** : valable les 2 jours (`days_mask = 3`), **1 entrée validée par jour**. Le tee-shirt se retire à l'accueil sur présentation du QR (compte comme « retrait » à cocher dans l'admin : `tickets.tshirt_collected`, déjà au schéma).
- Expiration commande `pending` : 24 h ⚠️ → stock libéré.
- Aucun remboursement après paiement, sauf annulation de l'événement ⚠️ (CGV).
- Clôture des ventes : date configurable ; après clôture, bouton « Vente en ligne terminée — contacte-nous sur WhatsApp ».

## 3. Parcours d'achat (écrans)
1. **Catalogue** (`/billetterie`) : 3 cartes produit, sélecteur taille/quantité, `Ajouter`.
2. **Panier / informations** (`/billetterie/panier`) : récap, nom complet*, téléphone WhatsApp* (+229, format 10 chiffres), filière (option), nom des titulaires.
3. **Paiement** (`/billetterie/paiement/[ref]`) : choix `MTN MoMo` · `Moov Money` · `Paiement manuel via WhatsApp`.
4. **Confirmation** (`/commande/[ref]`) : statut, billets, actions.
Tous les écrans : récap sticky, total clair, aucun frais caché, support WhatsApp visible.

## 4. Paiement
- **Interface** `PaymentProvider { init(order): Promise<{checkoutUrl}>; verifyWebhook(req): Event; fetchStatus(txId): Status }`.
- **Fournisseurs candidats** (⚠️ choix à faire après vérification des frais, délais de reversement et compte marchand ouvert au nom du BSFE/association) : FedaPay, KkiaPay. Les deux supportent MTN MoMo/Moov au Bénin.
- **Webhook** : vérifier signature ; comparer montant/devise (XOF) ; idempotence par `provider_tx_id` ; transition atomique `pending→paid` + création des billets.
- **Mode manuel** : `wa.me/2290192853450?text=` (⚠️ confirmer le numéro de réception) avec message : « Bonjour, je souhaite payer la commande JEB-27-XXXXX (2 500 F). Nom : … ». L'admin vérifie la réception Mobile Money puis `Marquer payé`.
- **Instructions manuelles** affichées : numéro Mobile Money de réception ⚠️ + nom du compte ⚠️ + référence à écrire en motif.

## 5. Billet
Contenu : logo JEB, « JEB 2027 — 1ʳᵉ édition », nom du titulaire, produit (Pack/Pass), jours (« Ven 5 & Sam 6 fév. »), lieu, **QR**, référence commande + code billet, mention « Présente ce QR à l'accueil ». Formats : écran (HTML) + **PNG** (1080×1500) via `@vercel/og`. Plusieurs billets → un PNG par billet + ZIP (V2).
**QR** : URL `https://<domaine>/t/<code>.<sig>` ; page `/t/[token]` publique affiche « Billet valide pour <prénom> » (sans données sensibles) et rien d'autre.
**Anti-fraude** : signature HMAC ; statut vérifié en base ; 1 validation/jour ; l'image du billet reste valable même hors ligne (le scan vérifie la signature localement puis confirme en ligne).

## 6. Scan à l'entrée (`/admin/scan`)
- Rôle `scanner` ; PWA plein écran ; caméra arrière ; sélecteur de jour (Vendredi/Samedi, auto selon la date).
- Résultats : **VALIDE** (vert, nom, produit, tee-shirt à remettre ? oui/non) · **DÉJÀ UTILISÉ** (orange, heure du premier scan) · **INVALIDE** (rouge). Son + vibration, 1,5 s d'affichage puis reprise.
- Recherche manuelle (nom/téléphone/référence) en repli si QR illisible.
- Compteur : entrées du jour, restant attendu. Hors-ligne : liste signée pré-téléchargée, scans en file, synchro au retour réseau, résolution de conflits (premier scan gagne).
- Export émargement CSV.

## 7. Admin billetterie
Tableau de bord (CA, nb commandes, nb billets, tee-shirts par taille, % stock, courbe ventes/jour) ; Commandes (filtres statut/méthode/date, recherche téléphone/référence, détail, historique, `Marquer payé`, `Annuler`, `Renvoyer le billet`) ; Produits (prix, stock par taille, dates de vente, activer/désactiver) ; Exports CSV (commandes, tee-shirts à produire par taille, émargement) ; Réglages (numéros WhatsApp, clôture des ventes, texte de paiement manuel).

## 8. Notifications
MVP : message `wa.me` pré-rempli que l'**admin** envoie à l'acheteur (« Ton billet : <lien> ») depuis la fiche commande. V1+ : e-mail Resend si l'acheteur en fournit un. **Aucun envoi WhatsApp automatique** (hors périmètre).

## 9. Cas limites
Double clic / double soumission (idempotency key) ; stock épuisé entre panier et commande (message + proposition d'autre taille) ; paiement réussi mais webhook perdu (réconciliation) ; paiement après expiration (réactiver si stock, sinon remboursement manuel) ; téléphone mal saisi (validation + confirmation) ; montant payé ≠ total (flag « à vérifier ») ; fournisseur indisponible (bascule automatique vers manuel).

## 10. Légal
CGV et confidentialité accessibles avant paiement ; case à cocher ; indiquer l'organisateur (BSFE ENSBBA), contacts, politique de remboursement, durée de conservation des données.
