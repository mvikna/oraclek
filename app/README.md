# ORACLEK — application Next.js

Voir le [README principal](../README.md) pour la présentation complète, le
déploiement et les variables d'environnement.

```bash
npm install
npm run dev      # http://localhost:3000 (première visite : /setup)
npm run build    # build de production standalone
npm run lint
```

Les données d'exécution (base SQLite, images, rapports) sont écrites dans
`DATA_DIR` (par défaut `./data` depuis `app/`).
