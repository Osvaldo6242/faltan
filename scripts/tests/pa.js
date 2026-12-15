// Panamá: Código de Trabajo, arts. 46 y 47 (Ley 28 de 2015 y Ley 291 de 2022).
// Sólo se mueve al lunes lo que cae en domingo; el 28 de noviembre ya no se traslada.
module.exports = ({ has, lacks, ok, H, D }) => {
  // 2026
  has('pa', 2026, '2026-01-01', 'ano-nuevo');
  has('pa', 2026, '2026-01-09', 'dia-de-los-martires');
  has('pa', 2026, '2026-02-17', 'martes-de-carnaval');
  has('pa', 2026, '2026-04-03', 'viernes-santo');
  has('pa', 2026, '2026-05-01', 'dia-del-trabajo');
  has('pa', 2026, '2026-11-03', 'separacion-de-colombia');
  has('pa', 2026, '2026-11-04', 'dia-de-los-simbolos-patrios'); // Decreto Ejecutivo 27 de 2026, sólo sector público
  has('pa', 2026, '2026-11-05', 'dia-de-colon');
  has('pa', 2026, '2026-11-10', 'grito-de-la-villa');
  has('pa', 2026, '2026-11-28', 'independencia-de-espana'); // sábado: no se mueve
  has('pa', 2026, '2026-12-08', 'dia-de-las-madres');
  has('pa', 2026, '2026-12-21', 'duelo-20-de-diciembre'); // 20 de diciembre cae en domingo
  has('pa', 2026, '2026-12-25', 'navidad');
  lacks('pa', 2026, '2026-12-20');
  lacks('pa', 2026, '2026-11-30'); // sin traslado del 28 de noviembre (derogado en 2015)
  lacks('pa', 2026, '2026-02-16'); // lunes de Carnaval no es feriado
  lacks('pa', 2026, '2026-04-02'); // Jueves Santo no es feriado
  ok(H.getHolidays('pa', 2026).find((h) => h.date === '2026-11-04').type === 'no-laborable', 'pa 2026: el 4 de noviembre es no laborable, no feriado');

  // 2027
  has('pa', 2027, '2027-01-01', 'ano-nuevo');
  has('pa', 2027, '2027-01-09', 'dia-de-los-martires'); // sábado
  has('pa', 2027, '2027-02-09', 'martes-de-carnaval');
  has('pa', 2027, '2027-03-26', 'viernes-santo');
  has('pa', 2027, '2027-05-01', 'dia-del-trabajo'); // sábado
  has('pa', 2027, '2027-11-03', 'separacion-de-colombia');
  has('pa', 2027, '2027-11-05', 'dia-de-colon');
  has('pa', 2027, '2027-11-10', 'grito-de-la-villa');
  has('pa', 2027, '2027-11-29', 'independencia-de-espana'); // 28 de noviembre cae en domingo
  has('pa', 2027, '2027-12-08', 'dia-de-las-madres');
  has('pa', 2027, '2027-12-20', 'duelo-20-de-diciembre');
  has('pa', 2027, '2027-12-25', 'navidad');
  lacks('pa', 2027, '2027-11-04'); // sin decreto todavía
  lacks('pa', 2027, '2027-11-28');
  lacks('pa', 2027, '2027-01-11');

  // 2025 y 2028
  has('pa', 2025, '2025-03-04', 'martes-de-carnaval');
  has('pa', 2025, '2025-12-20', 'duelo-20-de-diciembre'); // sábado
  has('pa', 2028, '2028-01-10', 'dia-de-los-martires'); // 9 de enero cae en domingo
  has('pa', 2028, '2028-02-29', 'martes-de-carnaval');
  lacks('pa', 2028, '2028-01-09');

  // 12 días de descanso obligatorio por año en todo el país
  for (const y of [2025, 2026, 2027, 2028]) {
    const n = H.getHolidays('pa', y).filter((h) => h.type === 'feriado').length;
    ok(n === 12, `pa ${y}: se esperaban 12 feriados y hay ${n}`);
  }
};
