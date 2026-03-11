/**
 * AgriShield – Weather Chart (Chart.js)
 * File: frontend/js/charts.js
 *
 * Renders:
 *   1. Weather Trends line chart  (#weatherChart)
 *   2. Risk Distribution donut chart (#donutChart)
 *
 * Data is fetched from the backend API:
 *   GET /api/weather   → returns 6-month rainfall & temperature
 *   GET /api/stats     → returns risk counts (low / medium / high)
 */

/* ── WEATHER LINE CHART ──────────────────────────── */
(function () {
  /**
   * Fetch weather data from backend, fall back to static data if
   * the server is not running (pure-frontend mode).
   */
  async function loadWeatherChart() {
    let labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let rainfall    = [52, 38, 70, 110, 145, 190];
    let temperature = [24, 26, 29, 33,  36,  34];

    try {
      const res = await fetch('/api/weather');
      if (res.ok) {
        const data = await res.json();
        labels      = data.labels      || labels;
        rainfall    = data.rainfall    || rainfall;
        temperature = data.temperature || temperature;
      }
    } catch (e) {
      // Backend not running – use static fallback above
      console.info('[charts.js] Using static weather data (backend offline).');
    }

    const ctx = document.getElementById('weatherChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Rainfall (mm)',
            data: rainfall,
            borderColor: '#42a5f5',
            backgroundColor: 'rgba(66,165,245,.08)',
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: '#42a5f5',
            tension: .35,
            fill: true,
          },
          {
            label: 'Temperature (°C)',
            data: temperature,
            borderColor: '#ffa726',
            backgroundColor: 'rgba(255,167,38,.06)',
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: '#ffa726',
            tension: .35,
            fill: true,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: '#eee' }, ticks: { font: { size: 11 } } },
          y: { grid: { color: '#eee' }, ticks: { font: { size: 11 } } }
        }
      }
    });
  }

  loadWeatherChart();
})();


/* ── DONUT CHART ─────────────────────────────────── */
(function () {
  /**
   * Fetch risk stats from backend, fall back to static counts.
   * GET /api/stats → { low: 9478, medium: 2130, high: 842 }
   */
  async function loadDonutChart() {
    let low = 9478, medium = 2130, high = 842;

    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        low    = data.low    ?? low;
        medium = data.medium ?? medium;
        high   = data.high   ?? high;
      }
    } catch (e) {
      console.info('[charts.js] Using static risk stats (backend offline).');
    }

    const ctx = document.getElementById('donutChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [low, medium, high],
          backgroundColor: ['#4caf50', '#ffa726', '#ef5350'],
          borderWidth: 2,
          borderColor: '#fff',
          hoverOffset: 6,
        }]
      },
      options: {
        cutout: '72%',
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const labels = ['Low Risk', 'Medium Risk', 'High Risk'];
                return ` ${labels[ctx.dataIndex]}: ${ctx.raw.toLocaleString()}`;
              }
            }
          }
        },
      }
    });
  }

  loadDonutChart();
})();
