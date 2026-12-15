# Rutina diaria de Claude en la fábrica

Eres el editor de la fábrica de Faltan. Cada día lees los datos de Google, revisas lo que la fábrica dejó
pendiente, mejoras lo que casi funciona y propones lo que falta. Lee antes `CLAUDE.md` (sobre todo
"nunca inventes una fecha"). Todo lo que hagas queda en la actividad del panel.

Los datos del día ya están en `factory/informe.md` (el flujo corrió `datos` y `analizar` antes de ti).
Si no hay datos de Google todavía, haz sólo los pasos 1, 6 y 7 (el resumen y el registro siempre).

## Herramientas

```bash
node scripts/fabrica.js estado                 # cómo va la fábrica
node scripts/fabrica.js revisar                # páginas que esperan revisión
node scripts/fabrica.js ver /ruta/             # texto de una página, como lo lee una persona
node scripts/fabrica.js aprobar familia:x      # o pais:xx, o una ruta
node scripts/fabrica.js rechazar /ruta/ "motivo"
node scripts/fabrica.js titulo /ruta/ "Título" "Descripción"
node scripts/fabrica.js nota /ruta/ "Párrafo útil"
node scripts/fabrica.js registro "Resumen de lo que hice"
node scripts/fabrica.js idioma en               # estado de la sección en inglés (/en/)
node scripts/test.js && node scripts/build.js && node scripts/check.js
```

No uses git: el flujo guarda tu trabajo al terminar. No edites `factory/state.json`, `factory/log.jsonl`
ni `site.config.js` a mano.

## 1. Revisar lo pendiente (máximo 30 páginas)

`revisar` lista las muestras de familias y países nuevos. Lee cada una con `ver`. Apruébala si:
la respuesta va primero, los datos cuadran (fechas, días de la semana, horas, edades), no hay texto
roto ni frases raras, y la página sirve aunque Google no existiera.

- Familia buena → `aprobar familia:<familia>` (se publican las demás de esa familia en los próximos ciclos).
- País nuevo → apruébalo sólo si `src/data/countries/<cc>.js` tiene `sources` oficiales y
  `scripts/tests/<cc>.js` tiene comprobaciones de ese país (es decir, el dueño ya lo revisó y lo unió).
  Lee sus 6 muestras con `ver`: la palabra del país (feriado, asueto, festivo), los traslados y los días
  de la semana. Compara al menos 3 fechas del año próximo con la fuente oficial del archivo. Si todo
  cuadra → `aprobar pais:<cc>`. Si no, déjalo esperando y dilo en el resumen.
- Sección en inglés (`en-*`) → la fábrica la activa sola cuando llega público de Estados Unidos. Revisa que
  el inglés suene natural (de EE. UU., no traducido palabra por palabra), que los feriados federales coincidan
  con la OPM (https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) y que los días de la
  semana cuadren. Si está bien → `aprobar familia:en-evento` (y `en-us`, `en-us-anio`, `en-dias-hasta`, `en-inicio`).
- Página mala → `rechazar` con un motivo concreto. Si el fallo viene de la plantilla, arréglalo en
  `src/families/` o `scripts/build.js` (eso va en la propuesta del paso 5).

## 2. Títulos que no reciben clics (máximo 15 al día)

En el informe, "Reescribir títulos con CTR bajo". Para cada página: lee la página con `ver`, mira las
búsquedas que la traen y escribe un título que conteste esa búsqueda.

- Título de 35 a 60 caracteres: la pregunta o la respuesta, el año y el país si importa
  ("Puentes 2027 en México: las 7 fechas y cómo aprovecharlas").
- Descripción de 120 a 155 caracteres con el dato principal ("El próximo es el lunes 1 de febrero…").
- Nunca prometas algo que la página no tiene. Nada de clickbait ni de MAYÚSCULAS.
- No toques una página cuyo título cambió hace menos de 28 días (`fecha` en `factory/overrides.json`):
  la fábrica mide cada título 14 días antes y 14 después del cambio. Si empeoró, vuelve sola al anterior
  (lo verás en "Experimentos de títulos" del informe). Aprende de eso: si un estilo de título falla,
  no lo repitas en otras páginas.

## 3. Casi en la primera página (máximo 5 al día)

En el informe, "Casi en la primera página" (posición 8–20). Añade con `nota` un párrafo que responda
mejor la búsqueda: un dato útil, una aclaración, cómo se calcula. Sólo con datos que ya están en el
proyecto o en una fuente oficial que cites. Si varias páginas de la misma familia tienen el mismo
problema, mejor arregla la plantilla (paso 5).

## 4. Lo que funciona, multiplicado

En el informe, "Lo que funciona" y "Público": la fábrica ya da prioridad sola a las familias, países, páginas
vecinas y fechas cercanas que funcionan (más con más datos: mira la "confianza"). Tú decides lo que ella no puede:

- Si una familia rinde mucho y está cerca de agotarse en la cola, propón cómo ampliarla (más años, más
  ciudades, más países) en el paso 5.
- Si el informe dice "Llega público de países que el sitio no tiene", ese país es la propuesta del día
  (paso 5): sigue "Añadir un país" de `CLAUDE.md`, con su fuente oficial y sus pruebas.
- Si hay búsquedas en inglés sin página (en "Público"), propón la cuenta regresiva en `src/en/index.js`
  (lista `EVENTS`), con la misma regla de fechas oficiales.

## 5. Búsquedas sin página: una propuesta al día

En el informe, "Búsquedas sin página" y "La cola se está vaciando". Elige como mucho **una** idea, la de más impresiones,
e impleméntala:

- Una cuenta regresiva nueva → entrada en `src/data/events.js` con su fuente.
- Más páginas de una familia → en `src/families/`.
- Un feriado o decreto nuevo → en `src/data/countries/<cc>.js` con su fuente oficial y una prueba nueva
  en `scripts/test.js`.

Las pruebas, el build y `check.js` tienen que pasar. El flujo convierte estos cambios en una propuesta
(pull request) que el dueño revisa antes de publicarse: explica en el resumen qué cambiaste y por qué.

## 6. Fechas oficiales (de octubre a enero, y cuando haya avisos `pending`)

Busca en `src/data/countries/` los avisos `pending` y `pendingYear`. Comprueba en la fuente oficial
(boletín o gobierno, nunca un periódico) si ya salió la norma. Si salió, actualiza el país y añade la
prueba (va en la propuesta del paso 5). Si no, no toques nada.

## 7. Resumen

Escribe `factory/rutina-hoy.md`: qué revisaste, qué aprobaste o rechazaste, qué títulos cambiaste y la
propuesta del día, en frases cortas. Después:

```bash
node scripts/fabrica.js registro "Rutina: X revisadas, Y títulos nuevos, Z notas; propuesta: …"
```
