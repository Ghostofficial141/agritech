/**
 * AgriShield – Weather API Route
 * File: backend/routes/weather.js
 *
 * Routes:
 *   GET /api/weather  → returns 6-month labels, rainfall[], temperature[]
 *   GET /api/stats    → returns aggregate risk counts { low, medium, high, total }
 */

const express  = require('express');
const path     = require('path');
const fs       = require('fs');

const router   = express.Router();
const WEATHER_FILE = path.join(__dirname, '../data/weather.json');
const FARMS_FILE   = path.join(__dirname, '../data/farms.json');

/* GET /api/weather */
router.get('/', (req, res) => {
  try {
    const raw  = fs.readFileSync(WEATHER_FILE, 'utf8');
    const data = JSON.parse(raw);
    res.json(data);
  } catch (err) {
    console.error('[weather.js] Error reading weather data:', err.message);
    res.status(500).json({ error: 'Failed to read weather data' });
  }
});

/* GET /api/stats  – derived from farms data */
router.get('/stats', (req, res) => {
  try {
    const farms = JSON.parse(fs.readFileSync(FARMS_FILE, 'utf8'));
    const counts = farms.reduce(
      (acc, f) => { acc[f.risk] = (acc[f.risk] || 0) + 1; return acc; },
      {}
    );
    res.json({
      low:    counts.low    || 0,
      medium: counts.medium || 0,
      high:   counts.high   || 0,
      total:  farms.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute stats' });
  }
});

module.exports = router;
