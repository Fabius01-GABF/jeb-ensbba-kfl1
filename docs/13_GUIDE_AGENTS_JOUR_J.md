# 13 — Guide Agents d'accueil & Plan B (Jour J : 5 & 6 février 2027)

Document terrain **1 page** pour les 3 agents d'accueil (`scanner`) et le responsable billetterie (`owner`/`staff`).

---

## 1. Avant l'ouverture des portes (07h30 – 08h30)
1. Charger les 3 smartphones à **100 %** + prévoir **1 batterie externe (powerbank)** par agent.
2. Activer la 4G sur un **hotspot dédié** (carte SIM MTN ou Moov de secours tenue par le coordinateur).
3. Sur chaque téléphone, ouvrir `/admin/login`, se connecter avec son compte `scanner`, puis ouvrir `/admin/scan`.
4. Choisir le bon jour (**Jour 1 · Ven. 5 fév.** ou **Jour 2 · Sam. 6 fév.**) et appuyer sur **« Pré-charger »** : la liste cryptographique des billets payés est enregistrée en local dans le téléphone pour fonctionner même sans réseau.
5. Installer l'écran en **raccourci PWA** (« Ajouter à l'écran d'accueil ») et activer le son + vibration.

---

## 2. Procédure de scan devant le participant
1. Appuyer sur **« Activer la caméra »** et viser le QR code du billet (écran de téléphone ou billet imprimé).
2. Lire le résultat affiché (couleur + icône + texte) :
   - **VERT — VALIDE** : accueillir le participant. Si la fiche affiche **« Tee-shirt remis »**, vérifier la taille (`S`, `M`, `L`, `XL`, `XXL`), remettre le tee-shirt et **cocher la case immédiatement**.
   - **ORANGE — DÉJÀ UTILISÉ** : le billet a déjà servi aujourd'hui (l'heure du 1ᵉʳ passage est affichée). Vérifier s'il s'agit d'une sortie temporaire ou d'un partage frauduleux ; en cas de doute, orienter vers le point litige BSFE.
   - **ROUGE — INVALIDE** : QR altéré, non payé, ou billet valable uniquement un autre jour. Ne pas laisser entrer ; orienter vers la table **« Support / Paiement WhatsApp »** avec la référence `JEB-27-...`.
3. **Écran fissuré ou QR illisible** : utiliser l'encadré **« Recherche manuelle (plan B) »** à droite pour chercher par **Nom**, **Code `JEB-XXXX`** ou **Référence `JEB-27-...`**.

---

## 3. Répétition à J-2 (avec 20 billets de test)
1. Générer un lot de 20 billets de répétition :
   `pnpm.cmd exec tsx scripts/generate-scan-rehearsal.ts`
2. Former les **3 agents d'accueil** pendant 30 minutes :
   - 10 scans rapides valides (dont remise de tee-shirts sur 5 packs) ;
   - 3 doubles scans (vérifier l'écran **ORANGE · DÉJÀ UTILISÉ** et l'heure affichée) ;
   - 2 QR altérés (vérifier l'écran **ROUGE · INVALIDE**) ;
   - 5 scans **en mode Avion activé** -> réactiver la 4G -> vérifier l'envoi automatique de la file de synchronisation et la règle **« premier scan gagne »**.

---

## 4. Plan B en cas de panne totale (réseau coupé ou batterie)
1. **Plan B Réseau (coupure 4G)** : ne pas rafraîchir ni fermer l'onglet `/admin/scan`. Continuer à scanner avec la liste pré-chargée. Dès le retour sur hotspot, cliquer **« Synchroniser »**.
2. **Plan B Papier (imprimé la veille au soir J-1 à 20h00)** :
   - Depuis `/admin`, exporter la **liste d'émargement CSV** et la **liste tee-shirts par taille CSV**.
   - Imprimer 2 exemplaires papier classés par ordre alphabétique + surligneur pour cocher les entrées et tee-shirts remis.
3. **Gel des contenus** : aucun changement de prix, horaire confirmé ou produit à moins de **48 h** sans validation du président BSFE.
