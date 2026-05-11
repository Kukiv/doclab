const express = require("express");
const { pool } = require("../db");

const router = express.Router();

router.get("/", async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT l.id, l.book_id, l.reader_id,
            b.title AS book_title, r.name AS reader_name
     FROM loans l
     JOIN books b ON b.id = l.book_id
     JOIN readers r ON r.id = l.reader_id
     ORDER BY l.id`
  );
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const { rows } = await pool.query(
    `SELECT l.id, l.book_id, l.reader_id,
            b.title AS book_title, r.name AS reader_name
     FROM loans l
     JOIN books b ON b.id = l.book_id
     JOIN readers r ON r.id = l.reader_id
     WHERE l.id = $1`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

router.post("/", async (req, res) => {
  const { book_id, reader_id } = req.body || {};
  if (book_id == null || reader_id == null) {
    return res.status(400).json({ error: "book_id, reader_id required" });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO loans (book_id, reader_id) VALUES ($1, $2)
       RETURNING id, book_id, reader_id`,
      [book_id, reader_id]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === "23505") {
      return res.status(409).json({ error: "book already on loan" });
    }
    if (e.code === "23503") {
      return res.status(400).json({ error: "invalid book_id or reader_id" });
    }
    throw e;
  }
});

router.delete("/:id", async (req, res) => {
  const r = await pool.query("DELETE FROM loans WHERE id = $1", [req.params.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: "not found" });
  res.status(204).send();
});

module.exports = router;
