/* Sauvegarde cohérente de la base (API backup de better-sqlite3 : copie
 * pendant que le serveur tourne, sans le arrêter). */
const path = require("path");
const Database = require(path.join(__dirname, "app", "node_modules", "better-sqlite3"));
const [source, cible] = process.argv.slice(2);
const db = new Database(source, { readonly: true });
db.backup(cible)
  .then(() => { db.close(); console.log("sauvegarde :", cible); })
  .catch((erreur) => { console.error("échec de sauvegarde :", erreur.message); process.exit(1); });
