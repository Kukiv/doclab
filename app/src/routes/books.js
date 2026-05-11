const express = require("express");
const { pool } = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
  const { author, title, genre } = req.query;
  const conditions = [];
  const values = [];
  let i = 1;

  if (author) {
    conditions.push(`author ILIKE $${i++}`);
    values.push(`%${author}%`);
  }
  if (title) {
    conditions.push(`title ILIKE $${i++}`);
    values.push(`%${title}%`);
  }
  if (genre) {
    conditions.push(`genre ILIKE $${i++}`);
    values.push(`%${genre}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query(
    `SELECT id, title, author, genre FROM books ${where} ORDER BY id`,
    values
  );
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, title, author, genre FROM books WHERE id = $1",
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

router.post("/", async (req, res) => {
  const { title, author, genre } = req.body || {};
  if (!title || !author || !genre) {
    return res.status(400).json({ error: "title, author, genre required" });
  }
  const { rows } = await pool.query(
    "INSERT INTO books (title, author, genre) VALUES ($1, $2, $3) RETURNING id, title, author, genre",
    [title, author, genre]
  );
  res.status(201).json(rows[0]);
});

router.put("/:id", async (req, res) => {
  const { title, author, genre } = req.body || {};
  if (!title || !author || !genre) {
    return res.status(400).json({ error: "title, author, genre required" });
  }
  const { rows } = await pool.query(
    "UPDATE books SET title = $1, author = $2, genre = $3 WHERE id = $4 RETURNING id, title, author, genre",
    [title, author, genre, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

router.delete("/:id", async (req, res) => {
  const r = await pool.query("DELETE FROM books WHERE id = $1", [req.params.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

module.exports = router;
