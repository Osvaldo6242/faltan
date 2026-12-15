// Puerto Rico: listas oficiales de la OATRH (ME 23-2024 para 2025, ME 14-2025 para 2026, ME 12-2026 para 2027),
// Código Político art. 387 (domingo → lunes; el sábado no se traslada) y órdenes ejecutivas de días libres.
module.exports = ({ has, lacks, ok, H, D }) => {
  const only = (y) => H.getHolidays('pr', y).filter((h) => !/^cierre-/.test(h.id));

  // 2026 (Memorando Especial 14-2025).
  has('pr', 2026, '2026-01-01', 'ano-nuevo');
  has('pr', 2026, '2026-01-06', 'dia-de-reyes');
  has('pr', 2026, '2026-01-19', 'martin-luther-king');
  has('pr', 2026, '2026-02-16', 'presidentes-y-proceres');
  has('pr', 2026, '2026-03-02', 'ciudadania-americana');
  has('pr', 2026, '2026-03-23', 'abolicion-de-la-esclavitud'); // 22 de marzo cae domingo
  lacks('pr', 2026, '2026-03-22');
  has('pr', 2026, '2026-04-03', 'viernes-santo');
  has('pr', 2026, '2026-05-25', 'memorial-day');
  has('pr', 2026, '2026-06-19', 'juneteenth');
  has('pr', 2026, '2026-07-04', 'independencia-de-estados-unidos'); // sábado: no se traslada
  has('pr', 2026, '2026-07-25', 'constitucion'); // sábado: no se traslada
  has('pr', 2026, '2026-07-27', 'jose-celso-barbosa');
  has('pr', 2026, '2026-09-07', 'dia-del-trabajo');
  has('pr', 2026, '2026-10-12', 'dia-de-la-raza');
  has('pr', 2026, '2026-11-11', 'dia-del-veterano');
  has('pr', 2026, '2026-11-19', 'puertorriquenidad');
  has('pr', 2026, '2026-11-26', 'accion-de-gracias');
  has('pr', 2026, '2026-12-25', 'navidad');
  ok(only(2026).length === 18, 'pr 2026: 18 días feriados en la lista de la OATRH');
  // Órdenes ejecutivas OE-2026-031 (3 y 24 de julio) y OE-2026-055 (27 de noviembre y tarde del 31 de diciembre).
  has('pr', 2026, '2026-07-03', 'cierre-3-julio-2026');
  has('pr', 2026, '2026-07-24', 'cierre-24-julio-2026');
  has('pr', 2026, '2026-11-27', 'cierre-27-noviembre-2026');
  has('pr', 2026, '2026-12-31', 'cierre-31-diciembre-2026');
  lacks('pr', 2026, '2026-12-24'); // libre con cargo a vacaciones: no es feriado

  // 2027 (Memorando Especial 12-2026): 4 y 25 de julio caen domingo → lunes 5 y 26.
  has('pr', 2027, '2027-01-01'); has('pr', 2027, '2027-01-06');
  has('pr', 2027, '2027-01-18', 'martin-luther-king');
  has('pr', 2027, '2027-02-15', 'presidentes-y-proceres');
  has('pr', 2027, '2027-03-02'); has('pr', 2027, '2027-03-22');
  has('pr', 2027, '2027-03-26', 'viernes-santo');
  has('pr', 2027, '2027-05-31', 'memorial-day');
  has('pr', 2027, '2027-06-19', 'juneteenth'); // sábado: el Gobierno de PR no lo traslada
  lacks('pr', 2027, '2027-06-18');
  has('pr', 2027, '2027-07-05', 'independencia-de-estados-unidos');
  has('pr', 2027, '2027-07-26', 'constitucion');
  has('pr', 2027, '2027-07-27', 'jose-celso-barbosa');
  has('pr', 2027, '2027-09-06', 'dia-del-trabajo');
  has('pr', 2027, '2027-10-11', 'dia-de-la-raza');
  has('pr', 2027, '2027-11-11', 'dia-del-veterano');
  has('pr', 2027, '2027-11-19', 'puertorriquenidad');
  has('pr', 2027, '2027-11-25', 'accion-de-gracias');
  has('pr', 2027, '2027-12-25', 'navidad'); // sábado
  lacks('pr', 2027, '2027-12-24'); lacks('pr', 2027, '2027-12-31');
  ok(only(2027).length === 18, 'pr 2027: 18 días feriados en la lista de la OATRH');
  ok(H.getHolidays('pr', 2027).filter((h) => h.type === 'feriado').length === 11, 'pr 2027: 11 también son feriados federales');

  // 2025 (Memorando Especial 23-2024): 2 de marzo y 27 de julio cayeron domingo.
  has('pr', 2025, '2025-03-03', 'ciudadania-americana');
  has('pr', 2025, '2025-07-28', 'jose-celso-barbosa');
  has('pr', 2025, '2025-03-22', 'abolicion-de-la-esclavitud'); // sábado
  has('pr', 2025, '2025-04-18', 'viernes-santo');
  has('pr', 2025, '2025-11-28'); has('pr', 2025, '2025-12-26'); // OE-2025-054

  // 2028: elecciones generales (Código Electoral, arts. 9.1 y 9.3) y Año Nuevo en sábado.
  has('pr', 2028, '2028-11-07', 'elecciones-generales');
  has('pr', 2028, '2028-01-01', 'ano-nuevo');
  lacks('pr', 2027, '2027-11-02');
};
