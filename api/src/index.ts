import Fastify from "fastify";
import cors from "@fastify/cors";
import db from "./database";
import { UserBody, User, Horaire } from "./types";

const fastify = Fastify();
fastify.register(cors);

// -------------------------------------------------------
// POST /user — Créer un compte
// Body: { login, password }
// Retourne: 201 si créé, 409 si login déjà pris, 500 si erreur
// -------------------------------------------------------
fastify.post("/user", (request, reply) => {
  const { login, password } = request.body as UserBody;

  if (!login || !password) {
    reply.code(400).send({ error: "Login et mot de passe requis" });
    return;
  }

  const check = db.prepare("SELECT id FROM user WHERE login = ?;");
  const existing = check.get(login);
  if (existing) {
    reply.code(409).send({ error: "Login déjà utilisé" });
    return;
  }

  const query = db.prepare("INSERT INTO user (login, password) VALUES (?, ?);");
  const result = query.run(login, password);

  result.changes > 0
    ? reply.code(201).send({ id: result.lastInsertRowid })
    : reply.code(500).send();
});

// -------------------------------------------------------
// POST /arrived — Enregistrer une arrivée
// Body: { login, password }
// Retourne: 201 si ok, 401 si mauvais identifiants,
//           409 si déjà une arrivée en cours, 500 si erreur
// -------------------------------------------------------
fastify.post("/arrived", (request, reply) => {
  const { login, password } = request.body as UserBody;

  const userQuery = db.prepare("SELECT * FROM user WHERE login = ? AND password = ?;");
  const user = userQuery.get(login, password) as User | undefined;

  if (!user) {
    reply.code(401).send({ error: "Identifiants incorrects" });
    return;
  }

  const checkQuery = db.prepare(
    "SELECT id FROM horaire WHERE user_id = ? AND departure IS NULL;"
  );
  const existing = checkQuery.get(user.id);

  if (existing) {
    reply.code(409).send({ error: "Vous avez déjà pointé votre arrivée" });
    return;
  }

  const now = new Date().toLocaleString("fr-FR");
  const insert = db.prepare(
    "INSERT INTO horaire (arrived, user_id) VALUES (?, ?);"
  );
  const result = insert.run(now, user.id);

  result.changes > 0
    ? reply.code(201).send()
    : reply.code(500).send();
});

// -------------------------------------------------------
// PUT /departure — Enregistrer un départ
// Body: { login, password }
// Retourne: 200 si ok, 401 si mauvais identifiants,
//           404 si pas d'arrivée en cours, 500 si erreur
// -------------------------------------------------------
fastify.put("/departure", (request, reply) => {
  const { login, password } = request.body as UserBody;

  const userQuery = db.prepare("SELECT * FROM user WHERE login = ? AND password = ?;");
  const user = userQuery.get(login, password) as User | undefined;

  if (!user) {
    reply.code(401).send({ error: "Identifiants incorrects" });
    return;
  }

  const checkQuery = db.prepare(
    "SELECT id FROM horaire WHERE user_id = ? AND departure IS NULL;"
  );
  const horaire = checkQuery.get(user.id) as Horaire | undefined;

  if (!horaire) {
    reply.code(404).send({ error: "Aucune arrivée enregistrée" });
    return;
  }

  const now = new Date().toLocaleString("fr-FR");
  const update = db.prepare(
    "UPDATE horaire SET departure = ? WHERE id = ?;"
  );
  const result = update.run(now, horaire.id);

  result.changes > 0
    ? reply.code(200).send()
    : reply.code(500).send();
});

// -------------------------------------------------------
// POST /schedule — Visualiser ses horaires
// Body: { login, password }
// Retourne: 200 + liste des horaires, 401 si mauvais identifiants
// -------------------------------------------------------
fastify.post("/schedule", (request, reply) => {
  const { login, password } = request.body as UserBody;

  const userQuery = db.prepare("SELECT * FROM user WHERE login = ? AND password = ?;");
  const user = userQuery.get(login, password) as User | undefined;

  if (!user) {
    reply.code(401).send({ error: "Identifiants incorrects" });
    return;
  }

  const query = db.prepare(
    "SELECT id, arrived, departure FROM horaire WHERE user_id = ? ORDER BY id DESC;"
  );
  const horaires = query.all(user.id);

  reply.code(200).send(horaires);
});

// --- Démarrage ---
fastify.listen({ port: 8080 }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("Serveur démarré sur http://localhost:8080");
});
