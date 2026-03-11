/**
 * AgriShield – Farms API Route
 * File: backend/routes/farms.js
 *
 * Routes:
 *   GET  /api/farms        → list all farms
 *   GET  /api/farms/:name  → get one farm by name
 */

const express  = require('express');
const path     = require('path');
const fs       = require('fs');

const router   = express.Router();
const DATA_FILE = path.join(__dirname, '../data/farms.json');

/* Utility: read farms from JSON file */
function readFarms() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

/* GET /api/farms */
router.get('/', (req, res) => {
  try {
    const farms = readFarms();
    res.json(farms);
  } catch (err) {
    console.error('[farms.js] Error reading data:', err.message);
    res.status(500).json({ error: 'Failed to read farm data' });
  }
});

/* GET /api/farms/:name  (URL-encoded name) */
router.get('/:name', (req, res) => {
  try {
    const farms = readFarms();
    const target = decodeURIComponent(req.params.name).toLowerCase();
    const farm   = farms.find(f => f.name.toLowerCase().includes(target));
    if (!farm) return res.status(404).json({ error: 'Farm not found' });
    res.json(farm);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read farm data' });
  }
});

module.exports = router;
