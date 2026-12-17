# Paiements des prestations sur cedricv.com

Le formulaire commun FR/EN couvre le Diagnostic Clarté et les trois accompagnements. Les prix ci-dessous sont en CHF. Le TTC affiché est une estimation pour une prestation imposable au taux normal suisse. La TVA de chaque mensualité est arrondie au centime.

| Offre | HT en une fois | TTC à 8,1 % | Mensualités HT | Total HT en trois fois |
| --- | ---: | ---: | ---: | ---: |
| Diagnostic Clarté | 750 | 810.75 | — | — |
| Focus SOS | 300 | 324.30 | 3 × 100 | 300 |
| Croissance | 875 | 945.88 | 3 × 299 | 897 |
| Immersion | 2 500 | 2 702.50 | 3 × 850 | 2 550 |

## Mise en service

1. Vérifier dans Stripe Tax le siège de la Sàrl, l'immatriculation suisse active et la catégorie fiscale de chaque produit, y compris les variantes mensuelles. Vérifier avec la fiduciaire le traitement des accompagnements et des prestations à l'étranger. Le code active Stripe Tax pour ces quatre offres, sans utiliser l'ancien secret `STRIPE_TAX_ENABLED`. Le montant HT est transmis avec `tax_behavior=exclusive`. Une immatriculation manquante peut produire un montant de taxe nul.
2. Vérifier la destination du webhook Stripe signé, notamment les événements `checkout.session.completed` et `invoice.paid`. Vérifier les secrets Stripe et Mailjet, l'adresse de réception `ADMIN_EMAIL` (par défaut support@fluance.io) et les droits du déclencheur Firestore. Les collections `cedricOrders` et `cedricInvoiceLocks` restent privées.
3. Dans Odoo Comptabilité, vérifier l'identité et le numéro TVA de la Sàrl, le journal CHF, la QR-facture suisse, le journal EUR et les coordonnées de réception Revolut Business. Vérifier la disponibilité SEPA avant de la promettre. Le site ne publie aucun IBAN.
4. Tester sur un environnement isolé avec Stripe en mode test et des destinataires Mailjet de test. Les URL de retour Stripe pointent vers cedricv.com. Les adapter pour un essai complet en préproduction. Contrôler le Diagnostic à 810.75 CHF, une adresse étrangère, le statut professionnel et le numéro de TVA dans Checkout, les trois factures mensuelles et l'arrêt avant une quatrième. Rejouer un événement pour vérifier le décompte.
5. Publier les fonctions depuis le dépôt fluance-io et le site cedric-v dans la même fenêtre de livraison. Les anciens formulaires par carte restent compatibles pendant la transition. Stripe collecte l’adresse réelle. Déployer le déclencheur de notification avant d'accepter les premières commandes.

```sh
# Dans fluance-io, après vérification du projet Firebase cible
firebase deploy --only functions:notifyCedricOrder,functions:requestCedricInvoice,functions:webhookStripe,functions:createStripeCheckoutSession
# Dans cedric-v, avant publication statique
npm run build
```

## Traitement des commandes

- **Carte en CHF** — Stripe recueille l'adresse et le numéro de TVA éventuel puis affiche le montant définitif. Le webhook signé enregistre le paiement initial dans `cedricOrders` avec le statut `paid`. Pour un paiement fractionné, ce statut ne vaut que pour la première échéance. Le compteur `subscriptionPayments` suit les factures et programme l'arrêt après la troisième facture payée. Vérifier le rapprochement dans Odoo sans doubler une facture Stripe.
- **Virement en une fois** — La demande est enregistrée avec le statut `invoice_requested`. Une répétition identique dans les 30 minutes renvoie la même référence. Une demande modifiée pour la même offre et la même adresse e-mail est signalée comme doublon. Les notifications Mailjet sont déclenchées à la création du document. Contrôler les champs `adminSentAt` et `clientSentAt` en cas d'incident.
- **Facturation manuelle** — Valider la TVA et les coordonnées. Envoyer la facture Odoo sous un jour ouvré avec sa référence et une échéance de dix jours. En EUR, convertir le prix lors de la facturation et utiliser le compte EUR. Confirmer la réservation après encaissement. Odoo ne met pas à jour Firestore automatiquement.
- **Planification** — Contacter le client pour convenir des séances. Pour le Diagnostic, prévoir cinq heures et la déduction de 750 CHF HT sur la première mission selon l'offre.

## Maintenance

Le formulaire et son style se trouvent dans `src/assets/js/cedric-order.js` et `src/assets/css/cedric-order.css`. Le catalogue serveur dans `fluance-io/functions/services/stripePrices.js` fait foi. En cas de modification des prix, mettre aussi à jour les pages FR/EN, le formulaire et les assertions de `functions/test/cedricOrders.test.js`.
