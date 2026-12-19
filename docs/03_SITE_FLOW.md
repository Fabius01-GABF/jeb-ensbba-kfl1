# 03 — Site Flow : arborescence, navigation, parcours, wireframes

## 1. Arborescence
```mermaid
flowchart TD
  H[/ Accueil/] --> JYS[/j-y-serai/]
  H --> BIL[/billetterie/]
  H --> PRO[/programme/]
  H --> FIL[/filieres/]
  H --> PRE[/pre-jeb-football/]
  H --> INT[/intervenants/]
  H --> CUL[/culture/]
  H --> PAR[/partenaires/]
  H --> INF[/infos-pratiques/]
  H --> COM[/comite/]
  H --> FAQ[/faq/]
  H --> CON[/contact/]
  H --> GAL[/galerie/]
  BIL --> PAN[/billetterie/panier/]
  PAN --> PAY[/billetterie/paiement/ref/]
  PAY --> CMD[/commande/ref/ — billets QR]
  BIL --> MB[/mes-billets/]
  H --> LEG[/legal/mentions · confidentialite · cgv/]
  ADM[/admin/] --> A1[Tableau de bord] & A2[Commandes] & A3[Produits & stocks] & A4[Contenus] & A5[Messages & leads] & A6[Scan]
```

## 2. Navigation
**Header (sticky, 64 px)** : logo JEB à gauche ; liens desktop : *Programme · Filières · Infos pratiques · Partenaires · FAQ* ; **2 boutons** à droite : `J'y serai` (secondaire, contour) et `Billetterie` (primaire plein). Mobile : logo + bouton `Billetterie` + burger → panneau plein écran (tous les liens + J'y serai + WhatsApp). **Barre d'action fixe en bas (mobile)** sur Accueil/Programme : `[ Créer mon affiche ] [ Prendre mon pass ]`.
**Footer** (sur toutes les pages) : logos ENSBBA / BSFE / UNSTIM ; liens (Programme, Billetterie, J'y serai, Partenaires, FAQ, Contact, Comité, Galerie) ; WhatsApp ×2 ; réseaux sociaux ⚠️ ; mentions légales / confidentialité / CGV ; « Site conçu par gabf graphika » (discret) ; © 2027 BSFE ENSBBA.
**Fil d'Ariane** sur pages profondes. **Lien d'évitement** « Aller au contenu ».

## 3. Ordre des sections de l'accueil (numérotation cohérente 01→08)
0. Bandeau annonce (dates · lieu · « Pass dès X F ») — fermable
1. **Hero** : eyebrow « 1ʳᵉ édition », H1 « Journée des Étudiants Biotechnologues », thème en script, dates + lieu, **compte à rebours**, CTA `Prendre mon pass` / `Créer mon affiche`, visuel (collage étudiants/ADN, ou illustration si pas de photo).
2. Bandeau identité : logos ENSBBA · BSFE · UNSTIM + « Ensemble pour la science et l'excellence ».
3. **01 À propos** : pourquoi la JEB, 3 chiffres (2 jours · 5 filières · +700 participants).
4. **02 Programme** : cartes Pré-JEB / Vendredi / Samedi → `Voir le programme complet`.
5. **03 J'y serai** : démo animée du générateur + CTA.
6. **04 Billetterie** : cartes Pack / Pass / Tee-shirt + « Du clic au billet » (3 étapes).
7. **05 Filières** : 5 pastilles colorées.
8. **06 Partenaires** : appel aux sponsors + mur des partenaires.
9. **07 Infos pratiques & FAQ** : lieu, accès, 4 questions clés → `Toute la FAQ`.
10. **08 Contact** : WhatsApp ×2 + formulaire court.
11. **Clôture** : « On y va ? J'y serai. » + 2 CTA.

## 4. Parcours utilisateurs
### P1 — « Je veux montrer que j'y serai » (priorité 1)
```mermaid
flowchart LR
 A[Lien WhatsApp / Accueil] --> B[/j-y-serai/]
 B --> C[1. Importer ma photo]
 C --> D[2. Cadrer / zoom]
 D --> E[3. Nom, filière, gabarit, format]
 E --> F[Aperçu live]
 F --> G{Télécharger}
 G --> H[PNG + écran Partager WhatsApp/Status/Instagram]
 H --> I[CTA : Prendre mon pass]
```
États : sans photo (placeholder avatar + silhouette), photo trop petite (avertissement), erreur format (HEIC → conversion ou message), chargement polices, succès.
### P2 — « J'achète mon pass + tee-shirt »
```mermaid
flowchart LR
 A[/billetterie/] --> B[Choisir produit + taille + quantité]
 B --> C[/panier/ : récap, nom, téléphone WhatsApp, filière]
 C --> D[Choix paiement : MTN MoMo · Moov Money · Manuel WhatsApp]
 D -->|MoMo| E[Validation sur le téléphone]
 D -->|Manuel| F[wa.me pré-rempli + référence]
 E --> G[/commande/ref/ : statut]
 F --> G
 G -->|paid| H[Billet(s) QR : télécharger · partager · ajouter au wallet photo]
 G -->|pending| I[Rappel : payer avant expiration]
```
### P3 — « Retrouver mon billet »
`/mes-billets` → téléphone + référence → billets. Erreur générique (ne révèle pas l'existence d'une commande).
### P4 — « Je veux sponsoriser »
`/partenaires` → choisir type (financier/technique/média) → formulaire → confirmation + bouton WhatsApp + dossier PDF.
### P5 — Admin & scan
Connexion → tableau de bord → Commandes (filtrer `pending`) → ouvrir → `Marquer payé` → billets émis → (jour J) `/admin/scan` → caméra → écran plein vert **VALIDE** / orange **DÉJÀ UTILISÉ** / rouge **INVALIDE** + nom du titulaire + produit.

## 5. Wireframes textuels (mobile 360 px d'abord)

### 5.1 Accueil — Hero
```
┌──────────────────────────────┐
│ [logo JEB]       [Billetterie]│ ☰
├──────────────────────────────┤
│ 1ʳᵉ ÉDITION · 5–6 FÉV. 2027  │
│ Journée des Étudiants        │
│ BIOTECHNOLOGUES              │ (bandeau rouge)
│ ~Sciences au service~        │ (script)
│ ~de l'Homme~                 │
│ 📍 ENSBBA · Dassa-Zoumè      │
│ ┌──┬──┬──┬──┐                │
│ │JJ│HH│MM│SS│ compte à rebours│
│ └──┴──┴──┴──┘                │
│ [ Prendre mon pass ]         │
│ [ Créer mon affiche ]        │
│ (visuel ADN + collage)       │
└──────────────────────────────┘
```
### 5.2 J'y serai
```
Titre : « Montre que tu y seras » · sous-titre
┌ Aperçu carré (sticky en haut sur mobile) ┐
│  [affiche en direct]                    │
└─────────────────────────────────────────┘
Étape 1  [ Importer / Prendre une photo ]
Étape 2  Zoom ───●─── · Déplacer · Recentrer · Miroir
Étape 3  Prénom [____] Nom [____]  Filière [▼] Promo [▼] Statut [Étudiant|Enseignant|Ancien|Invité|Partenaire]
         Gabarit ( ◉ Bleu ) ( ○ Vert ) ( ○ Nuit ) ( ○ Filière )   Format ( Carré | Story )
[ Télécharger l'affiche ]  [ Partager sur WhatsApp ]
Sous l'aperçu : légende prête à copier [Copier] + « Plus de 123 affiches créées »
Bloc final : CTA `Prendre mon pass`
```
### 5.3 Billetterie (catalogue)
```
Titre + date limite + stock « Tailles restantes »
[Carte Pack JEB  — prix — ✔ accès 2 j ✔ repas ✔ tee-shirt — [Taille ▼][Qté −1+][Ajouter]]
[Carte Pass seul ...]   [Carte Tee-shirt seul ...]
Bandeau « Du clic au billet » : 1 Choisir → 2 Payer (MoMo) → 3 Recevoir ton QR
Groupes/filières : [ Commander pour un groupe ] → WhatsApp
Panier flottant (compteur + total) en bas
```
### 5.4 Panier / paiement
Récap lignes (modifiable) → champs : Nom complet*, Téléphone WhatsApp* (+229 prérempli), Filière/Statut, Nom des titulaires (un champ par billet, par défaut = acheteur) → Mode de paiement (cartes radio avec logos) → CGV cochée → `Payer 2 500 F CFA` (loading, anti double-clic). 
### 5.5 Confirmation / billet
Statut en haut (badge). Billet = carte au format ticket : logo, nom titulaire, produit, jours (V / S), **QR** large, référence, lieu/date ; boutons `Télécharger (PNG)` `Partager` `Ajouter au calendrier`. Si plusieurs billets : liste/swipe.
### 5.6 Programme
Onglets `Pré-JEB | Vendredi 5 | Samedi 6` · filtre par type · timeline verticale (puces colorées par type) · mention « Horaires affinés progressivement » · `Ajouter à mon agenda`.
### 5.7 Filières / Partenaires / Infos / FAQ / Contact
Filières : grille de cartes colorées (code en grand). Partenaires : héro chiffré (+700), 3 formules, formulaire, WhatsApp, PDF, mur. Infos : carte, accès, hébergement, règles. FAQ : recherche + accordéons par catégorie. Contact : WhatsApp en premier, formulaire en second.
### 5.8 Admin
Sidebar (Tableau de bord, Commandes, Produits & stocks, Programme, Contenus, Partenaires, Messages, Stats J'y serai, Scan, Réglages). Tableau commandes : référence, acheteur, total, statut, méthode, date, actions. Scan : plein écran caméra + gros indicateur couleur + compteur du jour.

## 6. États transverses
Chargement (skeleton), vide (« Rien ici pour l'instant »), erreur réseau (bouton Réessayer, conservation du formulaire), hors-ligne (bandeau + fonctions locales dispo : J'y serai, billets déjà ouverts), événement passé (hero « Merci », CTA galerie), événement en cours (badge « EN DIRECT », programme « maintenant/ensuite »), billetterie fermée (CTA désactivés + message + WhatsApp).
