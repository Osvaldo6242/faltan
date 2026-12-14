// Fases de la Luna: algoritmo de Jean Meeus, "Astronomical Algorithms", cap. 49.
// Error típico menor a 2 minutos. Devuelve instantes en milisegundos UTC.
const rad = (d) => (d * Math.PI) / 180;
const PHASES = ['nueva', 'creciente', 'llena', 'menguante']; // 0, 0.25, 0.5, 0.75
const NAMES = { nueva: 'Luna nueva', creciente: 'Cuarto creciente', llena: 'Luna llena', menguante: 'Cuarto menguante' };
const EMOJI = { nueva: '🌑', creciente: '🌓', llena: '🌕', menguante: '🌗' };

function phaseJDE(k) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4);
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3);
  const s = Math.sin, c = Math.cos;
  const frac = ((k % 1) + 1) % 1;
  let corr;
  if (frac < 0.01 || frac > 0.99 || Math.abs(frac - 0.5) < 0.01) {
    const full = Math.abs(frac - 0.5) < 0.01;
    corr = (full ? -0.40614 : -0.4072) * s(Mp) + (full ? 0.17302 : 0.17241) * E * s(M) + (full ? 0.01614 : 0.01608) * s(2 * Mp) + (full ? 0.01043 : 0.01039) * s(2 * F)
      + (full ? 0.00734 : 0.00739) * E * s(Mp - M) - (full ? 0.00515 : 0.00514) * E * s(Mp + M) + (full ? 0.00209 : 0.00208) * E * E * s(2 * M)
      - 0.00111 * s(Mp - 2 * F) - 0.00057 * s(Mp + 2 * F) + 0.00056 * E * s(2 * Mp + M) - 0.00042 * s(3 * Mp) + 0.00042 * E * s(M + 2 * F)
      + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * Mp - M) - 0.00017 * s(O) - 0.00007 * s(Mp + 2 * M) + 0.00004 * s(2 * Mp - 2 * F)
      + 0.00004 * s(3 * M) + 0.00003 * s(Mp + M - 2 * F) + 0.00003 * s(2 * Mp + 2 * F) - 0.00003 * s(Mp + M + 2 * F) + 0.00003 * s(Mp - M + 2 * F)
      - 0.00002 * s(Mp - M - 2 * F) - 0.00002 * s(3 * Mp + M) + 0.00002 * s(4 * Mp);
  } else {
    corr = -0.62801 * s(Mp) + 0.17172 * E * s(M) - 0.01183 * E * s(Mp + M) + 0.00862 * s(2 * Mp) + 0.00804 * s(2 * F) + 0.00454 * E * s(Mp - M)
      + 0.00204 * E * E * s(2 * M) - 0.0018 * s(Mp - 2 * F) - 0.0007 * s(Mp + 2 * F) - 0.0004 * s(3 * Mp) - 0.00034 * E * s(2 * Mp - M)
      + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(Mp + 2 * M) + 0.00027 * E * s(2 * Mp + M) - 0.00017 * s(O)
      - 0.00005 * s(Mp - M - 2 * F) + 0.00004 * s(2 * Mp + 2 * F) - 0.00004 * s(Mp + M + 2 * F) + 0.00004 * s(Mp - 2 * M) + 0.00003 * s(Mp + M - 2 * F)
      + 0.00003 * s(3 * M) + 0.00002 * s(2 * Mp - 2 * F) + 0.00002 * s(Mp - M + 2 * F) - 0.00002 * s(3 * Mp + M);
    const W = 0.00306 - 0.00038 * E * c(M) + 0.00026 * c(Mp) - 0.00002 * c(Mp - M) + 0.00002 * c(Mp + M) + 0.00002 * c(2 * F);
    corr += frac < 0.5 ? W : -W;
  }
  const A = [
    [299.77, 0.107408, 0.000325], [251.88, 0.016321, 0.000165], [251.83, 26.651886, 0.000164], [349.42, 36.412478, 0.000126],
    [84.66, 18.206239, 0.00011], [141.74, 53.303771, 0.000062], [207.14, 2.453732, 0.00006], [154.84, 7.30686, 0.000056],
    [34.52, 27.261239, 0.000047], [207.19, 0.121824, 0.000042], [291.34, 1.844379, 0.00004], [161.72, 24.198154, 0.000037],
    [239.56, 25.513099, 0.000035], [331.55, 3.592518, 0.000023],
  ];
  let add = 0;
  A.forEach(([a, b, amp], i) => { add += amp * s(rad(a + b * k - (i === 0 ? 0.009173 * T2 : 0))); });
  return jde + corr + add;
}

// ΔT (TT − UT) aproximado para 2020-2040 (Espenak y Meeus, 2006): unos 69-75 s.
const deltaT = (y) => { const t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; };
const jdToMs = (jd) => (jd - 2440587.5) * 864e5;

// Todas las fases entre dos años (incluidos). [{ phase, ms }]
function phases(y1, y2 = y1) {
  const out = [];
  const k0 = Math.floor((y1 - 2000) * 12.3685) - 2;
  const k1 = Math.ceil((y2 + 1 - 2000) * 12.3685) + 2;
  for (let k = k0; k <= k1; k++) for (let q = 0; q < 4; q++) {
    const kk = k + q / 4;
    const jde = phaseJDE(kk);
    const y = 2000 + kk / 12.3685;
    const ms = jdToMs(jde) - deltaT(y) * 1000;
    const yr = new Date(ms).getUTCFullYear();
    if (yr >= y1 && yr <= y2) out.push({ phase: PHASES[q], ms: Math.round(ms / 60000) * 60000 });
  }
  return out.sort((a, b) => a.ms - b.ms);
}

// Nombres tradicionales (de origen norteamericano, muy usados en medios en español).
const FULL_NAMES = ['Luna del Lobo', 'Luna de Nieve', 'Luna de Gusano', 'Luna Rosa', 'Luna de Flores', 'Luna de Fresa', 'Luna del Ciervo', 'Luna del Esturión', 'Luna de la Cosecha', 'Luna del Cazador', 'Luna del Castor', 'Luna Fría'];

module.exports = { phases, phaseJDE, NAMES, EMOJI, FULL_NAMES, PHASES };
