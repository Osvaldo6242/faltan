// El Salvador: Código de Trabajo art. 190, D.L. 339/2016 (Día de la Madre), D.L. 208/2012 (Día del Padre).
// Los asuetos no se trasladan (art. 194). Fechas verificadas contra el MTPS (Semana Santa y agosto de 2026).
module.exports = ({ has, lacks, ok, H, D }) => {
  // 2026: los 11 asuetos nacionales
  has('sv', 2026, '2026-01-01', 'ano-nuevo');
  has('sv', 2026, '2026-04-02', 'jueves-santo'); has('sv', 2026, '2026-04-03', 'viernes-santo'); has('sv', 2026, '2026-04-04', 'sabado-santo');
  has('sv', 2026, '2026-05-01', 'dia-del-trabajo');
  has('sv', 2026, '2026-05-10', 'dia-de-la-madre'); lacks('sv', 2026, '2026-05-11'); // cae domingo y no se traslada
  has('sv', 2026, '2026-06-17', 'dia-del-padre');
  has('sv', 2026, '2026-08-06', 'fiestas-agostinas');
  has('sv', 2026, '2026-09-15', 'independencia');
  has('sv', 2026, '2026-11-02', 'dia-de-los-difuntos');
  has('sv', 2026, '2026-12-25', 'navidad');
  lacks('sv', 2026, '2026-12-24'); lacks('sv', 2026, '2026-12-31'); lacks('sv', 2026, '2026-11-01');
  const nat = (y) => H.getHolidays('sv', y).filter((h) => h.type === 'feriado').length;
  ok(nat(2026) === 11 && nat(2027) === 11, `sv: deben ser 11 asuetos nacionales (2026: ${nat(2026)}, 2027: ${nat(2027)})`);
  // 3 y 5 de agosto: sólo ciudad de San Salvador (tipo regional, no cuentan como nacionales)
  has('sv', 2026, '2026-08-03', 'fiestas-agostinas-3'); has('sv', 2026, '2026-08-05', 'fiestas-agostinas-5');
  ok(H.getHolidays('sv', 2026).filter((h) => h.date === '2026-08-03' || h.date === '2026-08-05').every((h) => h.type === 'regional'), 'sv: el 3 y el 5 de agosto son sólo de San Salvador');
  lacks('sv', 2026, '2026-08-04');
  // 2027
  has('sv', 2027, '2027-01-01'); has('sv', 2027, '2027-03-25'); has('sv', 2027, '2027-03-26'); has('sv', 2027, '2027-03-27');
  has('sv', 2027, '2027-05-01'); has('sv', 2027, '2027-05-10'); has('sv', 2027, '2027-06-17'); has('sv', 2027, '2027-08-06');
  has('sv', 2027, '2027-09-15'); has('sv', 2027, '2027-11-02'); has('sv', 2027, '2027-12-25');
  lacks('sv', 2027, '2027-03-28'); // Domingo de Resurrección
};
