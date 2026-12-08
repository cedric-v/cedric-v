# Campagne janvier 2027 : site web en 1 semaine + RDV Clarté offert

Cible : contacts Mailjet (~275). Segmentation possible via `segmentation_profil` (`independant` | `tpe_pme`).
Offre : 3 places, site livré en 1 semaine (dès 1 000 CHF HT), 1 RDV Clarté offert. Fin : 31.01.2027.
RDV Clarté offert : jeu 21.01.2027 (RDV supplémentaire) et jeu 04.02.2027, 14 h. Le RDV régulier de janvier est le 07.01 (`src/_data/rdvClarte.js`) ; le 21.01 est à ajouter à la main si tu veux l'afficher.
Encart : `#offre-janvier` en haut de `/fr/site-web-rapide/` et `/en/site-web-rapide/` (généré uniquement avant la clôture, via `src/_data/offerJanvier2027.js`, et retiré côté navigateur dès le 01.02.2027 ; supprimer le bloc ensuite).
Lien des mails : `https://cedricv.com/fr/site-web-rapide/?utm_source=mailjet&utm_campaign=janvier-2027#offre-janvier`

| Date | Mail |
|---|---|
| Mar 15.12.2026 | 1. Teasing |
| Mar 12.01.2027 | 2. Offre (RDV Clarté offerts : jeu 21.01 et jeu 04.02, 14 h) |
| Lun 18.01.2027 | 3. Relance (ouvreurs/cliqueurs du mail 2) |

## 1. Teasing
**Objet :** Une idée pour ton site en 2027 · **Aperçu :** 3 places en janvier, livraison en 1 semaine

Bonjour [[data:firstname:""]],

Une courte note avant la pause de fin d'année.

En janvier, j'ouvre **3 places** pour créer ou refaire un site web, livré en **1 semaine** : simple, rapide, sans abonnement imposé ni plugins à surveiller.

Les 3 personnes retenues recevront aussi **un RDV Clarté offert** pour poser leurs priorités 2027.

Si l'idée t'intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.

Belle fin d'année,
Cédric

## 2. Offre
**Objet :** 3 sites livrés en 1 semaine, ouverture aujourd'hui · **Aperçu :** + un RDV Clarté offert

Bonjour [[data:firstname:""]],

Comme annoncé, les 3 places de janvier sont ouvertes.

**Ce que tu obtiens**
- Un site professionnel, propre et rapide, **livré en 1 semaine** (dès 1 000 CHF HT)
- Un site que tu modifies toi-même, même depuis ton téléphone
- Un référencement pensé pour Google **et** pour les IA comme ChatGPT
- **Un RDV Clarté offert** (1 h en ligne, en petit groupe) pour clarifier tes priorités 2027, au choix le jeudi 21 janvier ou le jeudi 4 février, à 14 h

**Ce qu'en disent ceux qui l'ont vécu**
« Je peux enfin faire évoluer mon site au rythme de mes idées et de mes projets ! » (Nathalie, kinésithérapeute)
« Un site super propre et efficace, réalisé en très peu de temps. » (Fábio)

👉 [Voir l'offre et réserver un échange gratuit de 25 min]

Les places sont attribuées dans l'ordre des demandes.

Cédric

## 3. Relance
**Objet :** Les places de janvier partent vite · **Aperçu :** Dernier rappel avant clôture

Bonjour [[data:firstname:""]],

Petit rappel : mon offre de janvier (**3 places**, un site livré en 1 semaine, avec le RDV Clarté offert) se termine le 31 janvier.

Si ton site actuel te freine (trop lent, impossible à modifier, absent des recherches IA), c'est le bon moment pour le faire avant que l'année ne s'emballe.

👉 [Réserver un échange gratuit de 25 min]

Une question avant de te décider ? Réponds directement à ce mail.

Cédric

## Programmation
- Mails 1 et 2 : `node --env-file=.env scripts/schedule-campagne-janvier-2027.js --apply` (simulation sans `--apply`). Vérifier ensuite dans Mailjet (Campagnes) l'heure de chaque envoi : 09:00 (compte en GMT+1 Paris).
- Mail 3 : étapes manuelles, **à faire entre le vendredi 15.01 et le dimanche 17.01.2027** (le mail 2 part le 12.01 ; laisser 3 jours pour les ouvertures et clics) :
  1. Mailjet > Contacts > Segments : créer un segment « Janvier 2027 · engagés mail 2 » = a **cliqué ou ouvert** la campagne « Janvier 2027 · 2 Offre » (inclure les clics : les ouvertures sont gonflées par la protection de confidentialité d'Apple Mail). Vérifier le nombre de contacts affiché.
  2. Noter l'ID du segment.
  3. Si les 3 places sont déjà prises, ne pas programmer le mail 3.
  4. Sinon : `MAILJET_SEGMENT_ID_RELANCE=<id> node --env-file=.env scripts/schedule-campagne-janvier-2027.js --relance` (envoi lun 18.01, 09:00). Si 09:00 du lundi est passé, reprogrammer.
