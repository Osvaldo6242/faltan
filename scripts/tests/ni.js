// Nicaragua: Código del Trabajo art. 66 (texto de la Ley 1272, La Gaceta 11 del 20/01/2026), art. 67 (Managua)
// y comunicado del MITRAB del lunes 20 de julio de 2026 (reposición del domingo 19, art. 68).
module.exports = ({ has, lacks, ok, H, D }) => {
  // 2026
  has('ni', 2026, '2026-01-01', 'ano-nuevo');
  lacks('ni', 2026, '2026-01-18'); // la Ley 1272 entró en vigor el 20 de enero de 2026
  has('ni', 2026, '2026-02-02', 'reconciliacion-y-paz'); has('ni', 2026, '2026-02-21', 'augusto-c-sandino');
  has('ni', 2026, '2026-04-02', 'jueves-santo'); has('ni', 2026, '2026-04-03', 'viernes-santo'); lacks('ni', 2026, '2026-04-04');
  has('ni', 2026, '2026-05-01'); has('ni', 2026, '2026-05-30', 'dia-de-las-madres');
  has('ni', 2026, '2026-07-19', 'revolucion'); has('ni', 2026, '2026-07-20', 'reposicion-19-de-julio-2026');
  has('ni', 2026, '2026-09-14', 'batalla-de-san-jacinto'); has('ni', 2026, '2026-09-15', 'independencia');
  has('ni', 2026, '2026-11-08', 'carlos-fonseca'); has('ni', 2026, '2026-12-08', 'purisima'); has('ni', 2026, '2026-12-25');
  lacks('ni', 2026, '2026-12-07'); lacks('ni', 2026, '2026-12-24');
  // Santo Domingo: sólo Managua (regional)
  has('ni', 2026, '2026-08-01', 'santo-domingo-bajada'); has('ni', 2026, '2026-08-10', 'santo-domingo-subida');
  ok(H.getHolidays('ni', 2026).filter((h) => h.id.startsWith('santo-domingo')).every((h) => h.type === 'regional'), 'ni: Santo Domingo es sólo de Managua');
  // Antes de la Ley 1272 no existían los cuatro feriados nuevos
  lacks('ni', 2025, '2025-02-02'); lacks('ni', 2025, '2025-02-21'); lacks('ni', 2025, '2025-11-08');
  has('ni', 2025, '2025-05-30', 'dia-de-las-madres'); // Ley 1118 de 2022
  // 2027: los 14 feriados del art. 66
  const y27 = ['2027-01-01', '2027-01-18', '2027-02-02', '2027-02-21', '2027-03-25', '2027-03-26', '2027-05-01', '2027-05-30', '2027-07-19', '2027-09-14', '2027-09-15', '2027-11-08', '2027-12-08', '2027-12-25'];
  for (const d of y27) has('ni', 2027, d);
  const nat27 = H.getHolidays('ni', 2027).filter((h) => h.type === 'feriado').map((h) => h.date);
  ok(nat27.length === 14 && nat27.every((d) => y27.includes(d)), `ni 2027: deben ser los 14 feriados del art. 66. Tiene: ${nat27.join(', ')}`);
};
