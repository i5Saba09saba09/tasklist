import express from "express";
import cors from "cors";
import "dotenv/config";
import usersRouter from "./routes/users.js";
import tasksRouter from "./routes/tasks.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => res.json({ ok: true }));
app.use("/users", usersRouter);
app.use("/tasks", tasksRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
