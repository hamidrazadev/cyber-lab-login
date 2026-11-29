import Database from "better-sqlite3";
import path from "node:path";
import { hashPassword } from "./auth";

const g = globalThis as unknown as { _db?: Database.Database };

// DUMMY DATA ONLY. Never put real passwords in this project.
const SEED = [
  { username: "admin", password: "Admin@123" },
  { username: "alice", password: "Alice#2026" },
];

export function getDb() {
  if (g._db) return g._db;
  const db = new Database(path.join(process.cwd(), "lab.db"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS users_v1 (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT);
    CREATE TABLE IF NOT EXISTS users_v2 (id INTEGER PRIMARY KEY, username TEXT UNIQUE, salt TEXT, hash TEXT);
    CREATE TABLE IF NOT EXISTS comments_v1 (id INTEGER PRIMARY KEY, body TEXT);
    CREATE TABLE IF NOT EXISTS comments_v2 (id INTEGER PRIMARY KEY, body TEXT);
  `);
  const count = db.prepare("SELECT COUNT(*) AS n FROM users_v1").get() as { n: number };
  if (count.n === 0) {
    const v1 = db.prepare("INSERT INTO users_v1 (username, password) VALUES (?, ?)");
    const v2 = db.prepare("INSERT INTO users_v2 (username, salt, hash) VALUES (?, ?, ?)");
    for (const u of SEED) {
      v1.run(u.username, u.password); // v1 stores plain text (insecure on purpose)
      const { salt, hash } = hashPassword(u.password);
      v2.run(u.username, salt, hash); // v2 stores salt + hash
    }
  }
  g._db = db;
  return db;
}
