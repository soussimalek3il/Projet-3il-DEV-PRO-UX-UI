# TMP Backend : séances 9 à 12

Backend du projet fil rouge **TMP** (Développement Web Professionnel Full-Stack JavaScript).

Le projet part du code fourni (version asynchrone des séances 6 à 8) et le complète avec les TP suivants :

| Séance | Thème | Résultat |
|---|---|---|
| 9 | Node.js, npm, modules ES | Projet `tmp-backend` organisé (`models`, `services`, `data`), scripts npm, démo console |
| 10 | Express | Serveur sur le port 3000, routes `/`, `/teachers`, `/teachers/:id`, `/subjects`, `/messages`, `/status`, `/about`, `/api` |
| 11 | REST + Postman | **TMP API v1** : CRUD complet (GET, POST, PUT, DELETE), codes HTTP, gestion des erreurs, collection Postman |
| 12 | Bases relationnelles + Prisma | `schema.prisma` (Teacher, Subject, Message + relation), migration, client Prisma, import des données |

Les éléments « travail autonome » et « bonus » de chaque séance sont inclus.

---

## Sommaire

1. [Démarrage rapide](#1-démarrage-rapide)
2. [Scripts npm](#2-scripts-npm)
3. [Architecture](#3-architecture)
4. [Ce qui vient du code fourni](#4-ce-qui-vient-du-code-fourni)
5. [Séance 9 : Node.js et npm](#5-séance-9--nodejs-et-npm)
6. [Séance 10 : Express](#6-séance-10--express)
7. [Séance 11 : API REST v1 et Postman](#7-séance-11--api-rest-v1-et-postman)
8. [Séance 12 : MySQL et Prisma](#8-séance-12--mysql-et-prisma)
9. [Tests automatisés](#9-tests-automatisés)
10. [Choix techniques](#10-choix-techniques)
11. [Dépannage](#11-dépannage)

---

## 1. Démarrage rapide

Prérequis : **Node.js 22** (20.12 minimum) et npm 10. MySQL n'est nécessaire que pour la séance 12.

```bash
node --version     # v22.x.x
npm --version      # 10.x.x

npm install        # installe Express et Prisma (dossier node_modules)
npm start          # démarre le serveur
```

Résultat attendu dans le terminal :

```
[10:00:00] INFO  [TMP] TMP Backend démarré
[10:00:00] INFO  [TMP] Serveur démarré sur le port 3000
```

Puis ouvrir dans le navigateur :

- http://localhost:3000 : message de bienvenue
- http://localhost:3000/api : liste de toutes les routes
- http://localhost:3000/teachers : liste des enseignants

> Facultatif : `cp .env.example .env` (PowerShell : `Copy-Item .env.example .env`) pour changer le port ou le niveau de logs. Sans fichier `.env`, les valeurs par défaut sont utilisées. Le fichier `.env` devient obligatoire pour la séance 12.

---

## 2. Scripts npm

| Commande | Rôle | Séance |
|---|---|---|
| `npm start` | Démarre le serveur Express (`node src/app.js`) | 9-10 |
| `npm run dev` | Idem, avec redémarrage automatique à chaque modification (`node --watch`) | 10 |
| `npm test` | Lance les 28 tests automatisés | 11 |
| `npm run demo:seance9` | Démo console : ajout d'enseignants, `findAll()`, `findById()`, `count()`, statistiques | 9 |
| `npm run demo:async` | Ancien `app.js` fourni (Promise, then, catch, finally) | 6-8 |
| `npm run db:migrate` | `prisma migrate dev` : applique les migrations | 12 |
| `npm run db:generate` | `prisma generate` : génère le client Prisma | 12 |
| `npm run db:seed` | Remplit MySQL avec les données de démonstration | 12 (bonus) |
| `npm run db:check` | Vérifie la connexion et affiche les enseignants avec leurs matières | 12 |
| `npm run db:studio` | Ouvre Prisma Studio pour observer les tables | 12 |

---

## 3. Architecture

```
tmp-backend/
├── src/
│   ├── app.js                  # point d'entrée : bannière + démarrage du serveur
│   ├── createApp.js            # assemble Express : middlewares, routes, erreurs
│   ├── config.js               # configuration (port, logs…) + lecture du .env
│   ├── models/                 # objets métier
│   │   ├── Teacher.js          #   (fourni)
│   │   ├── Subject.js
│   │   └── Message.js
│   ├── services/               # logique métier
│   │   ├── TeacherManager.js   #   (fourni) stockage mémoire des enseignants
│   │   ├── AsyncTeacherManager.js  # (fourni) version Promise
│   │   ├── TeacherService.js   #   findAll, findById, count, statistiques, CRUD
│   │   ├── SubjectService.js
│   │   ├── MessageService.js
│   │   └── index.js            #   crée les services
│   ├── data/                   # données temporaires (en mémoire)
│   │   ├── teachers.json       #   l'ancien test.json fourni
│   │   ├── teachers.js
│   │   ├── subjects.js
│   │   └── messages.js
│   ├── routes/                 # une route = une URL + une méthode HTTP
│   │   ├── generalRoutes.js    #   /, /status, /about, /api, /stats
│   │   ├── teacherRoutes.js
│   │   ├── subjectRoutes.js
│   │   ├── messageRoutes.js
│   │   └── catalog.js          #   liste des routes affichée par /api
│   ├── middlewares/
│   │   ├── requestLogger.js    #   journal des requêtes
│   │   ├── notFound.js         #   404 pour les URL inconnues
│   │   └── errorHandler.js     #   transforme les erreurs en JSON + code HTTP
│   ├── modules/
│   │   └── banner.js           #   displayBanner()
│   ├── utils/
│   │   ├── Logger.js           #   journalisation (niveaux, couleurs)
│   │   ├── errors.js           #   ValidationError (400), NotFoundError (404), ConflictError (409)
│   │   ├── validation.js       #   validation des données reçues
│   │   └── pagination.js       #   ?page=1&size=10
│   ├── lib/
│   │   ├── prisma.js           #   client Prisma unique (séance 12)
│   │   └── prismaErrors.js     #   messages d'aide pour les erreurs Prisma
│   └── demo/
│       ├── seance9.js          #   démo console de la séance 9
│       └── asyncDemo.js        #   ancien app.js fourni
├── prisma/
│   ├── schema.prisma           # modèle de données (séance 12)
│   └── seed.js                 # import des données de démonstration
├── scripts/db-check.js         # vérification de Prisma
├── postman/TMP-API-v1.postman_collection.json
├── tests/                      # tests automatisés (node:test)
├── docker-compose.yml          # MySQL prêt à l'emploi (optionnel)
├── .env.example                # modèle du fichier .env
└── package.json
```

Parcours d'une requête :

```
Client (navigateur, Postman, plus tard React)
   │  requête HTTP : GET /teachers/1
   ▼
Express (createApp.js) ── middlewares : journal, lecture du JSON
   ▼
Route (teacherRoutes.js) ── lit l'URL, choisit le code HTTP, renvoie du JSON
   ▼
Service (TeacherService.js) ── logique métier et validation
   ▼
Données en mémoire (data/)   →   demain : Prisma → MySQL
```

La règle de la séance 11 est respectée : **les routes ne contiennent pas la logique métier**. Elles appellent un service puis renvoient la réponse.

Les méthodes des services sont `async` (elles renvoient des Promises), comme le seront les appels Prisma (`await prisma.teacher.findMany()`). Quand les services passeront sur la base de données, **les routes n'auront pas à changer**.

---

## 4. Ce qui vient du code fourni

| Fichier fourni | Où il se trouve maintenant | Utilisation |
|---|---|---|
| `models/Teacher.js` | `src/models/Teacher.js` (inchangé) | Modèle utilisé par `TeacherService` |
| `services/TeacherManager.js` | `src/services/` (inchangé) | Stockage mémoire réutilisé par `TeacherService` (`findByName`, `count`, `getTeacherNames`…) |
| `services/AsyncTeacherManager.js` | `src/services/` (inchangé) | Démo asynchrone ; ses données de matières et de messages ont servi pour `src/data/` |
| `test.json` | `src/data/teachers.json` | Données de départ des enseignants (API, démo, import MySQL) |
| `app.js` | `src/demo/asyncDemo.js` | Conservé, lancé par `npm run demo:async` (seul le chemin du JSON a changé) |

---

## 5. Séance 9 : Node.js et npm

**Fait :**

- projet initialisé avec `package.json` (`"type": "module"` pour `import` / `export`) ;
- arborescence `src/models`, `src/services`, `src/data`, point d'entrée `src/app.js` ;
- `TeacherService` avec `findAll()`, `findById()`, `count()` et `getStatistics()` ;
- scripts npm (`npm start`, `npm run demo:seance9`…) ;
- **bonus** : dossiers `modules/` et `utils/`, `Logger.js`, `displayBanner()` au démarrage, `config.js`.

**Tester :**

```bash
npm run demo:seance9
```

La démo affiche la bannière, ajoute deux enseignants, puis affiche `findAll()` (tableau), `findById(2)`, `findById(99)`, `count()` et les statistiques (total, bureaux, nombre sans téléphone, répartition par bureau).

| Checklist du cours | Où le vérifier |
|---|---|
| Node.js installé, npm fonctionnel | `node --version`, `npm --version` |
| package.json créé | `package.json` |
| Structure créée | `src/models`, `src/services`, `src/data` |
| `export` / `import` utilisés | tous les fichiers de `src/` |
| `npm start` fonctionnel | `npm start` |
| Projet exécutable, aucun bug bloquant | `npm test` |

---

## 6. Séance 10 : Express

**Fait :**

- serveur Express sur le port **3000** (modifiable avec `PORT` dans `.env`) ;
- routes demandées : `/`, `/teachers`, `/teachers/:id` (paramètre d'URL `req.params.id`) ;
- paramètres de requête (`req.query`) : `?bureau=B105`, `?nom=dur`, `?page=1&size=10` ;
- réponses JSON avec `res.json()` ;
- travail autonome : `/subjects`, `/messages`, `/status`, `/about`, `/api` (liste de toutes les routes) ;
- **bonus** : routes séparées dans `routes/teacherRoutes.js` (et `subjectRoutes.js`, `messageRoutes.js`), `config.js`, journalisation de chaque requête :

```
[10:42:07] INFO  [HTTP] GET /teachers/1 -> 200 (1.3 ms)
[10:42:09] WARN  [HTTP] GET /teachers/99 -> 404 (0.8 ms)
```

**Tester dans le navigateur** (serveur démarré) :

| URL | Résultat |
|---|---|
| http://localhost:3000/ | `{ "message": "Bienvenue sur TMP API", ... }` |
| http://localhost:3000/teachers | les 4 enseignants |
| http://localhost:3000/teachers/1 | l'enseignant n°1 |
| http://localhost:3000/teachers?bureau=B105 | enseignants du bureau B105 |
| http://localhost:3000/teachers?nom=dur | recherche sur le nom |
| http://localhost:3000/teachers?page=1&size=2 | 2 premiers enseignants |
| http://localhost:3000/subjects | matières |
| http://localhost:3000/messages | messages |
| http://localhost:3000/status | `{ "status": "UP", ... }` |
| http://localhost:3000/about | informations sur l'API |
| http://localhost:3000/api | liste des 20 routes |
| http://localhost:3000/stats | statistiques |

---

## 7. Séance 11 : API REST v1 et Postman

### Routes CRUD

Les trois ressources suivent le même modèle (`teachers`, `subjects`, `messages`) :

| Méthode | URL | Action | Succès | Erreurs possibles |
|---|---|---|---|---|
| GET | `/teachers` | Lire la liste | 200 | 400 (`?page` invalide) |
| GET | `/teachers/:id` | Lire un enseignant | 200 | 400 (id non numérique), 404 |
| POST | `/teachers` | Créer | 201 + en-tête `Location` | 400, 409 |
| PUT | `/teachers/:id` | Modifier les champs envoyés | 200 | 400, 404, 409 |
| DELETE | `/teachers/:id` | Supprimer | 204 (sans corps) | 400, 404 |

Filtres : `/teachers?nom=…&bureau=…`, `/subjects?teacherId=1`, et `?page=…&size=…` sur les trois listes.

### Exemples

`POST /teachers` avec le corps du cours :

```json
{ "nom": "Martin", "prenom": "Paul" }
```

Réponse `201 Created` (en-tête `Location: /teachers/5`) :

```json
{
  "message": "Teacher created",
  "data": { "id": 5, "nom": "Martin", "prenom": "Paul", "email": null, "bureau": null, "telephone": null }
}
```

`PUT /teachers/5` avec `{ "bureau": "B210" }` → `200` : `{ "message": "Teacher updated", "data": { ... } }`

`DELETE /teachers/5` → `204 No Content`, puis `GET /teachers/5` → `404`.

Toutes les erreurs ont le même format JSON :

```json
{ "status": 400, "error": "Données invalides", "details": ["Le champ \"prenom\" est obligatoire"] }
{ "status": 404, "error": "Enseignant 99 introuvable" }
```

### Codes HTTP utilisés

| Code | Quand |
|---|---|
| 200 OK | GET et PUT réussis |
| 201 Created | POST réussi |
| 204 No Content | DELETE réussi |
| 400 Bad Request | champ obligatoire manquant, format invalide, id non numérique, JSON mal formé |
| 404 Not Found | ressource inexistante ou route inconnue |
| 409 Conflict | email d'enseignant ou code de matière déjà utilisé |
| 500 Internal Server Error | erreur imprévue côté serveur |

### Règles de validation (bonus)

| Ressource | Champs (* = obligatoire en POST) |
|---|---|
| Teacher | `nom`* et `prenom`* (texte), `email` (format e-mail, unique), `bureau`, `telephone` (6 à 20 chiffres) |
| Subject | `code`* (unique), `title`*, `hours`* (entier de 1 à 500), `teacherId` (enseignant existant, ou `null`) |
| Message | `title`*, `content`* ; `createdAt` est rempli par le serveur |

Les espaces autour des textes sont supprimés, les champs inconnus (par exemple `id`) sont ignorés.

### Postman

1. Démarrer le serveur : `npm start`.
2. Dans Postman : **Import** → choisir `postman/TMP-API-v1.postman_collection.json`.
3. Ouvrir la collection **TMP API v1** → **Run** (Collection Runner) → **Run TMP API v1**.

La collection contient **36 requêtes** avec des tests automatiques (code HTTP, contenu de la réponse), rangées en 4 dossiers : Général, Teachers, Subjects, Messages. La requête de création enregistre l'id créé dans une variable (`{{teacherId}}`, `{{subjectId}}`, `{{messageId}}`), réutilisée ensuite par PUT et DELETE. On peut relancer la collection plusieurs fois sans redémarrer le serveur.

L'adresse du serveur est dans la variable de collection `baseUrl` (`http://localhost:3000`).

| Checklist du cours | Où le vérifier |
|---|---|
| GET All, GET One, POST, PUT, DELETE | `src/routes/teacherRoutes.js` + dossier « 2 - Teachers » de Postman |
| 200, 201, 404 | tests Postman et `npm test` |
| Postman installé et utilisé | collection fournie |
| Création, lecture, suppression testées | Collection Runner : 36 requêtes vertes |
| Toutes les réponses en JSON | `res.json(...)` partout, sauf 204 qui n'a pas de corps |

---

## 8. Séance 12 : MySQL et Prisma

L'API fonctionne encore **en mémoire** : ses données repartent de zéro à chaque redémarrage. Cette séance prépare la base MySQL et Prisma ; les services basculeront sur Prisma lors des séances suivantes.

### Le schéma (`prisma/schema.prisma`)

```
Teacher (1) ──────< (N) Subject          Message
  id, nom, prenom,       id, code, title,       id, title, content,
  email (unique),        hours, teacherId       createdAt, updatedAt
  bureau, telephone?,    (clé étrangère)
  createdAt, updatedAt
```

| Élément Prisma | Signification |
|---|---|
| `@id @default(autoincrement())` | clé primaire générée automatiquement |
| `String`, `Int`, `DateTime` | colonnes `VARCHAR(191)`, `INT`, `DATETIME(3)` dans MySQL |
| `String?` | colonne optionnelle (`NULL` autorisé) |
| `@unique` | deux lignes ne peuvent pas avoir la même valeur (email, code) |
| `@default(now())` / `@updatedAt` | dates de création et de modification gérées automatiquement |
| `@relation(fields: [teacherId], references: [id])` | clé étrangère `Subject.teacherId` → `Teacher.id` |
| `onDelete: SetNull` | si un enseignant est supprimé, ses matières restent, avec `teacherId = NULL` |
| `@db.Text` | texte long (`TEXT`) pour le contenu des messages |

Cela couvre le TP guidé (modèle `Teacher`), le travail autonome (`createdAt`, `updatedAt`, modèles `Message` et `Subject`) et le bonus (relation Teacher ↔ Subject avec `@relation`).

### Mise en route

**1. Démarrer MySQL**, au choix :

- avec Docker : `docker compose up -d` (MySQL 8.4, utilisateur `root`, mot de passe `root`, base `tmp_db`) ;
- avec XAMPP / WAMP / MAMP / Laragon : démarrer MySQL depuis le panneau de contrôle.

**2. Créer le fichier `.env`** et adapter `DATABASE_URL` :

```bash
cp .env.example .env        # PowerShell : Copy-Item .env.example .env
```

```
DATABASE_URL="mysql://root:root@localhost:3306/tmp_db"   # Docker
DATABASE_URL="mysql://root@localhost:3306/tmp_db"        # XAMPP/WAMP (root sans mot de passe)
```

**3. Créer la première migration** (crée la base `tmp_db` si besoin, puis les tables) :

```bash
npx prisma migrate dev --name init
```

Prisma lit le schéma, génère le SQL dans `prisma/migrations/<date>_init/migration.sql`, crée les tables `Teacher`, `Subject` et `Message`, puis génère le client. Ce dossier `migrations` fait partie du livrable : il doit être commité.

**4. Générer le client Prisma** (déjà fait par l'étape 3 ; à relancer après chaque modification du schéma) :

```bash
npx prisma generate
```

**5. Remplir et vérifier la base :**

```bash
npm run db:seed     # importe les enseignants, matières et messages de src/data
npm run db:check    # se connecte et affiche les enseignants avec leurs matières
npm run db:studio   # observe les tables dans le navigateur (http://localhost:5555)
```

Exemple de sortie de `npm run db:check` :

```
✔ Connexion OK : 4 enseignant(s), 4 matière(s), 3 message(s)
┌─────────┬────┬───────────┬────────────┬────────┬──────────────────┐
│ (index) │ id │ nom       │ prenom     │ bureau │ matieres         │
│ 0       │ 1  │ 'RUCHAUD' │ 'WILLIAM'  │ 'B105' │ 'JS101, NODE301' │
...
```

### Branche Git demandée

```bash
git checkout -b feature/prisma-init
git add prisma package.json package-lock.json .env.example src/lib scripts docker-compose.yml
git commit -m "Séance 12 : initialisation de Prisma (Teacher, Subject, Message)"
```

### Version de Prisma

`package.json` fixe **Prisma 6** (`^6.19.0`). C'est la version qui correspond au cours : `url = env("DATABASE_URL")` dans `schema.prisma`, `.env` lu automatiquement, `import { PrismaClient } from "@prisma/client"`.

Les versions 7 et suivantes (installées par défaut par `npm install prisma`) changent cette configuration : fichier `prisma.config.ts`, adaptateur de base de données obligatoire, client généré dans le projet. Si vous refaites le TP depuis zéro, installez la version 6 :

```bash
npm install -D prisma@6
npm install @prisma/client@6
```

| Checklist du cours | Où le vérifier |
|---|---|
| Comprendre une table, une relation | schéma ci-dessus |
| Prisma installé et initialisé | `package.json`, dossier `prisma/` |
| Teacher créé | `prisma/schema.prisma` |
| Migration exécutée | `prisma/migrations/..._init/` (créé par l'étape 3) |
| Client généré | `npx prisma generate`, puis `npm run db:check` |

---

## 9. Tests automatisés

```bash
npm test
```

28 tests écrits avec le module de test intégré à Node.js (`node:test`), sans dépendance supplémentaire :

- `tests/services.test.js` : `findAll`, `findById`, `count`, statistiques, validations, contraintes d'unicité ;
- `tests/api.test.js` : démarre un vrai serveur sur un port libre et teste chaque route avec `fetch` (codes 200, 201, 204, 400, 404, 409). Un test vérifie aussi que chaque route listée par `/api` existe.

---

## 10. Choix techniques

- **Express 5** (version installée par défaut par `npm install express`). Une erreur levée avec `throw` dans une route `async` est transmise automatiquement au middleware `errorHandler` : pas besoin de `try/catch` dans chaque route.
- **PUT modifie uniquement les champs envoyés** : `{ "bureau": "B210" }` ne touche ni au nom ni au prénom. L'`id` ne peut pas être modifié.
- **DELETE renvoie 204 sans corps**, comme indiqué dans le tableau des codes HTTP du cours. C'est la seule réponse qui n'est pas du JSON.
- **`/status` renvoie `"UP"`** (séance 11). La séance 10 proposait `"OK"` : la séance 11 l'a remplacé.
- **409 Conflict** a été ajouté aux codes du cours pour les doublons (email, code matière), afin que l'API respecte déjà les contraintes `@unique` du schéma Prisma.
- **POST n'exige que `nom` et `prenom`**, pour que l'exemple Postman du cours fonctionne. En base, `email` et `bureau` sont obligatoires : il faudra les exiger quand l'API utilisera Prisma.
- **Données en mémoire** : chaque redémarrage du serveur recharge les données de `src/data/`. Les créations et suppressions faites pendant les tests sont donc perdues, c'est normal (et c'est le problème que règle la séance 12).

---

## 11. Dépannage

| Problème | Solution |
|---|---|
| `Le port 3000 est déjà utilisé` | Arrêter l'autre serveur (Ctrl+C) ou mettre `PORT=3001` dans `.env` |
| `Cannot find package 'express'` | Lancer `npm install` dans le dossier du projet |
| `P1001` (MySQL injoignable) | Démarrer MySQL (Docker, XAMPP…) et vérifier l'hôte et le port dans `DATABASE_URL` |
| `P1000` (identifiants refusés) | Corriger l'utilisateur et le mot de passe dans `DATABASE_URL` |
| `P2021` (table inexistante) | Lancer `npx prisma migrate dev --name init` |
| Erreur sur la « shadow database » | L'utilisateur MySQL doit pouvoir créer des bases : utiliser `root` en local |
| `@prisma/client did not initialize yet` | Lancer `npx prisma generate` |
| Avertissement « You did not specify an output path » | Normal avec Prisma 6, sans conséquence |
| `npx prisma init` refuse (« prisma folder already exists ») | Normal : le dossier `prisma/` est déjà fourni, cette étape est faite |
