# ORACLEK — Assistant à la Pratique Oraculaire Animiste

**Maison de Vie IKNA**

Application web d'aide à la pratique oraculaire kémite, destinée au praticien
et à son cabinet. Elle réunit en un seul poste (ou un seul serveur accessible
par navigateur) la conduite des consultations, le suivi des clients, les
rendez-vous, le référentiel documentaire et la transmission.

## Sommaire

- [Présentation](#présentation)
- [Domaines et modules](#domaines-et-modules)
- [Prérequis](#prérequis)
- [Démarrage rapide](#démarrage-rapide)
  - [Linux — serveur](#linux--serveur)
  - [Windows — poste local](#windows--poste-local)
  - [Développement](#développement)
- [Configuration](#configuration)
- [Scripts de service et sauvegarde](#scripts-de-service-et-sauvegarde)
- [Structure du dépôt](#structure-du-dépôt)
- [Données et confidentialité](#données-et-confidentialité)
- [Dépannage](#dépannage)
- [Contact](#contact)

## Présentation

ORACLEK accompagne le praticien de la saisie de la demande à la remise du
rapport : consultations guidées par module, fiches clients, rendez-vous avec
invitation des participants, référentiel sourcé, formation et sauvegarde.

- **Consultations** : assistant par étapes propre à chaque module, brouillons
  conservés, lecture structurée (fiches, monographies, verdicts), conseil,
  photographie d'observation (PNG/JPEG/WebP, 8 Mo max), rapport PDF
  téléchargeable en version *praticien* ou *patient*.
- **Clients** : fiches avec date et heure de naissance, coordonnées, historique
  des consultations.
- **Rendez-vous** : planification, durée, modalité (vidéo, etc.), lien
  d'invitation à usage unique, inscriptions et présence des participants,
  historique des modifications.
- **Référentiel documentaire** : entrées sourcées par module et système,
  statuts documentaires (`à vérifier`, `documenté`, `validé`, `contesté`),
  import CSV et modèle téléchargeable.
- **Formation et glossaire** : trois niveaux (apprenti, praticien, maître),
  exercices corrigés avec progression conservée, glossaire des termes.
- **Boutique** : présentation des ouvrages associés aux modules.
- **Administration** : sauvegarde/restauration ZIP (base, images, rapports),
  diagnostics, à propos, aide.

### Pile technique

- **Next.js 16** (App Router, `output: "standalone"`), **React 19**, **TypeScript 5.9**
- **Tailwind CSS 4** (`@tailwindcss/turbopack`)
- **SQLite** via `better-sqlite3` (base `oraclek.db`, mode WAL, prebuilds
  Linux et Windows inclus)
- **PDF** via `pdfkit` (polices DejaVu Sans embarquées)
- **Authentification** : session JWT HS256 (`jose`) en cookie `httpOnly`
  (12 heures), mots de passe hachés avec `bcryptjs` (coût 12)
- **Validation** : `zod`

## Domaines et modules

| Domaine | Module | Objet |
| --- | --- | --- |
| Divination | **Stellométrie** | Table des 36 décans : décan de naissance et lecture du jour |
| Divination | **Onirométrie** | Table oniroscopique : motifs documentés des songes |
| Ingénierie | **Archimétrie** | L'architecture sacrée : mesure, tracé au cordeau, seked et stabilité |
| Ingénierie | **Médicométrie** | La médecine par les oracles : triple verdict et formulaire thérapeutique |

## Prérequis

| Usage | Prérequis |
| --- | --- |
| Serveur Linux | Debian 12 ou Ubuntu 22.04+ (x86-64), accès root. Le paquet serveur embarque l'application autonome et le runtime Node. |
| Poste Windows | Windows 10 / 11 64 bits, Node.js 20 ou plus (24 recommandé) avec `npm`. |
| Développement | Node.js 20 ou plus et `npm` (validé avec Node 24.16). |

## Démarrage rapide

L'application et son code sont identiques sur les deux systèmes ; seuls les
lanceurs diffèrent (`.sh` sous Linux, `.bat` sous Windows).

### Linux — serveur

Le paquet serveur (`ORACLEK-Serveur-Linux-x64.tar.gz`) installe l'application
autonome dans `/opt/oraclek`, les données dans `/var/lib/oraclek`, le service
systemd, la sauvegarde nocturne (02h30) et, avec un domaine, Caddy et HTTPS.

```bash
tar -xzf ORACLEK-Serveur-Linux-x64.tar.gz && cd ORACLEK-serveur
sudo bash installer.sh oraclek-moncabinet.com   # avec domaine (HTTPS)
sudo bash installer.sh                          # sans domaine (port 3000 en local)
```

Les données vivent dans `/var/lib/oraclek` et sont conservées lors d'une mise
à jour. Guide détaillé : [LISEZ-MOI-SERVEUR.txt](LISEZ-MOI-SERVEUR.txt).

### Windows — poste local

Prérequis : `Node.js 20+` avec `npm` (ou un runtime placé dans `bin\node.exe`).
Les données sont stockées dans `%LOCALAPPDATA%\ORACLEK\data`.

```bat
installer.bat   rem dependances (npm ci), build, dossiers de donnees,
                rem sauvegarde planifiee a 02h30 et raccourci Bureau
start.bat       rem demarre le serveur en arriere-plan, affiche son etat
                rem et son URL : http://localhost:3000, puis rend la console
status.bat      rem etat du serveur (statut, URL, PID, journaux)
stop.bat        rem arrete le serveur
sauvegarde.bat  rem sauvegarde immediate (base + images + retention 14 jours)
```

Ouvrir ensuite <http://localhost:3000>. À la première visite, la page `/setup`
crée le compte du praticien.

### Développement

```bash
cd app
npm ci
npm run dev
```

Ouvrir <http://localhost:3000> (première visite : `/setup`). Autres scripts
(dans `app/`) :

```bash
npm run build   # build de production (sortie standalone)
npm run start   # serveur next start
npm run lint    # ESLint
```

Les scripts de construction des paquets et d'outillage sont dans
`app/scripts/` : `build_serveur.sh` (paquet serveur Linux), `build_windows.sh`
(paquet Windows, exécuté depuis un shell Linux), `build_stage.sh` et
`gen_pictos_*.sh` (pictogrammes).

## Configuration

Variables d'environnement reconnues par l'application et les lanceurs :

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `DATA_DIR` | Racine des données ; le sous-dossier `oraclek/` reçoit `oraclek.db`, `uploads/` et `reports/` | `./data` (dans `app/`) |
| `PORT` | Port d'écoute HTTP | `3000` |
| `HOSTNAME` / `ORACLEK_HOST` | Interface d'écoute (`start.sh` / `start.bat` lisent `ORACLEK_HOST` pour éviter le conflit avec la variable shell `HOSTNAME`) | `127.0.0.1` |
| `ORACLEK_COOKIE_SECURE` | Cookie de session réservé à HTTPS | `true` (`start.sh`) / `false` (`start.bat`) |
| `ORACLEK_PUBLIC_DEMO` | `1` active le mode démonstration : lecture sans compte, sauvegarde désactivée | — |
| `RCLONE_REMOTE` | Cible distante optionnelle de `sauvegarde.sh` / `sauvegarde.bat` (ex. `b2:mon-bucket/oraclek`) | — |

## Scripts de service et sauvegarde

Chaque script existe en version Linux et Windows, à la racine du dépôt :

| Rôle | Linux | Windows |
| --- | --- | --- |
| Installation (dépendances, build, service, sauvegarde planifiée) | `installer.sh` | `installer.bat` |
| Démarrage du serveur de production | `start.sh` | `start.bat` |
| État du serveur (statut, URL, PID, journaux) | `status.sh` | `status.bat` |
| Arrêt du serveur | `stop.sh` | `stop.bat` |
| Sauvegarde de la base, des images et rétention 14 jours | `sauvegarde.sh` | `sauvegarde.bat` |

- **Démarrage** : `start.bat` et, hors systemd, `start.sh` lancent le serveur
  en arrière-plan, attendent qu'il réponde, affichent son état et son URL
  (ainsi que le PID et les journaux) puis rendent la console. Sous systemd
  (`start.sh` appelé par le service), le serveur reste au premier plan. Le PID
  est écrit dans `$DATA_DIR/oraclek.pid`, les journaux dans
  `$DATA_DIR/oraclek.log` et `$DATA_DIR/oraclek.err.log`.
- **État et arrêt** : `status.sh` / `status.bat` affichent l'état et l'URL ;
  `stop.sh` / `stop.bat` arrêtent le serveur. Ces quatre lanceurs s'appuient
  sur le même `service.js`, partagé par Linux et Windows.
- **Sauvegarde** : les deux scripts appellent le même `sauvegarde.js` (API de
  sauvegarde de `better-sqlite3`, serveur allumé ou non), archivent `uploads`
  en `.tar.gz`, suppriment les sauvegardes de plus de 14 jours et copient vers
  `RCLONE_REMOTE` si `rclone` est installé. Elles sont planifiées à 02h30 par
  `installer.sh` (cron) ou `installer.bat` (tâche planifiée Windows).
- **Installation Windows** : `installer.bat` vérifie Node, exécute `npm ci` et
  `npm run build` si nécessaire, crée les dossiers de données, planifie la
  sauvegarde et ajoute un raccourci Bureau.
- **Fins de ligne** : [.gitattributes](.gitattributes) fixe LF pour les `.sh`
  et CRLF pour les `.bat`, afin que les scripts restent exécutables après un
  clone ou un téléchargement.

## Structure du dépôt

```text
.
├── app/                    # Application Next.js
│   ├── src/
│   │   ├── app/            # Pages et routes API (App Router)
│   │   ├── components/     # Interface (consultation, tableau de bord, UI)
│   │   ├── data/           # Tables IFA (256) et Merindinlogun (17)
│   │   └── lib/            # Base, auth, moteurs d'analyse, PDF, validation
│   ├── public/             # Images, pictogrammes, polices, données statiques
│   ├── scripts/            # Construction des paquets et outillage
│   ├── next.config.ts      # Configuration Next.js
│   └── server.js           # Serveur standalone de production
├── bin/                    # Runtime Node embarqué (non versionné)
├── Caddyfile               # Reverse proxy + HTTPS
├── installer.sh / .bat     # Installation (Linux / Windows)
├── oraclek.service         # Service systemd
├── sauvegarde.sh / .bat    # Sauvegarde nocturne (Linux / Windows)
├── sauvegarde.js           # Copie cohérente de la base (commun)
├── service.js              # Pilotage du serveur : start, stop, status (commun)
├── start.sh / start.bat    # Démarrage du serveur (Linux / Windows)
├── status.sh / status.bat  # État du serveur (Linux / Windows)
├── stop.sh / stop.bat      # Arrêt du serveur (Linux / Windows)
├── .gitattributes          # Fins de ligne des scripts
├── README.md               # Ce document
└── LISEZ-MOI-SERVEUR.txt   # Guide d'installation serveur
```

Non versionnés (voir [.gitignore](.gitignore)) : `app/node_modules`, `app/.next`,
`app/data`, `bin/node`, archives et captures de développement.

## Données et confidentialité

- Toutes les données restent sur le poste ou le serveur qui héberge
  l'application (base SQLite, dossier `uploads`, dossier `reports`).
- L'accès est protégé par un compte unique créé à la première visite ; la
  session dure 12 heures et le secret de signature est généré dans la base.
- Les sauvegardes ZIP de l'administration contiennent la base, les images et
  les rapports : les conserver et les copier hors site avec la même prudence
  que les originaux.
- Le mode démonstration publique (`ORACLEK_PUBLIC_DEMO=1`) sert un compte
  `démo` sans mot de passe et désactive la sauvegarde.

## Dépannage

| Symptôme | Piste |
| --- | --- |
| Port 3000 déjà utilisé | Définir `PORT` avant de lancer `start.sh` / `start.bat` |
| Connexion impossible en HTTP local | Vérifier `ORACLEK_COOKIE_SECURE=false` (défaut de `start.bat`) |
| Windows : `npm` ou `node` introuvable | Installer Node 24 depuis nodejs.org puis relancer `installer.bat` |
| Serveur Linux : suivre l'application | `journalctl -u oraclek -f` ; sauvegarde : `/var/log/oraclek-sauvegarde.log` |

## Contact

Maison de Vie IKNA — kamite.komain@gmail.com

Dépôt : <https://github.com/mvikna/oraclek.git>
