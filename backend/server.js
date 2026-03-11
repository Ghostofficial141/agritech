/**
 * AgriShield – Express Server
 * File: backend/server.js
 *
 * Start:  node server.js
 *   or    npm run dev   (nodemon)
 *
 * Serves:
 *   • Static frontend from  ../frontend/
 *   • REST API under        /api/*
 */

const express = require('express');
const path    = require('path');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ── Middleware ──────────────────────────────────── */
app.use(cors());                          // Allow cross-origin requests during dev
app.use(express.json());                  // Parse JSON request bodies

/* ── Serve Frontend ──────────────────────────────── */
const FRONTEND = path.join(__dirname, '../frontend');
app.use(express.static(FRONTEND));        // Loads HTML / CSS / JS from frontend/

/* ── API Routes ──────────────────────────────────── */
const farmsRoute      = require('./routes/farms');
const weatherRoute    = require('./routes/weather');
const predictionRoute = require('./routes/prediction');

app.use('/api/farms',   farmsRoute);
app.use('/api/weather', weatherRoute);
app.use('/api/stats',   weatherRoute);    // /api/stats is handled inside weather.js
app.use('/api/predict', predictionRoute);

/* ── 404 fallback → send index.html (SPA-friendly) ─ */
app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND, 'index.html'));
});

/* ── Start ───────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`\n  AgriShield server running → http://localhost:${PORT}\n`);
  console.log('  Available API endpoints:');
  console.log('    GET  /api/farms');
  console.log('    GET  /api/farms/:name');
  console.log('    GET  /api/weather');
  console.log('    GET  /api/stats');
  console.log('    POST /api/predict\n');
});
