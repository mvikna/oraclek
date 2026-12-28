# ORACLEK — Assistant de consultation (Maison de Vie IKNA)

Application web d'aide à la pratique oraculaire kémite, destinée au praticien
et à son cabinet. Elle réunit en un seul poste (ou un seul serveur accessible
par navigateur) la conduite des consultations, le suivi des clients, les
rendez-vous, le référentiel documentaire et la transmission.

## Domaines et modules

| Domaine | Module | Objet |
| --- | --- | --- |
| Divination | **Stellométrie** | Table des 36 décans : décan de naissance et lecture du jour |
| Divination | **Onirométrie** | Table oniroscopique : motifs documentés des songes |
| Ingénierie | **Archimétrie** | L'architecture sacrée : mesure, tracé au cordeau, seked et stabilité |
| Ingénierie | **Médicométrie** | La médecine par les oracles : triple verdict et formulaire thérapeutique |

## Fonctionnalités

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

## Stack technique

- **Next.js 16** (App Router, `output: "standalone"`), **React 19**, **TypeScript 5.9**
- **Tailwind CSS 4** (`@tailwindcss/turbopack`)
- **SQLite** via `better-sqlite3` (base `oraclek.db`, mode WAL)
- **PDF** via `pdfkit` (polices DejaVu Sans embarquées)
- **Authentification** : session JWT (`jose`) en cookie `httpOnly`, mots de passe
  hachés avec `bcryptjs` (coût 12)
- **Validation** : `zod`

## Développement

```bash
cd app
npm install
npm run dev
```

Ouvrir <http://localhost:3000>. À la première visite, la page `/setup` crée le
compte du praticien ; la session dure 12 heures.

Scripts utiles (dans `app/`) :

```bash
npm run build   # build de production (sortie standalone)
npm run start   # serveur de production
npm run lint    # ESLint
```

### Variables d'environnement

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `DATA_DIR` | Dossier racine des données (`oraclek/oraclek.db`, `uploads/`, `reports/`) | `./data` |
| `PORT` | Port d'écoute | `3000` |
| `HOSTNAME` / `ORACLEK_HOST` | Interface d'écoute (`start.sh` lit `ORACLEK_HOST`) | `0.0.0.0` / `127.0.0.1` |
| `ORACLEK_COOKIE_SECURE` | Cookie de session réservé à HTTPS | `true` (`start.sh`) / `false` (`start.bat`) |
| `ORACLEK_PUBLIC_DEMO` | `1` active le mode démonstration publique (lecture sans compte, sauvegarde désactivée) | — |

## Déploiement serveur (Linux)

Le paquet serveur cible Debian 12 / Ubuntu 22.04+ (x86-64) : application
autonome, service systemd, sauvegarde nocturne (02h30, rétention 14 jours,
envoi distant optionnel via rclone) et Caddy avec HTTPS automatique.

```bash
tar -xzf ORACLEK-Serveur-Linux-x64.tar.gz && cd ORACLEK-serveur
sudo bash installer.sh oraclek-moncabinet.com   # avec domaine (HTTPS)
sudo bash installer.sh                          # sans domaine (port 3000 en local)
```

Les données vivent dans `/var/lib/oraclek` et ne sont pas touchées lors d'une
mise à jour. Guide détaillé : [LISEZ-MOI-SERVEUR.txt](LISEZ-MOI-SERVEUR.txt).

Les scripts de construction du paquet se trouvent dans
`app/scripts/` (`build_serveur.sh` pour Linux, `build_windows.sh` pour Windows).

## Utilisation sous Windows (10 / 11, 64 bits)

Chaque script de service possède son équivalent `.bat` à la racine du dépôt.
L'application elle-même est identique sur les deux systèmes (aucune
modification de code) ; seuls les lanceurs diffèrent.

| Rôle | Linux | Windows |
| --- | --- | --- |
| Installation (dépendances, build, service, sauvegarde planifiée) | `installer.sh` | `installer.bat` |
| Démarrage du serveur de production | `start.sh` | `start.bat` |
| Sauvegarde de la base, des images et rétention 14 jours | `sauvegarde.sh` | `sauvegarde.bat` |

Prérequis Windows : Node.js 20 ou plus (Node 24 recommandé) avec `npm`, ou un
runtime fourni dans `bin\node.exe`. Les données sont stockées dans
`%LOCALAPPDATA%\ORACLEK\data` par défaut.

```bat
installer.bat   rem installe les dépendances, construit, crée les dossiers,
                rem planifie la sauvegarde à 02h30 et un raccourci Bureau
start.bat       rem démarre le serveur sur http://localhost:3000
sauvegarde.bat  rem sauvegarde immédiate (base + images + rétention + rclone)
```

- `start.bat` prend en compte `PORT`, `ORACLEK_HOST` (défaut `127.0.0.1`),
  `DATA_DIR` et `ORACLEK_COOKIE_SECURE` (défaut `false` en local).
- `sauvegarde.bat` utilise l'API de sauvegarde de `better-sqlite3` (serveur
  allumé ou non), archive `uploads` en `.tar.gz`, supprime les sauvegardes de
  plus de 14 jours et copie vers `RCLONE_REMOTE` si `rclone` est présent.
- Les fins de ligne sont fixées par [.gitattributes](.gitattributes) : LF pour
  les `.sh`, CRLF pour les `.bat`, afin que chaque script reste exécutable sur
  son système après un clone ou un téléchargement.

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
│   ├── scripts/            # Construction et vérifications du projet
│   └── server.js           # Serveur standalone de production
├── bin/                    # Runtime Node embarqué (non versionné)
├── Caddyfile               # Reverse proxy + HTTPS
├── installer.sh / .bat     # Installation (Linux / Windows)
├── oraclek.service         # Service systemd
├── sauvegarde.sh / .bat    # Sauvegarde nocturne (Linux / Windows)
├── sauvegarde.js           # Copie cohérente de la base (commun)
├── start.sh / start.bat    # Lanceur de production (Linux / Windows)
└── LISEZ-MOI-SERVEUR.txt   # Guide d'installation serveur
```

## Données et confidentialité

- Toutes les données restent sur le poste ou le serveur qui héberge
  l'application (une base SQLite, un dossier `uploads`, un dossier `reports`).
- Les sauvegardes ZIP contiennent la base, les images et les rapports : à
  conserver et à copier hors site avec la même prudence que les originaux.
- Le mode démonstration publique (`ORACLEK_PUBLIC_DEMO=1`) désactive la
  sauvegarde et sert un compte de démonstration sans mot de passe.

## Contact

Maison de Vie IKNA — kamite.komain@gmail.com
