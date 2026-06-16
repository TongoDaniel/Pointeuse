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
