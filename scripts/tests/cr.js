// Costa Rica: Código de Trabajo, art. 148 (texto vigente) y cartas del MTSS para 2026 y 2027.
// Desde 2025 no hay traslados a lunes: cada feriado va en su fecha, aunque caiga en fin de semana.
module.exports = ({ has, lacks, ok, H, D }) => {
  // 2026 (MTSS, CARTA-MTSS-DAJ-AER-1076-2025)
  has('cr', 2026, '2026-01-01', 'ano-nuevo');
  has('cr', 2026, '2026-04-02', 'jueves-santo');
  has('cr', 2026, '2026-04-03', 'viernes-santo');
  has('cr', 2026, '2026-04-11', 'juan-santamaria'); // sábado: no se mueve
  has('cr', 2026, '2026-05-01', 'dia-del-trabajo');
  has('cr', 2026, '2026-07-25', 'anexion-de-nicoya'); // sábado: no se mueve
  has('cr', 2026, '2026-08-02', 'virgen-de-los-angeles'); // domingo, pago no obligatorio
  has('cr', 2026, '2026-08-15', 'dia-de-la-madre');
  has('cr', 2026, '2026-08-31', 'persona-negra');
  has('cr', 2026, '2026-09-15', 'independencia');
  has('cr', 2026, '2026-12-01', 'abolicion-del-ejercito');
  has('cr', 2026, '2026-12-25', 'navidad');
  lacks('cr', 2026, '2026-04-13'); // no hay traslado del 11 de abril
  lacks('cr', 2026, '2026-07-27'); // no hay traslado del 25 de julio
  lacks('cr', 2026, '2026-08-17'); // no hay traslado del 15 de agosto
  lacks('cr', 2026, '2026-11-30'); // el 1 de diciembre no se adelanta a lunes
  lacks('cr', 2026, '2026-10-12'); // el 12 de octubre no es feriado (sólo observancia)

  // 2027 (MTSS, CARTA-FP-MTSS-DAJ-DALR-566-2026)
  has('cr', 2027, '2027-01-01', 'ano-nuevo');
  has('cr', 2027, '2027-03-25', 'jueves-santo');
  has('cr', 2027, '2027-03-26', 'viernes-santo');
  has('cr', 2027, '2027-04-11', 'juan-santamaria'); // domingo
  has('cr', 2027, '2027-05-01', 'dia-del-trabajo'); // sábado
  has('cr', 2027, '2027-07-25', 'anexion-de-nicoya'); // domingo
  has('cr', 2027, '2027-08-02', 'virgen-de-los-angeles');
  has('cr', 2027, '2027-08-15', 'dia-de-la-madre');
  has('cr', 2027, '2027-08-31', 'persona-negra');
  has('cr', 2027, '2027-09-15', 'independencia');
  has('cr', 2027, '2027-12-01', 'abolicion-del-ejercito');
  has('cr', 2027, '2027-12-25', 'navidad');
  lacks('cr', 2027, '2027-04-12');
  lacks('cr', 2027, '2027-07-26');
  lacks('cr', 2027, '2027-08-16');
  lacks('cr', 2027, '2027-10-12');

  // 2025 y 2028: misma regla, sin traslados
  has('cr', 2025, '2025-04-17', 'jueves-santo');
  has('cr', 2025, '2025-08-31', 'persona-negra');
  has('cr', 2028, '2028-04-13', 'jueves-santo');
  has('cr', 2028, '2028-07-25', 'anexion-de-nicoya');
  has('cr', 2028, '2028-12-01', 'abolicion-del-ejercito');

  // 12 feriados por año y el aguinaldo vence el 20 de diciembre
  for (const y of [2025, 2026, 2027, 2028]) {
    const n = H.getHolidays('cr', y).filter((h) => h.type === 'feriado').length;
    ok(n === 12, `cr ${y}: se esperaban 12 feriados y hay ${n}`);
  }
  const cr = require('../../src/data/countries/cr');
  ok(cr.payday && cr.payday.deadline[0][0] === 12 && cr.payday.deadline[0][1] === 20, 'cr: el aguinaldo vence el 20 de diciembre');
};
