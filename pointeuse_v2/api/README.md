# Pointeuse — Documentation complète

## Structure du projet

```
pointeuse/
├── api/
│   ├── src/
│   │   ├── index.ts       → routes Fastify uniquement
│   │   ├── types.ts       → tous les types TypeScript
│   │   └── database.ts    → connexion BDD + création des tables
│   ├── database/
│   │   └── db.sqlite      → créé automatiquement au 1er démarrage
│   ├── package.json
│   └── tsconfig.json
└── front/
    ├── index.html         → page 1 : création de compte
    ├── pointage.html      → page 2 : arrivée / départ
    ├── historique.html    → page 3 : visualisation des horaires
    ├── style.css          → styles communs
    └── src/
        ├── types.ts       → types partagés entre les pages
        ├── api.ts         → toutes les fonctions fetch
        ├── index.ts       → logique page 1
        ├── pointage.ts    → logique page 2
        └── historique.ts  → logique page 3
```

---

## Démarrage rapide

### Backend
```bash
cd api
npm install
npx tsc
node dist/index.js
# Serveur sur http://localhost:8080
```

### Frontend (avec ViteJS)
```bash
cd front
npm create vite@latest . -- --template vanilla-ts
npm install
npm run dev
# Frontend sur http://localhost:5173
```

### GitHub — à faire DÈS LE DÉBUT (c'est noté !)
```bash
git init
git add .
git commit -m "init"
git remote add origin <url>
git push -u origin main
# Commiter après chaque fonctionnalité qui marche
```

---

## BASE DE DONNÉES (SQLite + better-sqlite3)

### Principe
SQLite stocke tout dans un fichier `.sqlite`. Pas de serveur à installer.
Le fichier est créé automatiquement au premier `Sqlite3("./database/db.sqlite")`.

### Fichier database.ts — toujours séparer la BDD du reste
```typescript
import Sqlite3 from "better-sqlite3";

const db = Sqlite3("./database/db.sqlite");

db.exec(`
  CREATE TABLE IF NOT EXISTS user (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    login    TEXT    UNIQUE NOT NULL,
    password TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS horaire (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    arrived   TEXT    NOT NULL,
    departure TEXT,
    user_id   INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES user(id)
      ON UPDATE CASCADE
      ON DELETE CASCADE
  );
`);

export default db;
```

### Requêtes essentielles

#### SELECT
```typescript
// Plusieurs résultats → .all()
const users = db.prepare("SELECT * FROM user;").all();

// Un seul résultat → .get()
const user = db.prepare("SELECT * FROM user WHERE login = ?;").get("alice");

// Toujours utiliser ? pour les valeurs (jamais concaténer des strings !)
const horaire = db.prepare(
  "SELECT * FROM horaire WHERE user_id = ? AND departure IS NULL;"
).get(userId);
```

#### INSERT
```typescript
const result = db.prepare("INSERT INTO user (login, password) VALUES (?, ?);")
  .run("alice", "1234");

result.changes         // 0 ou 1 — nombre de lignes affectées
result.lastInsertRowid // id généré automatiquement
```

#### UPDATE
```typescript
const result = db.prepare("UPDATE horaire SET departure = ? WHERE id = ?;")
  .run("16/06/2025 18:00", 5);

result.changes // 0 si rien modifié, 1 si ok
```

### Pièges SQL fréquents
```sql
-- NULL : toujours IS NULL, jamais = NULL
WHERE departure IS NULL      -- CORRECT
WHERE departure = NULL       -- INCORRECT

-- Clé étrangère : dans le CREATE TABLE, pas avec ALTER TABLE
CREATE TABLE horaire (
  user_id INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

-- Virgule : pas de virgule après le dernier champ
CREATE TABLE user (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL   -- pas de virgule ici
);
```

---

## API BACKEND (Fastify + TypeScript)

### Setup complet
```bash
npm init -y
npm install fastify @fastify/cors better-sqlite3
npm install -D typescript @types/better-sqlite3 @types/node
npx tsc --init
# tsconfig.json : rootDir = ./src, outDir = ./dist
# Mettre à false : sourceMap, declaration, declarationMap, verbatimModuleSyntax
```

### Fichier types.ts — toujours séparer les types
```typescript
export type UserBody = {
  login: string;
  password: string;
};

export type User = {
  id: number;
  login: string;
  password: string;
};
```

### Structure de base index.ts
```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import db from "./database";          // import BDD
import { UserBody, User } from "./types"; // import types

const fastify = Fastify();
fastify.register(cors); // OBLIGATOIRE sinon le frontend est bloqué

fastify.listen({ port: 8080 }, (err) => {
  if (err) process.exit(1);
  console.log("Serveur sur http://localhost:8080");
});
```

### Les 4 méthodes HTTP
```typescript
fastify.get("/route", (request, reply) => { ... });
fastify.post("/route", (request, reply) => { ... });
fastify.put("/route", (request, reply) => { ... });
fastify.delete("/route", (request, reply) => { ... });
```

### Récupérer les données de la requête
```typescript
// Body (POST, PUT)
const { login, password } = request.body as UserBody;

// Paramètre URL (/user/:id)
const { id } = request.params as { id: string };
```

### Envoyer une réponse
```typescript
reply.send(data);                          // 200 + données JSON
reply.code(201).send();                    // 201 sans données
reply.code(409).send({ error: "msg" });   // 409 + message d'erreur
```

### Codes HTTP à connaître
| Code | Signification | Quand l'utiliser |
|------|--------------|-----------------|
| 200  | OK           | GET, PUT, DELETE réussis |
| 201  | Created      | POST réussi (ressource créée) |
| 400  | Bad Request  | Données manquantes ou invalides |
| 401  | Unauthorized | Mauvais login / mot de passe |
| 404  | Not Found    | Ressource introuvable |
| 409  | Conflict     | Login déjà pris, arrivée déjà pointée |
| 500  | Server Error | Erreur inattendue côté serveur |

### Transpiler et lancer
```bash
npx tsc          # compile src/*.ts → dist/*.js
node dist/index.js

npx tsc -w       # recompile automatiquement à chaque sauvegarde
```

---

## FRONTEND (HTML + TypeScript vanilla)

### Relier un fichier TS à une page HTML
```html
<script type="module" src="src/index.ts"></script>
```

### Fichier types.ts — séparer les types
```typescript
export type Horaire = {
  id: number;
  arrived: string;
  departure: string | null;
};
```

### Fichier api.ts — centraliser tous les fetch
```typescript
import { Horaire } from "./types";

const API = "http://localhost:8080";

export async function createUser(login: string, password: string): Promise<number> {
  const res = await fetch(`${API}/user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password })
  });
  return res.status;
}
```

### Récupérer un élément du DOM
```typescript
const btn   = document.querySelector<HTMLButtonElement>("#mon-bouton")!;
const input = document.querySelector<HTMLInputElement>("#mon-input")!;
const para  = document.querySelector<HTMLParagraphElement>("#message")!;
const ul    = document.querySelector<HTMLUListElement>("#ma-liste")!;
const div   = document.querySelector<HTMLDivElement>("#ma-div")!;
```

### Écouter un événement
```typescript
btn.addEventListener("click", maFonction);

// Ou avec fonction anonyme
btn.addEventListener("click", async () => {
  // ...
});
```

### Lire / modifier le DOM
```typescript
// Lire un input
const valeur = input.value.trim();

// Modifier du texte
para.textContent = "Connexion réussie !";
para.innerHTML = "Bonjour <strong>Alice</strong>";

// Classes CSS
div.classList.add("hidden");
div.classList.remove("hidden");

// Créer et ajouter des éléments
ul.innerHTML = ""; // vider la liste
data.forEach(item => {
  const li = document.createElement("li");
  li.textContent = item.name;
  ul.appendChild(li);
});
```

### Fetch dans les fichiers de page (après séparation dans api.ts)
```typescript
// Dans index.ts — importer depuis api.ts
import { createUser } from "./api";

const status = await createUser(login, password);
if (status === 201) { /* succès */ }
if (status === 409) { /* conflit */ }
```

### Obtenir la date/heure actuelle (côté serveur !)
```typescript
// Dans une route Fastify
const now = new Date().toLocaleString("fr-FR");
// → "16/06/2025 14:32:05"
```

---

## POINTS CRITIQUES À L'EXAM

1. **Séparer les types** dans `types.ts` — le prof enlève des points sinon
2. **Séparer la BDD** dans `database.ts` — même raison
3. **Séparer les fetch** dans `api.ts` côté frontend — même raison
4. **Toujours `fastify.register(cors)`** — sinon le frontend ne peut pas appeler l'API
5. **`IS NULL` et non `= NULL`** en SQL
6. **Requêtes paramétriques avec `?`** — jamais concaténer des strings SQL
7. **`query.get()`** pour un résultat, **`query.all()`** pour plusieurs
8. **`result.changes`** pour vérifier si la requête a affecté des lignes
9. **Commiter sur GitHub régulièrement** — c'est 3 points !
10. **Malus mauvaise qualité** peut aller jusqu'à -15 points — soigner l'organisation
