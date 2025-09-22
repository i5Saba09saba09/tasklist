import fs from "fs";
import bcrypt from "bcrypt";
import "dotenv/config";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const schema = fs.readFileSync("./schema.sql", "utf8");
  await pool.query(schema);

  const username = "demo";
  const password = "demo123";
  const hash = await bcrypt.hash(password, 10);

  const { rows: userRows } = await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET username = EXCLUDED.username
     RETURNING id, username;`,
    [username, hash]
  );

  const userId = userRows[0].id;

  await pool.query("DELETE FROM tasks WHERE user_id = $1;", [userId]);

  await pool.query(
    `INSERT INTO tasks (user_id, title, done) VALUES
      ($1, 'Ship MVP', false),
      ($1, 'Write docs', true),
      ($1, 'Polish UI', false);`,
    [userId]
  );

  console.log("Seeded. Login with:", { username, password });
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
