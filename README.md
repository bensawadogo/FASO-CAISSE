# Caisse Faso

Caisse et gestion de stock qui marchent **sans Internet**, pour les commerces du Burkina Faso.
Fonctionne comme application web installable (PWA) et comme application Android (Capacitor).
Toutes les données restent sur l'appareil (IndexedDB). Aucun serveur, aucun suivi.

> Nom de travail. Dérivé de FreeKasir (MIT) — voir `NOTICE.md`.

## Lancer en développement

```bash
npm install --ignore-scripts
npm run dev        # http://127.0.0.1:8080
npm test
npm run build
```

## Fonctions
Caisse (remises, notes en attente, crédit client), produits et stock (coût moyen),
fournisseurs, clients et dettes, dépenses, rapports, multi-utilisateurs avec code PIN,
impression Bluetooth ESC/POS, sauvegarde/restauration JSON, partage du ticket (WhatsApp via le partage du téléphone).

## À faire
- Paiement mobile via GeniusPay (relais serveur nécessaire, voir CLAUDE.md du dossier parent).
- Nom définitif, logo, identifiant d'application Android (`bf.caissefaso.app` pour l'instant).
- Vérifier la compilation Android (`npx cap sync android`) et l'impression sur une vraie imprimante.
