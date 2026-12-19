# 04 — Design System « JEB 2027 »

## 1. Direction artistique
**Concept : « Science vivante, fête étudiante ».** Un site scientifique mais joyeux : fonds clairs lumineux (comme les flyers), bleu royal profond, vert BSFE, rouge en bandeau d'accent (comme « BIOTECHNOLOGUES »), motifs d'**hélice d'ADN**, de **cellules/hexagones** et de **courbes organiques** (les vagues bleues des flyers). Typographies expressives pour les titres (italique gras comme sur le flyer), script manuscrit pour les accroches (comme « Appel aux »). Ton : fédérateur, fier, accessible.
Éviter : look « startup SaaS » générique, dégradés violet/rose, photos stock de poignées de main, surcharge d'ombres.
**Sources d'identité :** logo ENSBBA (médaillon vert/bleu, ADN), logo BSFE (silhouettes bleu/vert/noir), flyers (bleu royal, rouge, blanc, vagues). ⚠️ Récupérer les logos vectoriels (SVG/PNG HD) auprès du BSFE ; en attendant, utiliser les logos extraits du flyer dans `assets-reference/` (basse résolution).

## 2. Couleurs (tokens → `technical/tokens.css`)
| Rôle | Token | Hex | Usage |
|---|---|---|---|
| Primaire | `--jeb-blue-700` | #1B3FB8 | CTA primaire, liens, titres forts |
| Primaire foncé | `--jeb-navy-900` | #0B1B5C | Sections inversées, footer |
| Secondaire | `--jeb-green-700` | #1F7A3A | Succès, filière DN, éléments « vie/science » |
| Accent chaud | `--jeb-red-600` | #D42B2B | Bandeaux, badges « Biotechnologues », urgences |
| Récompense | `--jeb-amber-400` | #F5B83D | Distinctions, étoiles — rare |
| Fond | `--jeb-ice-50` | #F3F6FC | Fond de page |
| Texte | `--jeb-ink-900` | #0E1330 | Corps |
| Texte atténué | `--jeb-ink-600` | #475072 | Légendes (contraste 7:1 sur ice) |
Couleurs par filière : BM rouge #D42B2B · BP violet #7B3FE4 · GBA bleu #1B3FB8 · GBB orange #E07B12 · DN vert #1F7A3A.
**Contrastes AA vérifiés** : blanc sur #1B3FB8 (≈ 8:1), blanc sur #D42B2B (≈ 5,0:1, OK AA), blanc sur #1F7A3A (≈ 5,4:1), blanc sur #7B3FE4 (≈ 5,7:1), **blanc sur #E07B12 (≈ 3,0:1 : insuffisant pour du texte — utiliser du texte #0E1330 sur l'orange GBB, ou l'orange en aplat/bordure seulement)**, #0E1330 sur #F3F6FC (≈ 16:1). Ne pas mettre de texte blanc sur l'ambre.

## 3. Typographie
- **Display** : *Bricolage Grotesque* 700/800 (titres, chiffres du compte à rebours) — peut s'utiliser en italique simulé `font-style: italic` + `transform: skewX(-6deg)` pour l'effet « flyer » sur le H1 uniquement.
- **Corps** : *Plus Jakarta Sans* 400/500/700.
- **Script** : *Caveat* 600 — uniquement accroches courtes (≤ 6 mots) en couleur primaire ou rouge.
Chargement : self-host (`next/font`), subset latin + latin-ext (accents), 3 graisses max.
Échelle : `--text-xs`→`--text-hero` (fluides). H1 hero : `--text-hero`, interlignage 1.02, tracking -0.02em. Corps 16–18 px, interligne 1.6. Longueur de ligne ≤ 70 caractères.

## 4. Espacement, grille, rayons
Base 4 px (`--space-*`). Conteneur 1180 px, gouttières 16 px mobile / 24 px desktop. Grille 4 col (mobile) / 8 (tablette) / 12 (desktop). Sections : padding vertical 64 px mobile / 96 px desktop. Rayons généreux (cartes 24 px, boutons pilule, champs 14 px) — rappel des angles arrondis des flyers. Zone tactile ≥ 44 px.

## 5. Composants (spécifications)
| Composant | Variantes / états | Règles |
|---|---|---|
| **Button** | primary (bleu plein), secondary (contour bleu), accent (rouge), ghost, whatsapp (vert WhatsApp #25D366 texte sombre #063) ; tailles md/lg ; loading, disabled | Hauteur 48 px (lg 56), pilule, icône optionnelle, focus ring jaune |
| **Badge/Tag** | rouge « BIOTECHNOLOGUES », vert « Inclus », ambre « Distinction », gris « À confirmer » | Majuscules espacées, 12 px, gras |
| **Card** | base, produit, filière (bande de couleur), programme, partenaire | Fond blanc, bordure `--border`, ombre `sm`, hover `md` + translateY(-2px) |
| **Countdown** | 4 blocs J/H/M/S, chiffres display, aria-live="off" (mise à jour annoncée 1×/min) | Évite le saut d'hydratation (rendu côté client après mount, placeholder stable) |
| **Section header** | numéro « 01 » en script + titre + sous-titre | Numérotation **automatique** et continue |
| **Tabs** (programme) | 3 onglets, pastille de couleur par jour | Radix Tabs, clavier OK |
| **Timeline** | puces colorées par type d'activité, ligne verticale | « Horaire à confirmer » en badge gris |
| **Accordion** (FAQ) | + / − animé | Radix |
| **Form fields** | input, select, textarea, radio-cards, stepper quantité, upload photo | Label visible, aide, erreur sous le champ en rouge + icône, masque téléphone +229 |
| **Product card** | image, nom, prix, inclus ✔, sélecteur taille, quantité, bouton | Prix « 2 500 F CFA », badge stock « Plus que 12 » (< 15) |
| **Ticket** | format billet avec découpe latérale, QR 200 px, réf. mono | Fond blanc, bandeau bleu, filigrane ADN |
| **Poster canvas** | 4 gabarits (voir §8) | Rendu canvas, mêmes tokens |
| **Toast/Banner** | info, succès, erreur, hors-ligne | `role="status"` / `alert` |
| **Header / Footer / BottomBar** | voir Site Flow | Header translucide + flou, ombre au scroll |
| **Admin table** | tri, filtre, badges de statut | densité compacte |

## 6. Iconographie & illustrations
Icônes **Lucide** (trait 1.75 px, arrondi). Motifs SVG maison : hélice ADN (bords de section, filigrane de billet), hexagones, vagues (séparateurs de section, reprennent la forme des flyers). Pictos de type d'activité : micro (conférence), éprouvette (présentation), trophée (concours), médaille (distinction), couvert (repas), manette (jeux), masque/tambour (culture), ballon (sport).
Photos : étudiants en blouse/laboratoire, ambiance campus ; si absentes, illustrations vectorielles — jamais d'images floues.

## 7. Motion
Entrées de section : fade+rise 16 px, 240 ms, `--ease-out`, déclenchées au scroll (une fois). Compte à rebours : flip léger des chiffres. Boutons : scale .98 au press. Générateur : transitions instantanées (< 100 ms). **Tout désactivé si `prefers-reduced-motion`.** Pas d'animation > 600 ms, pas de parallaxe lourde.

## 8. Gabarits d'affiches « J'y serai »
Formats : **Carré 1080×1080**, **Story 1080×1920**. En-tête commun : logos ENSBBA + BSFE (blanc ou couleur selon fond), « JOURNÉE DES ÉTUDIANTS BIOTECHNOLOGUES », « 1ʳᵉ ÉDITION · 5 & 6 FÉVRIER 2027 · ENSBBA DASSA-ZOUMÈ », signature « #JeSeraiALaJEB ».
1. **Royal (défaut)** : fond ice + vagues bleues (comme le flyer), photo dans un cadre arrondi 36 px à gauche, texte « J'Y SERAI » en script rouge + nom en display bleu.
2. **Science** : fond vert profond + hélice ADN lumineuse, photo en cercle, texte blanc.
3. **Nuit** : fond navy + hexagones lumineux, photo en arche, accents ambre/blanc.
4. **Filière** : couleur d'accent de la filière sélectionnée en grand aplat + code filière (BM, BP…) géant en filigrane.
Zones de sécurité : marge 64 px ; en story, ne rien placer dans les 250 px haut/bas (UI Instagram/WhatsApp).
Contenu variable : « Je suis [Prénom Nom] — [Filière · Promo] — **J'y serai !** ». Les rôles Enseignant/Ancien/Invité/Partenaire changent l'étiquette (« Je serai parmi vous »).

## 9. Accessibilité
Contraste AA ; focus visible 3 px ; navigation clavier complète ; `alt` descriptifs ; formulaires avec labels et `aria-describedby` ; erreurs annoncées ; cibles ≥ 44 px ; `lang="fr"` ; textes redimensionnables jusqu'à 200 % ; pas d'info par la seule couleur (statuts scan = couleur + texte + icône + vibration/son optionnels).

## 10. Voix & ton
Tutoiement. Phrases courtes, énergie positive, fierté scientifique, inclusivité (toutes filières, tous visiteurs). Pas d'argot excessif ; quelques expressions locales possibles (« On y va ? »). Voir `08_CONTENU_EDITORIAL.md`.

## 11. Livrables design attendus de l'IA
`app/globals.css` important `tokens.css` ; composants `ui/*` documentés dans une page `/_styleguide` (non indexée) montrant couleurs, typo, boutons, cartes, formulaires, billet, gabarits d'affiches avec données factices.
