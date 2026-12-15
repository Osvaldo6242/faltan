// Paraguay: Ley 7544/2025 y decretos de 2026 publicados en la Gaceta Oficial (5508, 6215, 6280, 6601)
// más el Decreto 7285/2026 (feriado del 7 de diciembre, citado por la DNIT).
module.exports = ({ has, lacks, ok, H, D }) => {
  // ── 2026 ──
  has('py', 2026, '2026-01-01', 'ano-nuevo');
  has('py', 2026, '2026-03-02', 'heroes-de-la-patria'); lacks('py', 2026, '2026-03-01'); // Decreto 5508/2026
  has('py', 2026, '2026-04-02', 'jueves-santo'); has('py', 2026, '2026-04-03', 'viernes-santo');
  has('py', 2026, '2026-05-01', 'dia-de-los-trabajadores');
  has('py', 2026, '2026-05-14', 'independencia'); has('py', 2026, '2026-05-15', 'independencia-2');
  has('py', 2026, '2026-06-12', 'paz-del-chaco'); // viernes: no hubo decreto de traslado
  has('py', 2026, '2026-06-22', 'jura-de-la-constitucion'); lacks('py', 2026, '2026-06-20'); // Decreto 6215/2026
  has('py', 2026, '2026-06-30', 'feriado-30-junio-2026'); // Decreto 6280/2026
  has('py', 2026, '2026-08-15', 'fundacion-de-asuncion'); // sábado: no es móvil
  has('py', 2026, '2026-09-28', 'batalla-de-boqueron'); lacks('py', 2026, '2026-09-29'); // Decreto 6601/2026
  has('py', 2026, '2026-12-07', 'feriado-7-diciembre-2026'); // Decreto 7285/2026
  has('py', 2026, '2026-12-08', 'virgen-de-caacupe');
  has('py', 2026, '2026-12-25', 'navidad');
  // ── 2027: sin decretos todavía → fechas de la ley y aviso en los móviles ──
  has('py', 2027, '2027-03-01', 'heroes-de-la-patria'); // ya es lunes
  has('py', 2027, '2027-03-25', 'jueves-santo'); has('py', 2027, '2027-03-26', 'viernes-santo');
  has('py', 2027, '2027-05-14', 'independencia'); has('py', 2027, '2027-05-15', 'independencia-2');
  has('py', 2027, '2027-06-12', 'paz-del-chaco'); has('py', 2027, '2027-06-20', 'jura-de-la-constitucion');
  has('py', 2027, '2027-08-15', 'fundacion-de-asuncion'); has('py', 2027, '2027-09-29', 'batalla-de-boqueron');
  has('py', 2027, '2027-12-08', 'virgen-de-caacupe'); has('py', 2027, '2027-12-25', 'navidad');
  const C = H.COUNTRIES.py;
  for (const id of ['paz-del-chaco', 'jura-de-la-constitucion', 'batalla-de-boqueron']) ok(C.holidays.find((h) => h.id === id).pending[2027], `py: falta el aviso de 2027 en ${id}`);
  ok(C.pendingYear && C.pendingYear[2027], 'py: falta el aviso general de 2027');
  // ── El 20 de junio es feriado desde la Ley 7544/2025 (septiembre de 2025) ──
  lacks('py', 2025, '2025-06-20');
  has('py', 2025, '2025-12-26', 'feriado-26-diciembre-2025'); // Decreto 5040/2025
  // ── Como mucho tres feriados adicionales por año (Ley 7544/2025, art. 4) ──
  for (const y of [2025, 2026, 2027]) ok(H.getHolidays('py', y).filter((h) => h.type === 'especial').length <= 3, `py ${y}: más de tres feriados adicionales`);
};
