import express from "express";
import { query } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// í´’ POST /tasks  (title, done)
router.post("/", requireAuth, async (req, res) => {
  const { title, done } = req.body || {};
  if (typeof title !== "string" || typeof done !== "boolean") {
    return res.status(400).json({ error: "title (string) and done (boolean) required" });
  }
  const { rows } = await query(
    "INSERT INTO tasks (user_id, title, done) VALUES ($1,$2,$3) RETURNING *;",
    [req.user.id, title, done]
  );
  res.status(201).json(rows[0]);
});

// í´’ GET /tasks
router.get("/", requireAuth, async (req, res) => {
  const { rows } = await query(
    "SELECT * FROM tasks WHERE user_id = $1 ORDER BY id;",
    [req.user.id]
  );
  res.json(rows);
});

// í´’ PUT /tasks/:id  (title, done)
router.put("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { title, done } = req.body || {};
  if (typeof title !== "string" || typeof done !== "boolean") {
    return res.status(400).json({ error: "title (string) and done (boolean) required" });
  }

  const { rows: ownerRows } = await query("SELECT user_id FROM tasks WHERE id = $1;", [id]);
  const row = ownerRows[0];
  if (!row) return res.status(404).json({ error: "task not found" });
  if (row.user_id !== req.user.id) return res.status(403).json({ error: "forbidden" });

  const { rows } = await query(
    "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *;",
    [title, done, id]
  );
  res.json(rows[0]);
});

// í´’ DELETE /tasks/:id
router.delete("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);

  const { rows: ownerRows } = await query("SELECT user_id FROM tasks WHERE id = $1;", [id]);
  const row = ownerRows[0];
  if (!row) return res.status(404).json({ error: "task not found" });
  if (row.user_id !== req.user.id) return res.status(403).json({ error: "forbidden" });

  await query("DELETE FROM tasks WHERE id = $1;", [id]);
  res.json({ success: true });
});

export default router;
