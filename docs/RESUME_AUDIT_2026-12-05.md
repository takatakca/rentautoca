# Rentauto — reprise et audit de continuité
Date de vérification : 2026-12-05 (heure de Montréal; événements GitHub horodatés UTC)
Agent : Taktak

## État vérifié au départ
- Dépôt : `takatakca/rentautoca`, branche par défaut `main`.
- HEAD vérifié : `86aa49f80557c43317437ad39336ca90ee5ad43c` (fusion de PR #45).
- PR ouvertes : aucune au moment de l'audit. Issues ouvertes : aucune; les anciens dossiers #39/#40/#41 sont fermés, mais leur fermeture ne vaut pas acceptation métier.
- CI main : run 47590285308, succès sur le SHA exact 86aa49f. Le reçu de PR #45 indique 105 tests Vitest réussis dans 16 fichiers, deux suites PostgreSQL réussies, ESLint 0 erreur et 11 avertissements.
- Déploiement public : reçu post-fusion de PR #45 (commentaire 7448800539) indique que `/revision.txt` sur `rentauto.ca` et `www.rentauto.ca` renvoyait le SHA exact 86aa49f avec `Cache-Control: no-store`; accueil HTTP 200; les deux `/healthz` répondaient `ok`; empreintes JS/CSS identiques. Le navigateur Web de cet audit ne pouvait pas ouvrir directement ces URLs, donc la preuve retenue est le reçu horodaté GitHub et non une nouvelle sonde indépendante.
- Fonction publique : la recherche de Montréal affichait 0 véhicule disponible. Les agrégats read-only consignés dans le reçu donnent zéro compte Rentauto, zéro véhicule, zéro trajet et zéro traceur actif. Aucun compte client ni contenu personnel n'a été consulté.
- Correctif #45 : les erreurs de lecture du calendrier ne doivent plus faire apparaître les véhicules comme disponibles; les compteurs sont supprimés et une relance est proposée.

## Architecture et sécurité à préserver
- Hébergement courant : application Coolify existante, `node server.cjs`, port 3000. MochaHost est uniquement un recours manuel explicitement approuvé; ne pas réactiver un déclencheur automatique ni déployer un ancien SHA.
- Identité TAKATAK partagée; opérations de location isolées dans le schéma `rentauto.*`; paiements sous autorité Stripe; documents privés et GPS exact restent dans le périmètre Rentauto.
- L'intégration directe en base vers les projections TAKATAK existe déjà. L'outbox HTTP secondaire demeure désactivée; ne pas créer de double écriture.
- Ne jamais appliquer `supabase/migrations/20260930161000_takatak_integration_outbox.sql` sur le projet partagé : ses hypothèses `public.trips` / `public.user_roles` et son remplacement de déclencheurs d'auth globaux sont incompatibles.
- Le document Drive `RENTAUTO_SHARED_BACKEND_CUTOVER.md` consulté contient des instructions de bascule historiques (variable d'approbation, ordre MochaHost) qui sont supplantées par le déploiement Coolify attesté dans le dépôt. Ne pas activer la variable de cutover sans inventaire, rapprochement, sauvegarde et approbation explicites.

## Acceptation LC1 — non réalisée
Le runbook `docs/LC1_RUNBOOK.md` exige un vrai hôte, un vrai véhicule, un invité distinct et les étapes d'inscription/validation, annonce, réservation, webhook Stripe, prise en charge, suivi GPS limité à la période autorisée, retour, reçu/avis, remboursements et approbation opérationnelle. Les données agrégées observées montrent qu'il n'existe actuellement aucun compte, véhicule ou trajet pour exécuter cette boucle. Aucun faux véhicule, faux compte, paiement, remboursement, SMS, appel ni opération de production n'a été créé pendant cet audit.

Le runbook historique comporte un passage Stripe en mode test puis un paiement réel de 1 $. Pour cette reprise, ne pas exécuter le mode test : les règles de Matt demandent des clés LIVE. Toute transaction LIVE doit toutefois attendre un hôte et un invité consentants et une procédure de paiement/remboursement explicitement approuvée; aucun client réel ne doit être débité pour fabriquer une preuve.

## Prochaines étapes
1. Obtenir la participation explicite d'un hôte et d'un invité, puis vérifier leurs comptes/consentements sans créer de faux profils.
2. Faire publier par l'hôte un véhicule réel après validation documentaire et Stripe Connect; confirmer qu'il apparaît dans la recherche publique.
3. Exécuter le parcours LC1 en LIVE seulement avec autorisation opérationnelle préalable pour le montant et le remboursement; conserver uniquement des références expurgées.
4. Vérifier webhook signé, anti-rejeu, disponibilité/concurrence, rapprochement du paiement, restrictions RLS, GPS actif uniquement durant le trajet, arrêt GPS après retour, photos privées, incident, avis et règlement.
5. Refaire CI et vérification exacte du SHA sur les deux domaines après toute modification; consigner preuves et décision de lancement.

## Limites de cette reprise
Aucun accès aux comptes de l'hôte/invité, au tableau Stripe, aux secrets de production, au fournisseur GPS ou aux commandes d'administration Coolify n'a été utilisé. Aucun secret n'a été lu, copié ou modifié. Aucun courriel ou message externe n'a été envoyé. Aucun achat ou abonnement n'a été effectué.

— Taktak
