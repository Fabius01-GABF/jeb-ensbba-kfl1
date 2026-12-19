# 01 — PRD : Site officiel de la JEB 2027

> Statut : v1.0 — 18 déc. 2026 · Propriétaire produit : gabf graphika (pour le BSFE ENSBBA)
> Légende : `⚠️ À CONFIRMER` = donnée non officielle à valider par le BSFE.

## 1. Résumé
Site web événementiel pour la **Journée des Étudiants Biotechnologues (JEB)**, 1ʳᵉ édition, organisée par le **BSFE de l'ENSBBA** (École Nationale Supérieure des Biosciences et Biotechnologies Appliquées, UNSTIM) au Centre universitaire de **Dassa-Zoumè**. Le site sert à : (1) **faire monter l'événement en visibilité** grâce au générateur d'affiches **« J'y serai »** que chaque participant partage ; (2) **vendre pass et tee-shirts** ; (3) **informer** (programme, filières, infos pratiques) ; (4) **attirer des sponsors** ; (5) **couvrir l'événement** (galerie, palmarès) après coup.

## 2. Contexte événement (source : Projet JEB PDF + flyers)
- **Thème :** « Sciences au service de l'Homme ». **Baseline :** « Ensemble pour la science et l'excellence ».
- **Dates :** vendredi **5** et samedi **6 février 2027**, début 09h00. Lieu : **ENSBBA, Centre universitaire de Dassa-Zoumè**.
- **Avant l'événement (pré-JEB) :** compétition de **football inter-promotions** (calendrier/règlement : ⚠️ À CONFIRMER).
- **Vendredi — Journée scientifique :** conférence/panel (Q&R), présentations scientifiques par filière (vulgarisation croisée), concours scientifiques, **cérémonie de distinction** des meilleurs étudiants 2025-2026, collation offerte.
- **Samedi — Cohésion & détente :** pique-nique par filière/promotion, jeux, compétitions inter-filières, **prestations culturelles** (AEROP — Ouémé-Plateau ; AEMAD — Mahi/Dassa ; autres à venir).
- **Filières :** Biotechnologie Médicale (BM), Biotechnologie Pharmaceutique (BP), Génétique, Biotechnologie et Applications (GBA), Génie Biologique et Bioprocédés (GBB), Diététique et Nutrition (DN).
- **Public :** étudiants ENSBBA, enseignants/personnel, anciens, professionnels (santé, pharma, industrie, recherche), artisans, population de Dassa-Zoumè et des Collines. **+700 participants attendus.**
- **Identification :** tee-shirt officiel JEB (100 pièces en 1ʳᵉ commande, 1 500 F l'unité de revient ; « 2 500 F par tête : restauration + t-shirt » côté logistique).
- **Sponsoring :** partenariats financier, technique ou médiatique ; contacts WhatsApp **+229 01 92 85 34 50** et **+229 01 44 76 37 27**.
- **Gouvernance :** BSFE + comité d'organisation ; commissions (scientifique, logistique, communication & médias, finances & sponsoring, restauration, sport, jeux, culture & animation, protocole & accueil, sécurité & premiers secours).

## 3. Objectifs et indicateurs (KPI)
| Objectif | KPI cible (à ajuster) |
|---|---|
| Viralité avant l'événement | ≥ 600 affiches « J'y serai » générées ; ≥ 40 % téléchargées puis partagées (clic « Partager ») |
| Remplissage | ≥ 700 personnes attendues ; objectif ≥ 70 % des pass vendus en ligne |
| Financement | ≥ 100 tee-shirts vendus avant le 28 janv. (1ʳᵉ commande amortie) |
| Sponsors | ≥ 10 prises de contact via le formulaire partenaires |
| Qualité d'expérience | LCP < 2,5 s sur 4G ; taux d'abandon checkout < 40 % ; 0 billet dupliqué accepté |
| Après événement | Galerie et palmarès en ligne sous 7 jours |

## 4. Personas
1. **Aïcha, étudiante ENSBBA (20 ans)** — smartphone Android, data limitée. Veut montrer qu'elle y sera, acheter son pass vite, payer en Mobile Money, savoir quand passe sa filière.
2. **Kossi, étudiant d'une autre école/université** — découvre l'événement via un statut WhatsApp ; veut comprendre « c'est quoi la JEB », prix, accès depuis Cotonou/Abomey.
3. **Dr. Hounkpatin, enseignant/invité** — veut le programme, le lieu, la liste des intervenants.
4. **Mme Sènou, responsable RH d'un laboratoire (sponsor potentiel)** — veut crédibilité, chiffres (+700), offres de partenariat, contact direct.
5. **Membre du BSFE (admin)** — doit valider paiements, suivre ventes, exporter listes, scanner à l'entrée, sans compétence technique.
6. **Parent/ancien** — veut juste infos pratiques et photos après.

## 5. Périmètre
### MVP (à livrer en premier — « Lancement J'y serai », cible ≤ 25 déc.)
Landing + compte à rebours + **J'y serai** + pages Programme/Filières/Infos/Partenaires/FAQ/Contact (contenu statique) + **précommande Pass/Tee-shirt via WhatsApp** (formulaire qui crée une commande « en attente » et ouvre WhatsApp pré-rempli).
### V1 (cible ≤ 15 janv.)
**Billetterie complète** : panier, paiement Mobile Money en ligne, billet PDF/PNG avec **QR signé**, « Retrouver ma commande », **admin** (commandes, validation manuelle, export CSV, stocks tee-shirts/tailles), **scan à l'entrée** (PWA).
### V2 (pendant/après l'événement)
Galerie photo/vidéo, palmarès & distinctions, bilan chiffré public, page remerciements sponsors, programme en direct (« maintenant / ensuite »), vote du public si concours.
### Hors périmètre
Application mobile native, comptes utilisateurs obligatoires, forum/chat, streaming vidéo, vente d'autres produits dérivés (hors tee-shirt) — sauf décision ultérieure.

## 6. Fonctionnalités détaillées
Format : **ID · priorité (M=must, S=should, C=could) · description · critères d'acceptation (CA)**.

### F-01 Accueil (M)
Hero (nom, thème, dates, lieu), CTA « Prendre mon pass » + « Créer mon affiche », **compte à rebours** jusqu'au 05/02/2027 09:00 (Africa/Porto-Novo), bandeau d'identité (ENSBBA, BSFE, UNSTIM), aperçu « À propos », 3 chiffres clés (2 jours, 5 filières, +700 participants), aperçu programme (2 cartes jour), bloc J'y serai (démo animée), bloc pass/tee-shirt, filières, partenaires, FAQ courte, contact, clôture « On y va ? J'y serai. ».
CA : LCP < 2,5 s ; compte à rebours exact et sans décalage d'hydratation ; passe à « C'est aujourd'hui ! » puis « En cours » puis « Merci à tous » selon la date.

### F-02 J'y serai — générateur d'affiches (M) → détail `06_SPEC_JY_SERAI.md`
Le visiteur importe sa photo, la cadre, saisit prénom/nom (+ filière/promotion/rôle optionnels), choisit un gabarit et un format, prévisualise en direct, **télécharge en PNG** et **partage** (WhatsApp, Web Share API) avec légende pré-écrite et lien du site.
CA : 3 étapes max ; rendu < 1 s après changement ; export 1080×1080 (feed) et 1080×1920 (story) ; photo **jamais uploadée** ; fonctionne hors-ligne une fois chargé ; marche sur Android Chrome ≥ 100 et iOS Safari ≥ 15 ; poids PNG < 1,5 Mo.

### F-03 Billetterie (M) → détail `07_SPEC_BILLETTERIE.md`
Catalogue : **Pack JEB** (accès 2 jours + restauration + tee-shirt — base « 2 500 F par tête » du projet ⚠️), **Pass seul** sans tee-shirt (⚠️ prix), **Tee-shirt seul** (⚠️ prix ; tailles S–XXL ⚠️), option **Pass groupe/filière** (⚠️ remises à confirmer). Panier, infos acheteur (nom, téléphone WhatsApp, filière/statut), paiement **Mobile Money** (MTN MoMo, Moov Money) ou **paiement manuel** (WhatsApp) en repli, confirmation, **billet avec QR**.
CA : achat complet en ≤ 4 écrans ; aucun compte requis ; commande idempotente (pas de double débit) ; stock de tailles décrémenté atomiquement ; billet reçu à l'écran + téléchargeable + retrouvable via téléphone + référence.

### F-04 Programme (M)
Deux onglets : **Pré-JEB (Foot)**, **Vendredi 5 fév.**, **Samedi 6 fév.**. Chaque activité : titre, description, lieu, horaire (« Horaire à confirmer » si vide), type (conférence, présentation filière, concours, distinction, pique-nique, jeux, culture). Bouton « Ajouter à mon agenda » (.ics).
CA : données depuis `program_items` ; aucun horaire inventé ; filtre par type.

### F-05 Filières (S)
5 cartes (BM, BP, GBA, GBB, DN) : nom complet, couleur d'accent, description courte, rôle dans la JEB (présentation scientifique du vendredi, pique-nique/compétitions samedi).

### F-06 Pré-JEB — Tournoi de football inter-promotions (S)
Présentation, règlement (⚠️), calendrier, équipes, résultats (V2). Formulaire d'inscription d'équipe (C).

### F-07 Intervenants & jury (C)
Panel, jury (membres cités dans le projet : prénoms/noms partiels → ⚠️ valider avant publication), marraine (flyer : « Vice-Rectrice chargée des Affaires Académiques » ⚠️ nom).

### F-08 Culture & animations (C)
Associations invitées (AEROP, AEMAD, autres), prestations, jeux (Club RFI, Cellule Jeux FEUA).

### F-09 Partenaires & sponsors (M)
Appel aux sponsors (+700 participants, 3 types : financier/technique/média), avantages par palier ⚠️, **formulaire de contact partenaire**, boutons WhatsApp (2 numéros), téléchargement du **dossier de sponsoring PDF** (⚠️ fourni par le BSFE), mur des partenaires confirmés.

### F-10 Infos pratiques (M)
Lieu (ENSBBA, Dassa-Zoumè), carte (lien Google Maps + image statique), accès depuis Cotonou/Abomey/Bohicon/Savè ⚠️, hébergement/restauration à proximité ⚠️, horaires d'ouverture, tenue conseillée, règles (fair-play, sécurité), contacts d'urgence/premiers secours.

### F-11 FAQ (M) · F-12 Contact (M)
FAQ accordéon (≥ 12 questions dans `08_CONTENU_EDITORIAL.md`). Contact : WhatsApp, 2 numéros, formulaire (nom, email/tel, sujet, message) vers table `contact_messages` + notification.

### F-13 Comité & organisation (S)
Commissions et responsables (publier uniquement avec accord des personnes ⚠️).

### F-14 Galerie & palmarès (S, V2)
Albums par journée, lightbox, vidéo, liste des distinctions, remerciements.

### F-15 « Retrouver ma commande / mon billet » (M, V1)
Recherche par téléphone + référence → affiche billet(s) QR.

### F-16 Admin BSFE (M, V1)
Connexion e-mail (Supabase Auth, rôles), tableau de bord (ventes, stocks), liste commandes + **validation manuelle de paiement**, renvoi de billet, export CSV, gestion produits/prix/stocks, édition programme/FAQ/partenaires (CRUD simple), messages reçus, stats J'y serai, **mode scan** (caméra) avec statut valide/déjà utilisé.

### F-17 Pages légales & confidentialité (S)
Mentions légales, politique de confidentialité (photos traitées en local, données de commande), conditions de vente (pas de remboursement sauf annulation ⚠️).

### F-18 Partage & SEO (M)
Open Graph dynamique (image 1200×630), liens WhatsApp prévisualisés, sitemap, JSON-LD `Event`.

## 7. Règles métier
- Un **billet** = une personne = un QR unique, utilisable **une fois par jour d'événement** ou une fois au total ⚠️ (par défaut : 1 entrée/jour, 2 jours).
- **Statuts commande :** `pending` → `paid` | `cancelled` | `expired` (expire après 24 h sans paiement ⚠️). Un billet n'est émis que pour une commande `paid`.
- **Stock tee-shirt** par taille ; réservation à la création de commande, libérée à l'expiration.
- Date limite de commande tee-shirt : ⚠️ (impératif de production avant le 5 fév.). Passé ce délai : « Retrait sur place dans la limite des stocks ».
- Tout prix vient de la table `products` (modifiable en admin).
- Le tarif étudiant ENSBBA vs externe est une option configurable (`price_tiers`) ⚠️.

## 8. Exigences non fonctionnelles
Performance (LCP < 2,5 s sur 4G, JS initial < 150 Ko gzip hors générateur), disponibilité 99,5 % durant J-7→J+2, accessibilité WCAG 2.1 AA, sécurité (OWASP top 10), RGPD-like/Loi béninoise sur les données personnelles, charge : 300 visiteurs simultanés (pic lancement), résilience paiement (webhook idempotent), compatibilité : Android Chrome/Samsung Internet, iOS Safari, Opera Mini en lecture dégradée (contenu lisible sans JS).

## 9. Analyse du site de référence (Gala de Confraternité des STIM)
**À reprendre :** hero avec 2 CTA jumeaux ; compte à rebours ; générateur d'affiche en 3 étapes (photo → cadrage/zoom → nom → export 1080×1080) ; pass simple/binôme/groupe avec « Du clic au ticket » ; ton fédérateur (« Tous STIM, une même soirée ») ; transparence (« aucune heure n'est inventée ») ; sections dress code/comité/sponsors/FAQ ; clôture « On y va ? J'y serai. ».
**À corriger/améliorer :** numérotation de sections incohérente (01, 02, 04, 03…) ; absence de menu et de footer identifiables ; billetterie 100 % manuelle (WhatsApp) sans billet QR ni suivi ; pas de page « retrouver mon billet » ; pas d'e-commerce tee-shirt ; pas de stats ; style visuel peu documenté.
**À adapter :** dress code → remplacé par « Tenue & tee-shirt officiel » ; programme « annoncé progressivement » → on affiche ce qui est connu (le PDF détaille les activités) avec « horaire à confirmer ».

## 10. Hypothèses retenues
1. Public principal francophone, mobile, Mobile Money très répandu → paiement MoMo/Moov prioritaire, WhatsApp en repli.
2. Date finale : 5–6 février 2027.
3. Identité visuelle dérivée des logos ENSBBA (bleu/vert) et des flyers (bleu royal, rouge, blanc) — pas de rouge/orange gabf graphika dominant ; crédit discret « Site par gabf graphika ».
4. Les prix, remises, horaires et noms propres sont paramétrables et affichés « À confirmer » tant que non validés.

## 11. Questions ouvertes
Voir `12_RISQUES_ET_QUESTIONS_OUVERTES.md`.
