const express = require("express");
const { pool } = require("../db");

const router = express.Router();

router.get("/", async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, name FROM readers ORDER BY id"
  );
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, name FROM readers WHERE id = $1",
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

router.post("/", async (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });
  const { rows } = await pool.query(
    "INSERT INTO readers (name) VALUES ($1) RETURNING id, name",
    [name]
  );
  res.status(201).json(rows[0]);
});

router.put("/:id", async (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });
  const { rows } = await pool.query(
    "UPDATE readers SET name = $1 WHERE id = $2 RETURNING id, name",
    [name, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

router.delete("/:id", async (req, res) => {
  const r = await pool.query("DELETE FROM readers WHERE id = $1", [req.params.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

module.exports = router;
