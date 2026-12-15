// Uruguay: Decreto-Ley 14.977 (lista), Ley 16.805 con la Ley 17.414 (traslados) y Ley 12.590 art. 18 (feriados pagos).
// 2026 comprobado contra la lista de feriados 2026; 2027 sale de las reglas de la ley (no hay decretos anuales).
module.exports = ({ has, lacks, ok, H, D }) => {
  // ── 2026 ──
  has('uy', 2026, '2026-01-01', 'ano-nuevo');
  has('uy', 2026, '2026-01-06', 'dia-de-reyes'); // martes: no se traslada
  has('uy', 2026, '2026-02-16', 'carnaval'); has('uy', 2026, '2026-02-17', 'carnaval-martes');
  has('uy', 2026, '2026-03-30', 'semana-de-turismo'); has('uy', 2026, '2026-04-03', 'semana-de-turismo-5');
  has('uy', 2026, '2026-04-19', 'desembarco-de-los-33'); // domingo: queda en su día
  has('uy', 2026, '2026-05-01', 'dia-de-los-trabajadores');
  has('uy', 2026, '2026-05-18', 'batalla-de-las-piedras'); // lunes
  has('uy', 2026, '2026-06-19', 'natalicio-de-artigas'); lacks('uy', 2026, '2026-06-22'); // viernes: exceptuado por la Ley 17.414
  has('uy', 2026, '2026-07-18', 'jura-de-la-constitucion'); // sábado: no se traslada
  has('uy', 2026, '2026-08-25', 'declaratoria-de-la-independencia'); lacks('uy', 2026, '2026-08-24'); // martes: no se traslada
  has('uy', 2026, '2026-10-12', 'diversidad-cultural');
  has('uy', 2026, '2026-11-02', 'dia-de-los-difuntos');
  has('uy', 2026, '2026-12-25', 'navidad');
  // ── 2027 ──
  has('uy', 2027, '2027-01-06', 'dia-de-reyes'); // miércoles: no se traslada
  has('uy', 2027, '2027-02-08', 'carnaval'); has('uy', 2027, '2027-02-09', 'carnaval-martes');
  has('uy', 2027, '2027-03-22', 'semana-de-turismo'); has('uy', 2027, '2027-03-26', 'semana-de-turismo-5');
  has('uy', 2027, '2027-04-19', 'desembarco-de-los-33'); // lunes
  has('uy', 2027, '2027-05-17', 'batalla-de-las-piedras'); lacks('uy', 2027, '2027-05-18'); // martes → lunes anterior
  has('uy', 2027, '2027-07-18', 'jura-de-la-constitucion'); lacks('uy', 2027, '2027-07-19'); // domingo: no pasa al lunes
  has('uy', 2027, '2027-08-25', 'declaratoria-de-la-independencia'); // miércoles: no se traslada
  has('uy', 2027, '2027-10-11', 'diversidad-cultural'); lacks('uy', 2027, '2027-10-12'); // martes → lunes anterior
  has('uy', 2027, '2027-11-02', 'dia-de-los-difuntos'); // martes: no se traslada
  // ── Reglas de traslado en otros años (jueves o viernes → lunes siguiente) ──
  has('uy', 2024, '2024-04-22', 'desembarco-de-los-33'); // viernes 19 → lunes 22
  has('uy', 2028, '2028-05-22', 'batalla-de-las-piedras'); // jueves 18 → lunes 22
  has('uy', 2028, '2028-04-17', 'desembarco-de-los-33'); // miércoles 19 → lunes 17
  // ── Sólo cinco feriados no laborables pagos; el resto son laborables ──
  for (const y of [2026, 2027]) {
    const l = H.getHolidays('uy', y);
    ok(l.filter((h) => h.type === 'feriado').map((h) => h.date.slice(5)).join(',') === '01-01,05-01,07-18,08-25,12-25', `uy ${y}: los feriados pagos deben ser 1/1, 1/5, 18/7, 25/8 y 25/12`);
    ok(l.filter((h) => h.id.startsWith('semana-de-turismo')).length === 5, `uy ${y}: la Semana de Turismo debe tener 5 días hábiles`);
  }
};
