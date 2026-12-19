# 06 — Spécification « J'y serai » (générateur d'affiches)

## 1. But
Transformer chaque participant en **ambassadeur** : en < 60 s il obtient une affiche personnalisée à son nom/photo, prête à partager (statut WhatsApp, Instagram, Facebook). Traitement **100 % local** : la photo ne quitte jamais l'appareil.

## 2. Parcours (3 étapes + sortie)
1. **Photo** : bouton `Choisir une photo` (galerie) + `Prendre un selfie` (`<input accept="image/*" capture="user">`). Glisser-déposer sur desktop. Formats : JPEG, PNG, WebP, **HEIC** (convertir via `heic2any` chargé à la demande, ou message d'aide si échec). Limite : 15 Mo.
2. **Cadrage** : l'image remplit le cadre du gabarit ; **déplacer au doigt/souris**, **pincer pour zoomer** (ou slider 100–300 %), `Recentrer`, `Miroir`. Option V2 : retirer l'arrière-plan.
3. **Infos & style** : Prénom* (≤ 18 car.), Nom* (≤ 18 car.) — affichés en majuscules/casse libre ; Filière (liste : BM, BP, GBA, GBB, DN, Autre) ; Promotion (L1, L2, L3, M1, M2, Ingénieur 1–3, Autre ⚠️) ; Statut (Étudiant·e, Enseignant·e, Ancien·ne, Invité·e, Partenaire) ; **Gabarit** (Royal, Science, Nuit, Filière) ; **Format** (Carré 1080×1080, Story 1080×1920).
4. **Sortie** : `Télécharger` (PNG) ; `Partager` (Web Share API avec fichier ; repli : téléchargement + bouton `wa.me/?text=`) ; **légende prête à copier** ; incitation douce à `Prendre mon pass`.

## 3. Exigences fonctionnelles
- Aperçu **temps réel** (< 100 ms à chaque frappe/geste), identique au rendu final.
- Champs obligatoires validés ; aperçu avec valeurs d'exemple (« Prénom NOM ») tant que vide.
- Gestion **orientation EXIF** correcte ; redimensionnement à ≤ 2048 px avant traitement.
- Avertissement si photo < 600 px (« Photo un peu petite, le rendu peut être flou »).
- Nom long : réduction automatique de la taille de police (min 60 %), puis retour à la ligne (max 2 lignes).
- Accessibilité : tous les contrôles accessibles clavier, `aria-label`, texte alternatif de l'aperçu (« Aperçu de ton affiche J'y serai »), annonces d'état (« Affiche prête »).
- État sauvegardé (nom, filière, gabarit) en `localStorage` (try/catch) ; **jamais la photo**.
- Compteur anonyme : `POST /api/jys/count { template, format }` après téléchargement (aucune donnée perso).
- Fonctionne **hors-ligne** après premier chargement (service worker).

## 4. Rendu (spécification canvas)
- Taille logique du gabarit : 1080×1080 ou 1080×1920 ; l'aperçu applique un `scale` CSS ; export à pleine taille via canvas hors-écran.
- Ordre de dessin : fond → motifs (vagues/hélice/hexagones) → photo (clip arrondi/cercle/arche, bordure blanche 8 px, ombre douce) → bandeau titre → texte « J'Y SERAI » (script) → nom → filière/promo → date/lieu → logos → hashtag.
- Polices : charger **avant** le dessin (`await document.fonts.load('800 64px "Bricolage Grotesque"')`, idem Caveat et Plus Jakarta Sans) ; si échec, repli système.
- Logos : SVG/PNG pré-chargés (`/public/brand/…`), dessinés via `drawImage`.
- Export : `canvas.toBlob(cb,'image/png')` ; nom de fichier `JEB2027-J-y-serai-<prenom>-<nom>.png` (slug ASCII).
- Qualité : `imageSmoothingQuality = 'high'` ; poids cible < 1,5 Mo.

## 5. Contenu de l'affiche (texte de référence)
```
[logo ENSBBA]  [logo BSFE]
JOURNÉE DES ÉTUDIANTS
BIOTECHNOLOGUES   (bandeau rouge)
« Sciences au service de l'Homme »
        [PHOTO]
J'y serai !        (script rouge)
PRÉNOM NOM         (display bleu)
BM · Promo L2      (pastille couleur filière)
5 & 6 FÉVRIER 2027 · 09h00
ENSBBA · DASSA-ZOUMÈ
#JeSeraiALaJEB      jeb… (url du site)
```
Variantes d'étiquette selon statut : Étudiant « J'y serai ! » · Enseignant « Je serai parmi vous » · Ancien « Je reviens à l'ENSBBA » · Invité « Je suis invité·e » · Partenaire « Je soutiens la JEB ».

## 6. Légende de partage (copiable)
« 🧬 J'y serai ! Rendez-vous à la 1ʳᵉ Journée des Étudiants Biotechnologues de l'ENSBBA, les 5 et 6 février 2027 à Dassa-Zoumè. Sciences au service de l'Homme. Crée ton affiche et prends ton pass 👉 {URL} #JeSeraiALaJEB #JEB2027 »

## 7. Cas limites & tests
Photo paysage/portrait/carrée ; photo avec EXIF rotation 6/8 ; PNG transparent ; HEIC ; fichier > 15 Mo ; fichier non image ; nom à accents/apostrophe/tiret ; nom 30 caractères ; mobile 360 px ; iOS Safari (pas de `toBlob` PNG massif → limiter à 2048 px canvas, tester story) ; Web Share indisponible ; hors-ligne ; `prefers-reduced-motion`.
Tests automatisés : fonction de calcul du recadrage (pure), fit du texte, génération du nom de fichier, snapshot visuel Playwright des 4 gabarits × 2 formats avec données factices.

## 8. Mesures
Événements : `jys_open`, `jys_photo_added`, `jys_download`, `jys_share_click`, `jys_to_ticket_cta`. KPI : taux de complétion (open→download), part du partage.

## 9. Évolutions
Mur public opt-in (« Ils y seront ») avec consentement explicite ; défi par filière (classement du nombre d'affiches) ; cadre pour avatar WhatsApp.
