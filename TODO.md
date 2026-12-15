# TODO

## Monitoring / Infrastructure

- [ ] **Rétention des erreurs des Functions** : Cloudflare ne supporte **pas** Workers Logs sur les projets Pages (matrice Workers/Pages : Workers Logs ❌ pour Pages), donc les `console.error` des Functions ne sont pas persistés — ils ne sont visibles qu’en temps réel (`wrangler pages deployment tail`). Pour garder une trace durable, soit migrer les Functions vers un Worker (qui supporte Workers Logs), soit faire remonter les erreurs critiques vers un service externe (Sentry, ntfy, e-mail). Voir `tools/docs/cloudflare-observability.md`.
- [ ] **Watchdog externe** (UptimeRobot ou équivalent) sur `https://cedricv.com` et idéalement `/api/newsletter-subscribe` : les smoke tests post-deploy ne couvrent que l’instant du déploiement, aucune alerte ne prévient d’une chute du site entre deux déploiements.
- [ ] **Notification Cloudflare native** pour les échecs du Worker cron (`cedric-v-newsletter-remind`) : créer une notification policy (Alerting) en complément de l’alerte e-mail déjà envoyée par le Worker lui-même.

## Newsletter / Mailjet

### À faire (séquence de bienvenue)

- [ ] **Créer les campagnes automatisées de bienvenue dans Mailjet** (`docs/newsletter-mailjet.md`) :
  - [ ] **J+2 — « Une idée à appliquer aujourd'hui »** : réflexion courte + un lien vers un article pertinent. Aucun autre CTA.
  - [ ] **J+5 — « Quand un regard extérieur fait gagner du temps »** : expliquer la logique de l'accompagnement, avec un seul CTA vers `/accompagnement/individuel/`.
  - Cibler les contacts confirmés (`statut_double_optin=confirme`), exclure les désinscrits.
  - Configurer le Reply-To des campagnes sur `cedric@cedricv.com` (même logique que pour les mails transactionnels).
- [x] Vérifier après déploiement que `MAILJET_REPLY_TO_EMAIL` est active côté Pages et qu'un mail de test arrive avec `Reply-To: cedric@cedricv.com`. ✅ Vérifié.

### Améliorations futures

- [ ] **Renvoi à la demande du lien de confirmation** : endpoint « Je n’ai pas reçu l’e-mail » sur la page de confirmation (rate-limité KV, réutilise `createConfirmationToken` avec un nouveau token 7 j) pour ne pas attendre la relance automatique à ~20 h.
- [ ] **Exploiter la segmentation** (`segmentation_profil` : `independant` | `tpe_pme`) : campagnes ciblées par segment dans Mailjet, et mesurer le taux de clic sur les CTA du welcome mail (propriété remplie = clic).
- [ ] **Préférence « promotions » séparée** : le consentement est aujourd’hui unique (éditorial + offres ponctuelles) ; prévoir un centre de préférences si le volume d’offres augmente ou à la demande RGPD.
- [ ] **Relancer via un lien régénéré plutôt que réutilisé** : la relance réutilise le token initial (valable 7 j) ; si un destinataire confirme après expiration, l’erreur page invite déjà à se réinscrire — évaluer si une régénération est nécessaire.

## SEO — meta robots et Aperçus IA (2026-12-05)

- [x] **Balise meta robots alignée** sur `index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1` (`src/_includes/base.njk`), contrôlée par `seo-guard` v1.1.0 (`robotsRestrictive` bloquant, `robotsMissing`/`robotsImagePreview` en avertissement) et par le smoke test.
- [x] **`Content-Signal` aligné** : `src/robots.txt` déclare désormais `ai-train=no, search=yes, ai-input=yes` (au lieu de `ai-input=no`), cohérent avec l'objectif de visibilité dans les Aperçus IA / le Mode IA et avec `fluance-io`. L'entraînement reste refusé : c'est le seul signal réellement protecteur, et il n'a pas d'effet sur la citation.
- [ ] **Vérifier la propagation dans Search Console** : suivre les impressions « Aperçus IA » après recrawl (la balise et le signal `robots.txt` ne sont que des prérequis, aucun effet n'est garanti).

## SEO — contenu (audit 2026-12-07)

- [ ] **Études de cas** pour l'offre Digital Manager et l'offre site web : preuve et confiance, point faible relevé par l'audit (le site n'a ni cas client chiffré ni témoignage vérifiable pour ces offres). Contenu non disponible pour l'instant ; prévoir un entretien client (contexte, intervention, résultat chiffré, autorisation de publier). À relier ensuite depuis `/digital-manager/` et `/fr/site-web-rapide/`.

## Positionnement et offre (revue 2026-12-15)

- [ ] **Décembre 2027 — revoir le nom « Sprint IA & Automatisation »** (`src/fr/digital-manager.njk`, `src/en/digital-manager.njk`, page tarifs, `llms.txt`) : le mot « IA » aide le SEO aujourd'hui, mais ne différenciera plus quand tout le monde en parlera. Piste : « Sprint Gain de temps ». Vérifier avant dans Search Console les requêtes qui amènent sur la page DM.
- [ ] **Ajouter 1 ou 2 cas clients PME anonymisés** sur la page DM, avec un résultat mesuré (heures gagnées, délai), en remplacement ou en complément de l'« exemple concret » illustratif. Cédric fournit les cas.
- [ ] **Règle de rédaction durable** : vendre le jugement, la responsabilité du résultat, l'intégration, la fiabilité, l'adoption et la relation ; ne pas promettre une tâche que l'IA rendra banale (« site en X jours », « mise à jour à la voix ») sans la présenter comme une preuve plutôt que comme la promesse. Éviter les noms de marques d'IA et les formulations relatives au temps (« depuis deux ans »).
