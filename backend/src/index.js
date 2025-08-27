const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (_, res) => res.send('API OK'));

// Health DB (muestra el usuario y base actual)
const db = require('./db');
app.get('/health/db', async (_, res) => {
  try {
    const r = await db.query('SELECT current_user, current_database()');
    res.json(r.rows[0]); // { current_user: 'app_user', current_database: 'app_db' }
  } catch (e) {
    console.error('DB_HEALTH_ERROR', e);
    res.status(500).json({ error: 'db' });
  }
});

app.use('/auth', require('./routes/auth'));
app.use('/items', require('./routes/items'));

// Exporta app para tests y arranca solo si es el proceso principal
if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
}
module.exports = app;
