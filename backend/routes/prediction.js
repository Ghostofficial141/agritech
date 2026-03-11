/**
 * AgriShield – Prediction API Route
 * File: backend/routes/prediction.js
 *
 * Routes:
 *   POST /api/predict
 *     Body:    { rainfall: number, temp: number, humidity: number, crop: string }
 *     Returns: { level: string, cls: string, advice: string, score: number }
 *
 * This is where you would swap in a real ML model later.
 * For now it runs the same rule-based algorithm as the frontend fallback.
 */

const express = require('express');
const router  = express.Router();

/* POST /api/predict */
router.post('/', (req, res) => {
  const { rainfall, temp, humidity, crop } = req.body;

  /* --- Input validation --------------------------------------- */
  if (
    typeof rainfall !== 'number' ||
    typeof temp     !== 'number' ||
    typeof humidity !== 'number' ||
    typeof crop     !== 'string'
  ) {
    return res.status(400).json({
      error: 'Invalid input. Provide rainfall (number), temp (number), humidity (number), crop (string).'
    });
  }

  /* --- Rule-based scoring (replace with ML model here) -------- */
  let score = 0;

  if (rainfall < 350)  score += 2;
  else if (rainfall > 700) score += 1;

  if (temp > 34) score += 2;
  else if (temp < 20) score += 1;

  if (humidity < 40) score += 1;
  if (humidity > 85) score += 1;

  if (['Cotton', 'Wheat'].includes(crop) && temp > 32) score += 1;

  /* --- Map score to risk level -------------------------------- */
  let level, cls, advice;

  if (score >= 4) {
    level  = 'HIGH RISK';
    cls    = 'high';
    advice = 'Immediate intervention recommended. Likely drought stress or heat damage.';
  } else if (score >= 2) {
    level  = 'MEDIUM RISK';
    cls    = 'medium';
    advice = 'Monitor closely. Consider irrigation scheduling adjustments.';
  } else {
    level  = 'LOW RISK';
    cls    = 'low';
    advice = 'Conditions appear favourable. Routine monitoring sufficient.';
  }

  res.json({ level, cls, advice, score });
});

module.exports = router;
