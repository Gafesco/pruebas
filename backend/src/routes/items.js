const express = require('express');
const db = require('../db');
const requireAuth = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Create
router.post('/', async (req, res) => {
  const { title, description } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title requerido' });
  const { rows } = await db.query(
    'INSERT INTO items (user_id, title, description) VALUES ($1,$2,$3) RETURNING *',
    [req.user.id, title, description || null]
  );
  res.status(201).json(rows[0]);
});

// Read (list)
router.get('/', async (req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM items WHERE user_id=$1 ORDER BY id DESC',
    [req.user.id]
  );
  res.json(rows);
});

// Read (one)
router.get('/:id', async (req, res) => {
  const { rows } = await db.query('SELECT * FROM items WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'No encontrado' });
  res.json(item);
});

// Update
router.put('/:id', async (req, res) => {
  const { title, description } = req.body || {};
  const { rows } = await db.query(
    'UPDATE items SET title=COALESCE($1,title), description=COALESCE($2,description) WHERE id=$3 AND user_id=$4 RETURNING *',
    [title, description, req.params.id, req.user.id]
  );
  const item = rows[0];
  if (!item) return res.status(404).json({ error: 'No encontrado' });
  res.json(item);
});

// Delete
router.delete('/:id', async (req, res) => {
  const r = await db.query('DELETE FROM items WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'No encontrado' });
  res.status(204).send();
});

module.exports = router;
