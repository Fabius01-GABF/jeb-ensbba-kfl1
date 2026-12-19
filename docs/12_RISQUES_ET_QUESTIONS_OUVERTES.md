# 12 — Risques, hypothèses et questions ouvertes

## A. Questions à poser au BSFE (par ordre de blocage)
| # | Question | Impact | Hypothèse par défaut |
|---|---|---|---|
| 1 | **Dates finales** : 5–6 fév. 2027 confirmées (2 flyers annonçaient 29–30 janv.) ? | Tout | 5–6 fév. 2027 |
| 2 | **Prix** : Pack (2 500 F ?), pass seul, tee-shirt seul, tarifs groupe/externe ? | Billetterie | Pack 2 500 F ; autres = placeholders |
| 3 | Le **pass inclut-il la restauration** (collation ven. + pique-nique sam.) ? | Textes/prix | Oui |
| 4 | **Moyen d'encaissement** : compte marchand FedaPay/KkiaPay au nom de qui ? numéros Mobile Money de réception pour le mode manuel ? | Paiement | Mode manuel d'abord |
| 5 | **Design du tee-shirt** et **date limite** de commande ; tailles et quantités par taille | Stock | S–XXL, 100 pièces |
| 6 | **Logos vectoriels** ENSBBA, BSFE, UNSTIM + charte (couleurs officielles) | Design | Extraction du flyer |
| 7 | **Horaires** détaillés, thème du panel, intervenants, jury, marraine | Programme | « Annoncé prochainement » |
| 8 | **Football** : règlement, calendrier, inscriptions, dates | Page pré-JEB | Page descriptive |
| 9 | **Photos** officielles (campus, étudiants) et droit à l'image | Visuels | Illustrations SVG |
| 10 | **Nom de domaine** souhaité ; réseaux sociaux (Facebook, Instagram, TikTok, WhatsApp channel) | Marque | `*.vercel.app` provisoire |
| 11 | **Dossier de sponsoring** PDF, paliers et contreparties | Partenaires | Formulaire + WhatsApp |
| 12 | **Accès** et hébergement à Dassa-Zoumè, adresse/GPS exacts | Infos pratiques | À compléter |
| 13 | Qui **valide** les paiements manuels et **opère** l'admin le jour J ? | Exploitation | 2 membres BSFE |
| 14 | Noms publiables du comité / jury (consentement) | Comité | Commissions sans noms |
| 15 | Politique de remboursement | CGV | Pas de remboursement |
| 16 | Faut-il un mur public « Ils y seront » (opt-in) ? | J'y serai V2 | Non |

## B. Risques
| Risque | Proba | Impact | Mitigation |
|---|---|---|---|
| Intégration paiement tardive / compte marchand non ouvert | Élevée | Élevé | Mode manuel dès P2 ; abstraction `PaymentProvider` ; démarrer l'ouverture de compte **maintenant** |
| Données non officielles affichées | Moyenne | Moyen | Libellés « À confirmer », contenu en base, gel 48 h avant |
| Réseau mobile faible le jour J | Élevée | Élevé | PWA scan hors-ligne, liste papier, hotspot |
| Fraude billets (copies de QR) | Moyenne | Moyen | HMAC + 1 entrée/jour + vérification en ligne |
| Pic de trafic au lancement | Moyenne | Moyen | ISR/CDN, génération J'y serai côté client |
| Photos/droit à l'image | Faible | Moyen | Traitement local, aucune collecte |
| Délai tee-shirts (production) | Moyenne | Moyen | Date limite de commande tôt, export par taille |
| Charge de travail jusqu'au 5 fév. | Élevée | Élevé | Phasage : J'y serai d'abord ; MVP manuel ; V1 ensuite |
| Données personnelles | Faible | Moyen | Minimisation, page confidentialité, suppression sur demande |

## C. Décisions déjà prises
Next.js + Supabase + Vercel ; téléphone/WhatsApp comme identifiant ; J'y serai 100 % client ; QR signés ; palette bleu/vert/rouge issue des logos ENSBBA/BSFE (et non la palette de gabf graphika) ; crédit « Site conçu par gabf graphika » discret en footer.

**Décisions confirmées par le porteur de projet (19 déc. 2026) :**
1. **Dates officielles :** 5–6 février 2027.
2. **Tarifs :** hypothèses provisoires validées (Pack 2 500 F CFA, Pass 1 000 F CFA, Tee-shirt 2 000 F CFA), affichées comme « À confirmer ».
3. **Paiement :** pas de paiement en ligne direct depuis le site web — toute commande/paiement renvoie un message pré-rempli vers les numéros WhatsApp officiels des affiches (`+229 01 92 85 34 50` / `+229 01 44 76 37 27`).
4. **Tee-shirts :** ne pas afficher publiquement de mention de quantité (« 100 pièces en première commande »).
5. **Logos manquants (ENSBBA / BSFE / UNSTIM) :** utiliser des placeholders propres sur le site en attendant les fichiers définitifs.
6. **Données non arrêtées :** afficher « À confirmer » ou « Annoncé prochainement ».

## D. Écarts relevés entre les sources
- Flyers : 29–30 janv. vs 5–6 fév. → retenir la version la plus récente.
- Projet PDF : « Date : À définir », « Année académique 2026- » (incomplète) ; distinctions pour l'année 2025-2026 dans un passage et 2026-2027 dans un autre → **demander laquelle** (par défaut 2025-2026, l'année écoulée).
- Flyer sponsors : « 1ère édition de la JEB », « +700 participants », contacts WhatsApp ×2 ; contact du graphiste (moïse graphstudio) **non repris** sur le site.
