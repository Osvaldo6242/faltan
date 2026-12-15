// Cuba: Código de Trabajo, Ley 189/2026, arts. 231 a 234 (Gaceta Oficial 78 Ordinaria, 18-IX-2026),
// con las mismas fechas que la Ley 116/2013 (arts. 94 a 100).
module.exports = ({ has, lacks, ok, H, D }) => {
  // 2026: todas las fechas fijas, más Viernes Santo (3 de abril).
  has('cu', 2026, '2026-01-01', 'aniversario-de-la-revolucion');
  has('cu', 2026, '2026-01-02', 'feriado-2-de-enero');
  has('cu', 2026, '2026-04-03', 'viernes-santo');
  has('cu', 2026, '2026-05-01', 'dia-de-los-trabajadores');
  has('cu', 2026, '2026-07-25', 'feriado-25-de-julio');
  has('cu', 2026, '2026-07-26', 'dia-de-la-rebeldia-nacional'); // domingo: no se traslada (art. 233.2)
  has('cu', 2026, '2026-07-27', 'feriado-27-de-julio');
  lacks('cu', 2026, '2026-07-28');
  has('cu', 2026, '2026-10-10', 'inicio-de-las-guerras-de-independencia'); // sábado: no se traslada
  lacks('cu', 2026, '2026-10-12');
  has('cu', 2026, '2026-12-25', 'navidad');
  has('cu', 2026, '2026-12-31', 'fin-de-ano');
  ok(H.getHolidays('cu', 2026).filter((h) => h.type === 'feriado').length === 10, 'cu 2026: 10 días de descanso');

  // 2027: el 10 de octubre cae domingo → el descanso pasa al lunes 11 (art. 233.1).
  has('cu', 2027, '2027-01-01'); has('cu', 2027, '2027-01-02');
  has('cu', 2027, '2027-03-26', 'viernes-santo');
  has('cu', 2027, '2027-05-01', 'dia-de-los-trabajadores'); // sábado: se queda
  lacks('cu', 2027, '2027-05-03');
  has('cu', 2027, '2027-07-25'); has('cu', 2027, '2027-07-26'); has('cu', 2027, '2027-07-27');
  lacks('cu', 2027, '2027-07-28'); // el 25 cae domingo y los feriados no se trasladan (art. 233.3)
  has('cu', 2027, '2027-10-11', 'inicio-de-las-guerras-de-independencia');
  lacks('cu', 2027, '2027-10-10');
  has('cu', 2027, '2027-12-25'); has('cu', 2027, '2027-12-31');
  has('cu', 2027, '2027-01-28', 'natalicio-de-jose-marti');
  lacks('cu', 2027, '2027-01-28'); // conmemoración oficial: se trabaja
  ok(H.getHolidays('cu', 2027).filter((h) => h.type === 'feriado').length === 10, 'cu 2027: 10 días de descanso');

  // 2025 (Ley 116) y 2028.
  has('cu', 2025, '2025-04-18', 'viernes-santo');
  has('cu', 2028, '2028-04-14', 'viernes-santo');
  has('cu', 2028, '2028-05-01'); has('cu', 2028, '2028-10-10');
};
