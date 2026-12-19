# Campagne janvier 2027 : site web en 1 semaine + RDV Clarté offert

Cible : contacts Mailjet (~275). Segmentation possible via `segmentation_profil` (`independant` | `tpe_pme`).
Offre : 3 places, site livré en 1 semaine (dès 1 000 CHF HT), 1 RDV Clarté offert. Fin : 31.01.2027.
RDV Clarté offert : jeu 21.01.2027 (RDV supplémentaire) et jeu 04.02.2027, 14 h. Le RDV régulier de janvier est le 07.01 (`src/_data/rdvClarte.js`) ; le 21.01 est à ajouter à la main si tu veux l'afficher.
Encart : `#offre-janvier` en haut de `/fr/site-web-rapide/` et `/en/site-web-rapide/` (généré uniquement avant la clôture, via `src/_data/offerJanvier2027.js`, et retiré côté navigateur dès le 01.02.2027 ; supprimer le bloc ensuite). Il met en avant les 3 forces de l'offre — mise à jour à la voix depuis le téléphone, référencement Google + IA, RDV Clarté offert — avec la citation de Nathalie (« en moins de cinq minutes ») et la rareté (3 places, 31.01.2027).
Lien des mails : `https://cedricv.com/fr/site-web-rapide/?utm_source=mailjet&utm_campaign=janvier-2027#offre-janvier`

| Date | Mail |
|---|---|
| Mar 15.12.2026 | 1. Teasing |
| Mar 12.01.2027 | 2. Offre (RDV Clarté offerts : jeu 21.01 et jeu 04.02, 14 h) |
| Lun 18.01.2027 | 3. Relance (destinataires de l'offre, moins `CAMPAIGN_EXCLUDE`) |

## 1. Teasing
**Objet :** Et si tu dictais les mises à jour de ton site ? · **Aperçu :** 3 places en janvier, livraison en 1 semaine. Réponds « oui » pour être prévenu en premier.

Bonjour [[data:firstname:""]],

Une courte note avant la pause de fin d'année.

Le point faible d'un site, ce n'est pas sa création : c'est son évolution. Chez les personnes que j'accompagne, on **dicte** simplement « ajoute une page Tarifs » ou « crée une offre pour mon nouveau service »… et la modification est prête, **depuis le téléphone**, en quelques minutes.

En janvier, j'ouvre **3 places** pour créer ou refaire un site web, livré en **1 semaine** : un site clair qui dit ce que tu fais, sans abonnement imposé, et **qui t'appartient** (tes contenus restent à toi, sans verrou).

Les 3 personnes retenues recevront aussi **un RDV Clarté offert** pour poser leurs priorités 2027.

Pour voir de quoi il s'agit : [la page de l’offre : un site clair, à toi, en 1 semaine] (lien discret, `utm_campaign=janvier-2027-teasing`).

Si l'idée t'intéresse, réponds simplement « oui » à ce mail : je te préviens en premier le 12 janvier.

Belle fin d'année,
Cédric

## 2. Offre
**Objet :** 3 sites livrés en 1 semaine, ouverture aujourd'hui · **Aperçu :** 3 places, site livré en 1 semaine dès 1 000 CHF HT, avec un RDV Clarté offert.

Bonjour [[data:firstname:""]],

Comme annoncé, les 3 places de janvier sont ouvertes.

**Ce que tu obtiens**
- **Un RDV Clarté offert** (1 h en ligne, en petit groupe) pour clarifier ton offre et tes priorités 2027 avant de produire quoi que ce soit, au choix le jeudi 21 janvier ou le jeudi 4 février, à 14 h
- Un site clair qui dit ce que tu fais, **à toi** (tes contenus restent à toi, aucun verrou), **livré en 1 semaine** (dès 1 000 CHF HT)
- Un site que tu mets à jour **toi-même, à la voix** : tu dictes « ajoute une page Tarifs » depuis ton téléphone, tu vérifies l'aperçu, tu valides. Pas de webmaster, pas d'heures facturées à chaque changement
- Un référencement pensé pour Google **et** pour les IA comme ChatGPT

**Ce qu'en disent ceux qui l'ont vécu**
« Aujourd'hui, je peux imaginer une nouvelle offre et la mettre en ligne **en moins de cinq minutes**, directement depuis mon téléphone. » (Nathalie, kinésithérapeute)
« Mon nouveau site est en ligne depuis seulement quelques jours et **j'ai déjà reçu plusieurs demandes de clients** ! » (Nathalie)
« … le travail réalisé sur mon site internet en très peu de temps, super propre et efficace… » (Fábio, avis Google)
Citations mot pour mot, tirées des témoignages de la page : ne pas les reformuler entre guillemets.

👉 [Voir l'offre et réserver un échange gratuit de 25 min]

Les places sont attribuées dans l'ordre des demandes.

Cédric

## 3. Relance
**Objet :** Offre de janvier : clôture le 31 · **Aperçu :** Dernier rappel : les places sont attribuées dans l'ordre des demandes.

Bonjour [[data:firstname:""]],

Petit rappel : mon offre de janvier (**3 places**, un site livré en 1 semaine, avec le RDV Clarté offert) se termine le 31 janvier.

**Ce que ça change :** tu dictes une modification depuis ton téléphone, elle est en ligne en quelques minutes, sans dépendre de personne.

Si ton site actuel te freine (trop lent, impossible à modifier, absent des recherches IA), c'est le moment de le faire avant que l'année ne s'emballe.

👉 [Réserver un échange gratuit de 25 min]

Une question avant de te décider ? Réponds directement à ce mail.

Cédric

## Programmation (automatique)
Chaque mail a un **objet** et un **aperçu (preheader)** réellement envoyés : l'aperçu est une ligne `display:none` en tête du HTML (constante `PRE_HEADERS` dans `functions/utils/campaigns.js`), complétée d'un remplissage invisible pour que le corps ne remonte pas dans la boîte de réception. Il complète l'objet, sans le répéter (test `preheader` dans `tests/campaigns.test.mjs`).

Aucune clé locale, aucune campagne à créer dans Mailjet : les envois sont faits par le cron quotidien existant
(`cedric-v-newsletter-remind`, 6 h 45 UTC, soit 7 h 45 en Suisse) via `/api/newsletter-remind`.
Code : `functions/utils/campaigns.js`, tests : `tests/campaigns.test.mjs`.

- **Règles :** un envoi par adresse et par campagne (clé KV `cedricv:campaign:<id>`) ; désinscrits jamais écrits ;
  plafond de 150 e-mails/jour (`CAMPAIGN_DAILY_CAP`, le plan gratuit Mailjet limite à 200/jour transactionnels compris),
  donc ~275 contacts = 2 jours (18 et 19 déc. après incident, 12 et 13 janv.) ; rattrapage exceptionnel du teasing jusqu’au 19 décembre inclus, puis 3 jours pour chaque campagne de janvier ; plus aucun envoi après le 31.01.2027.
- **Relance (18.01) :** uniquement les destinataires de l'offre encore abonnés. Pas de segment à créer. Pour retirer
  ceux qui ont déjà réservé ou répondu : ajouter leurs adresses (séparées par des virgules) à la variable Pages
  `CAMPAIGN_EXCLUDE` **avant le lundi 18.01**. Si les 3 places sont prises, mettre `CAMPAIGN_DAILY_CAP=0`
  ou supprimer l'entrée `janvier2027_relance` de `CAMPAIGNS`.
- **Vérifier :** `curl -H "Authorization: Bearer $NEWSLETTER_REMIND_KEY" "https://cedricv.com/api/newsletter-remind?dry=1"`
  renvoie `audienceSize` (abonnés actifs de la liste Mailjet du site, à comparer aux ~275 attendus) et, les jours de campagne, le nombre de destinataires, sans rien envoyer. Utilisable dès le déploiement.
- **Après :** chaque jour d'envoi, un compte rendu part par e-mail à `CONTACT_TO_EMAIL` (✅ envoyés / 🚨 audience vide, échecs ou erreur de configuration). Rien les autres jours. Les logs du Worker sont désactivés (observabilité coupée) : ne pas compter dessus.

## Mise à jour du 19 décembre

Les textes définitifs des messages de janvier sont dans `functions/utils/campaigns.js`. Les formulations historiques ci-dessus servent d’archive.

Avant chaque lot, mettre à jour les variables privées de Cloudflare Pages, puis redéployer pour appliquer les changements. Adresses séparées par des virgules, sans les placer dans Git.

- `CAMPAIGN_PRIORITY` pour les « oui ». Ces contacts passent en tête de l’offre et ne reçoivent pas la relance. Le plafond journalier reste applicable.
- `CAMPAIGN_NO_REMINDER` pour les personnes déjà en discussion qui souhaitent recevoir l’offre.
- `CAMPAIGN_EXCLUDE` pour les réservations, refus et autres personnes à sortir de toute la campagne.
- `CAMPAIGN_CLOSED=true` pour arrêter les lots si les trois places sont prises.

Les réponses et l’agenda ne sont pas importés automatiquement. Aucune priorité ne contourne une exclusion ou une désinscription.
