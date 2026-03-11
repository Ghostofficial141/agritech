/**
 * AgriShield – Farm Map (Leaflet.js)
 * File: frontend/js/map.js
 *
 * Renders an interactive OpenStreetMap with colour-coded risk markers
 * for each farm in Maharashtra.
 *
 * Data source:
 *   GET /api/farms  → returns array of farm objects (see schema below)
 *   Falls back to hardcoded data when backend is offline.
 *
 * Farm object schema:
 * {
 *   lat:  number,   // latitude
 *   lng:  number,   // longitude
 *   risk: 'high' | 'medium' | 'low',
 *   name: string,   // e.g. "Farm A – Nashik"
 *   crop: string,
 *   rain: number,   // rainfall in mm
 *   temp: number,   // temperature in °C
 *   area: string    // e.g. "12 acres"
 * }
 */

(function () {

  /* ── Static fallback data (used when backend is offline) ─── */
  const STATIC_FARMS = [
    { lat:20.0059, lng:73.7898, risk:'high',   name:'Farm A – Nashik',     crop:'Cotton',    rain:310, temp:36, area:'12 acres' },
    { lat:18.5204, lng:73.8567, risk:'medium', name:'Farm B – Pune',       crop:'Sugarcane', rain:480, temp:29, area:'8 acres'  },
    { lat:17.6805, lng:74.0183, risk:'low',    name:'Farm C – Satara',     crop:'Rice',      rain:650, temp:27, area:'15 acres' },
    { lat:16.7050, lng:74.2433, risk:'low',    name:'Farm D – Kolhapur',   crop:'Wheat',     rain:710, temp:26, area:'20 acres' },
    { lat:19.8762, lng:75.3433, risk:'high',   name:'Farm E – Aurangabad', crop:'Cotton',    rain:270, temp:38, area:'10 acres' },
    { lat:17.6868, lng:75.9064, risk:'medium', name:'Farm F – Solapur',    crop:'Soybean',   rain:390, temp:32, area:'18 acres' },
    { lat:18.2428, lng:73.1292, risk:'low',    name:'Farm G – Raigad',     crop:'Rice',      rain:820, temp:28, area:'9 acres'  },
    { lat:21.0077, lng:75.5626, risk:'low',    name:'Farm H – Jalgaon',    crop:'Maize',     rain:520, temp:30, area:'14 acres' },
    { lat:19.2183, lng:77.3910, risk:'high',   name:'Farm I – Nanded',     crop:'Cotton',    rain:295, temp:37, area:'11 acres' },
    { lat:20.9320, lng:74.7749, risk:'medium', name:'Farm J – Dhule',      crop:'Onion',     rain:340, temp:33, area:'7 acres'  },
    { lat:19.9975, lng:76.6124, risk:'low',    name:'Farm K – Parbhani',   crop:'Soybean',   rain:580, temp:28, area:'16 acres' },
    { lat:18.0000, lng:76.5000, risk:'medium', name:'Farm L – Latur',      crop:'Tur Dal',   rain:420, temp:31, area:'13 acres' },
  ];

  const COLOR_MAP  = { high:'#ef5350', medium:'#ffa726', low:'#4caf50' };
  const RISK_LABEL = { high:'High Risk', medium:'Medium Risk', low:'Low Risk' };

  /* ── Initialise Leaflet map ──────────────────────── */
  const map = L.map('farmMap', {
    center: [19.2, 75.5],
    zoom: 7,
    zoomControl: true,
    attributionControl: true,
    minZoom: 5,
  });

  /* OpenStreetMap tiles */
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(map);

  /* ── Render farms on map ─────────────────────────── */
  function renderFarms(farms) {
    farms.forEach(f => {
      const color  = COLOR_MAP[f.risk]  || '#9e9e9e';
      const label  = RISK_LABEL[f.risk] || 'Unknown';

      const circle = L.circleMarker([f.lat, f.lng], {
        radius: 11,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.88,
      }).addTo(map);

      /* Hover tooltip */
      circle.bindTooltip(
        `<strong>${f.name}</strong><br>Crop: ${f.crop} | ${label}`,
        { sticky: true, direction: 'top', offset: [0, -8] }
      );

      /* Click popup */
      circle.bindPopup(`
        <strong>${f.name}</strong><br>
        <span class="risk-badge ${f.risk}">${label}</span><br><br>
        🌾 Crop: <b>${f.crop}</b> &nbsp;|&nbsp; 📐 Area: <b>${f.area}</b><br>
        🌧 Rainfall: <b>${f.rain} mm</b> &nbsp;|&nbsp; 🌡 Temp: <b>${f.temp} °C</b>
      `, { maxWidth: 220 });
    });

    /* Auto-fit bounds to show all markers */
    if (farms.length) {
      const bounds = L.latLngBounds(farms.map(f => [f.lat, f.lng]));
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }

  /* ── Fetch from API or fall back to static data ─── */
  async function loadFarms() {
    try {
      const res = await fetch('/api/farms');
      if (res.ok) {
        const farms = await res.json();
        renderFarms(farms);
        return;
      }
    } catch (e) {
      console.info('[map.js] Using static farm data (backend offline).');
    }
    renderFarms(STATIC_FARMS);
  }

  loadFarms();

})();
