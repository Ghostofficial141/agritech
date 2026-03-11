/**
 * AgriShield – AI Risk Prediction Logic
 * File: frontend/js/prediction.js
 *
 * Reads form inputs and either:
 *   A) POSTs to POST /api/predict (when backend is running), or
 *   B) Runs a local rule-based scoring algorithm as fallback.
 *
 * POST /api/predict  body:  { rainfall, temp, humidity, crop }
 *                    response: { level: 'HIGH RISK'|'MEDIUM RISK'|'LOW RISK',
 *                                cls:   'high'|'medium'|'low',
 *                                advice: string }
 */

/**
 * Called by the "Predict Risk" button (onclick="predictRisk()").
 * Shows a loading spinner, calls API or local fallback, then displays result.
 */
async function predictRisk() {
  const box = document.getElementById('predBox');

  /* Show loading spinner */
  box.innerHTML = `
    <div class="pred-title">Prediction Result</div>
    <svg class="pred-spinning" width="22" height="22" viewBox="0 0 24 24"
         fill="none" stroke="#757575" stroke-width="2.5">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83
               M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
    </svg>
    <div class="pred-body">Analyzing…</div>
  `;

  /* Read form values */
  const rainfall = +document.getElementById('rainfall').value;
  const temp     = +document.getElementById('temp').value;
  const humidity = +document.getElementById('humidity').value;
  const crop     = document.getElementById('cropType').value;

  let result;

  /* ── Try backend first ───────────────────────────── */
  try {
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rainfall, temp, humidity, crop }),
    });
    if (res.ok) {
      result = await res.json();
    }
  } catch (e) {
    console.info('[prediction.js] Backend offline – using local scoring.');
  }

  /* ── Local fallback scoring ──────────────────────── */
  if (!result) {
    result = localPredict({ rainfall, temp, humidity, crop });
  }

  /* Small artificial delay so the spinner is visible */
  await new Promise(r => setTimeout(r, 800));

  /* ── Render result ───────────────────────────────── */
  box.innerHTML = `
    <div class="pred-title">Prediction Result</div>
    <div class="pred-result ${result.cls}">${result.level}</div>
    <div class="pred-detail">${result.advice}</div>
  `;
}

/**
 * Rule-based local prediction (no backend needed).
 * Returns { level, cls, advice }.
 */
function localPredict({ rainfall, temp, humidity, crop }) {
  let score = 0;

  if (rainfall < 350)  score += 2;
  else if (rainfall > 700) score += 1;

  if (temp > 34) score += 2;
  else if (temp < 20) score += 1;

  if (humidity < 40) score += 1;
  if (humidity > 85) score += 1;

  if (['Cotton', 'Wheat'].includes(crop) && temp > 32) score += 1;

  if (score >= 4) {
    return {
      level: 'HIGH RISK', cls: 'high',
      advice: 'Immediate intervention recommended. Likely drought stress or heat damage.',
    };
  } else if (score >= 2) {
    return {
      level: 'MEDIUM RISK', cls: 'medium',
      advice: 'Monitor closely. Consider irrigation scheduling adjustments.',
    };
  } else {
    return {
      level: 'LOW RISK', cls: 'low',
      advice: 'Conditions appear favourable. Routine monitoring sufficient.',
    };
  }
}
