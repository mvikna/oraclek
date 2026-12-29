/* ORACLEK — pilotage du serveur local : démarrage en arrière-plan, arrêt et
 * état. Logique commune aux lanceurs Windows et Linux (start/stop/status
 * .bat et .sh) : le serveur écrit son PID et ses journaux dans DATA_DIR. */
const fs = require("fs");
const os = require("os");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const RACINE = __dirname;
const APP = path.join(RACINE, "app");
const WINDOWS = process.platform === "win32";

function environnement() {
  const env = { ...process.env };
  env.NODE_ENV = "production";
  env.PORT = env.PORT || "3000";
  env.ORACLEK_HOST = env.ORACLEK_HOST || "127.0.0.1";
  env.HOSTNAME = env.ORACLEK_HOST;
  env.ORACLEK_COOKIE_SECURE =
    env.ORACLEK_COOKIE_SECURE || (WINDOWS ? "false" : "true");
  env.DATA_DIR =
    env.DATA_DIR ||
    (WINDOWS
      ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "ORACLEK", "data")
      : "/var/lib/oraclek");
  delete env.ORACLEK_PUBLIC_DEMO;
  return env;
}

function chemins(env) {
  return {
    pid: path.join(env.DATA_DIR, "oraclek.pid"),
    journal: path.join(env.DATA_DIR, "oraclek.log"),
    erreurs: path.join(env.DATA_DIR, "oraclek.err.log"),
  };
}

function preparerDossiers(env) {
  for (const sous of ["oraclek", "reports", "uploads"]) {
    fs.mkdirSync(path.join(env.DATA_DIR, sous), { recursive: true });
  }
}

function adresse(env) {
  const hote = env.ORACLEK_HOST === "0.0.0.0" || env.ORACLEK_HOST === "::" ? "localhost" : env.ORACLEK_HOST;
  return `http://${hote}:${env.PORT}`;
}

/** Vrai si le serveur répond sur son URL (toute réponse HTTP compte). */
function sonder(env) {
  return new Promise((resolve) => {
    const hote = env.ORACLEK_HOST === "0.0.0.0" || env.ORACLEK_HOST === "::" ? "127.0.0.1" : env.ORACLEK_HOST;
    const requete = http.get({ host: hote, port: Number(env.PORT), path: "/", timeout: 1200 }, (reponse) => {
      reponse.resume();
      resolve(true);
    });
    requete.on("error", () => resolve(false));
    requete.on("timeout", () => {
      requete.destroy();
      resolve(false);
    });
  });
}

function lirePid(fichier) {
  try {
    const pid = parseInt(fs.readFileSync(fichier, "utf8").trim(), 10);
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

function vivant(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (erreur) {
    return erreur.code === "EPERM";
  }
}

function dormir(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function attendreEnLigne(env, delaiMs, processus) {
  const fin = Date.now() + delaiMs;
  while (Date.now() < fin) {
    if (await sonder(env)) return true;
    if (processus && processus.sortie) return false;
    await dormir(300);
  }
  return false;
}

function etatDit(env, enLigne, pid) {
  if (enLigne) return "en ligne";
  if (vivant(pid)) return "démarrage en cours";
  return "arrêté";
}

function afficherEtat(entete, env, lp, pid, enLigne, commandeArret) {
  console.log(entete);
  console.log(`    Statut   : ${etatDit(env, enLigne, pid)}`);
  console.log(`    URL      : ${adresse(env)}`);
  console.log(`    PID      : ${pid && vivant(pid) ? pid : "aucun"}`);
  console.log(`    Données  : ${env.DATA_DIR}`);
  console.log(`    Journaux : ${lp.journal}`);
  if (commandeArret) console.log(`    Arrêt    : ${commandeArret}`);
}

async function demarrer() {
  const env = environnement();
  preparerDossiers(env);
  const lp = chemins(env);
  const pid = lirePid(lp.pid);

  if (await sonder(env)) {
    afficherEtat("ORACLEK est déjà en ligne.", env, lp, pid, true, commandeArret());
    return 0;
  }

  if (vivant(pid)) {
    if (await attendreEnLigne(env, 15000)) {
      afficherEtat("ORACLEK est en ligne.", env, lp, pid, true, commandeArret());
      return 0;
    }
    console.error("[!] Un processus ORACLEK existe mais ne répond pas encore.");
    console.error(`    Consultez le journal : ${lp.journal}`);
    afficherEtat("ORACLEK — état du serveur", env, lp, pid, false, commandeArret());
    return 1;
  }

  if (pid) fs.rmSync(lp.pid, { force: true });

  let sortie;
  let erreurs;
  try {
    sortie = fs.openSync(lp.journal, "a");
    erreurs = fs.openSync(lp.erreurs, "a");
  } catch (erreur) {
    console.error(`[!] Impossible d'ouvrir les journaux dans ${env.DATA_DIR} : ${erreur.message}`);
    return 1;
  }
  fs.writeSync(sortie, `\n[${new Date().toISOString()}] Démarrage du serveur sur le port ${env.PORT}\n`);

  const processus = { sortie: false };
  let enfant;
  try {
    enfant = spawn(process.execPath, ["server.js"], {
      cwd: APP,
      env,
      detached: true,
      windowsHide: true,
      stdio: ["ignore", sortie, erreurs],
    });
  } catch (erreur) {
    fs.closeSync(sortie);
    fs.closeSync(erreurs);
    console.error(`[!] Le serveur n'a pas pu être lancé : ${erreur.message}`);
    return 1;
  }
  fs.closeSync(sortie);
  fs.closeSync(erreurs);
  enfant.once("error", () => {
    processus.sortie = true;
  });
  enfant.once("exit", () => {
    processus.sortie = true;
  });
  enfant.unref();
  fs.writeFileSync(lp.pid, `${enfant.pid}\n`);

  console.log("ORACLEK — démarrage du serveur...");
  const enLigne = await attendreEnLigne(env, 45000, processus);
  if (enLigne) {
    afficherEtat("ORACLEK est en ligne.", env, lp, enfant.pid, true, commandeArret());
    return 0;
  }

  if (processus.sortie) fs.rmSync(lp.pid, { force: true });
  console.error("[!] Le serveur n'a pas répondu dans le délai imparti.");
  console.error(`    Consultez le journal : ${lp.journal}`);
  console.error(`    Erreurs : ${lp.erreurs}`);
  return 1;
}

async function arreter() {
  const env = environnement();
  const lp = chemins(env);
  const pid = lirePid(lp.pid);

  if (!vivant(pid)) {
    if (pid) fs.rmSync(lp.pid, { force: true });
    if (await sonder(env)) {
      console.error("[!] Le serveur répond mais son fichier PID est absent : arrêtez-le manuellement.");
      return 1;
    }
    console.log("Le serveur ORACLEK n'est pas en cours d'exécution.");
    return 0;
  }

  console.log(`ORACLEK — arrêt du serveur (PID ${pid})...`);
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    /* le processus vient peut-être de s'arrêter de lui-même */
  }
  const fin = Date.now() + 10000;
  while (vivant(pid) && Date.now() < fin) await dormir(200);
  if (vivant(pid)) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      /* déjà arrêté */
    }
    await dormir(400);
  }
  if (vivant(pid)) {
    console.error(`[!] Le processus ${pid} n'a pas pu être arrêté.`);
    return 1;
  }
  fs.rmSync(lp.pid, { force: true });
  console.log("Le serveur ORACLEK est arrêté.");
  return 0;
}

async function etat() {
  const env = environnement();
  const lp = chemins(env);
  const pid = lirePid(lp.pid);
  const enLigne = await sonder(env);
  afficherEtat("ORACLEK — état du serveur", env, lp, pid, enLigne, commandeArret());
  return enLigne ? 0 : 1;
}

function commandeArret() {
  return WINDOWS ? "stop.bat" : "stop.sh";
}

async function main() {
  const action = (process.argv[2] || "status").toLowerCase();
  if (action === "start") process.exitCode = await demarrer();
  else if (action === "stop") process.exitCode = await arreter();
  else if (action === "status") process.exitCode = await etat();
  else {
    console.error("Usage : node service.js [start|stop|status]");
    process.exitCode = 2;
  }
}

main();
