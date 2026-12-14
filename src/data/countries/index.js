// ─────────────────────────────────────────────────────────────
//  PAÍSES Y SUS FERIADOS
//  Cada feriado es una REGLA (función del año), así el sitio calcula
//  solo 2026, 2027, 2028… Los decretos de un año concreto (puentes
//  turísticos, elecciones, cambios puntuales) van en `extras` / `remove`.
//
//  type:
//    feriado      → descanso obligatorio nacional con goce de sueldo
//    no-laborable → día que el empleador decide si se trabaja (o descanso
//                   sólo para el sector público / bancos / escuelas)
//    regional     → festivo sólo en una comunidad (España)
//    especial     → feriado puntual (elecciones, ley especial)
//    observancia  → fecha muy celebrada que NO es día de descanso
// ─────────────────────────────────────────────────────────────
// Carga todos los archivos de país (dos letras: mx.js, co.js…). Los países activos y su orden
// se eligen en site.config.js → countries.
const fs = require('fs');
const path = require('path');
const out = {};
for (const f of fs.readdirSync(__dirname).filter((f) => /^[a-z]{2}\.js$/.test(f)).sort()) out[f.slice(0, 2)] = require(path.join(__dirname, f));
module.exports = out;
