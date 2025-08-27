const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const hash = await bcrypt.hash(password, 10);

  try {
    const { rows } = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email',
      [name, email, hash]
    );
    return res.status(201).json(rows[0]);
  } catch (e) {
    // 🔎 LOG DETALLADO para ver el motivo real del 500 (permisos, constraint, etc.)
    console.error('REGISTER_ERROR:', {
      code: e.code,
      message: e.message,
      detail: e.detail,
      table: e.table,
      schema: e.schema,
      constraint: e.constraint,
      where: e.where,
      stack: e.stack,
    });

    if (e.code === '23505') {
      return res.status(409).json({ error: 'Email ya registrado' });
    }
    return res.status(500).json({ error: 'Error al registrar' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'Credenciales' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Credenciales' });

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

module.exports = router;
