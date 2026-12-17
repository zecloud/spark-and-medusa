# La Bonne Pioche

Site de livraison à vélo de bières artisanales et tartinables, construit avec React et Vite.

## Développement et déploiement

- `npm ci` installe les dépendances ; `npm run dev` démarre le site en local.
- `npm run build` produit le site statique dans `dist/`.
- Sans configuration Medusa, la Boutique affiche un catalogue vide et ne contacte aucun backend. Pour activer la Boutique, renseignez `VITE_MEDUSA_BACKEND_URL` et `VITE_MEDUSA_PUBLISHABLE_KEY` avant le build (voir [`.env.example`](.env.example)). Avec Medusa, un catalogue vide et une erreur de chargement sont affichés séparément.

Les données de l’agenda et les témoignages sont locaux au navigateur, sans synchronisation. Le formulaire de contact prépare un message dans la messagerie du visiteur, sans envoi par le site.
