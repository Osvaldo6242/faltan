# Faltan: instrucciones para Claude (la "fábrica")

Sitio estático de cuentas regresivas y feriados oficiales de países hispanohablantes. Node 20+ sin dependencias; imágenes con Pillow (`uv run --with pillow`). El dueño del sitio habla español: responde en español.

## Regla de oro: nunca inventes una fecha

Un feriado mal puesto hace que alguien falte al trabajo o pierda un vuelo. Antes de añadir o cambiar cualquier fecha:

1. Búscala en la **fuente oficial** (boletín o gobierno): DOF / gob.mx (MX), Función Pública o Secretaría del Senado (CO), Boletín Oficial / argentina.gob.ar (AR), BOE (ES), BCN / gob.cl (CL), El Peruano / gob.pe (PE), OPM (US), Gaceta Oficial (VE, BO), Registro Oficial / decretos de Presidencia (EC), Diario de Centro América (GT), La Gaceta (HN), Ministerio de Trabajo y Gaceta Oficial (DO). Un medio de prensa sirve como pista, no como fuente.
2. Si la norma aún no existe (decreto pendiente, proyecto de ley), **no la añadas como feriado**: usa `pending` o `pendingYear` para mostrar un aviso.
3. Añade el enlace oficial a `sources` del país (o `regionsSource` en España).
4. Corre `node scripts/test.js` y añade una comprobación nueva en `scripts/test.js` con la fecha que verificaste.

## Dónde está cada cosa

- `src/data/countries/<cc>.js`: un archivo por país (`index.js` los reúne).
  - `holidays`: reglas permanentes `{ id, name, short?, type, on(y), base?(y), rule?, desc, when?(y), from?, until?, pending?: {año: aviso} }`. `on(y)` devuelve `'YYYY-MM-DD'`. Usa los ayudantes `fixed`, `fromEaster`, `emiliani`, `emilianiEaster`, `arMove`, `clMove`, `clEvangelical`, `usObserved`, `nthWeekday`.
  - `extras[año]`: decretos de un año concreto `{ id, name, type, date, desc }` (si el `id` coincide con una regla, la reemplaza ese año). `remove[año]`: ids a quitar ese año.
  - `type`: `feriado` (descanso obligatorio), `especial` (feriado puntual, p. ej. elecciones), `puente` (no laborable turístico AR), `no-laborable`, `regional`, `observancia` (fecha celebrada que se trabaja).
  - España: `regions[clave].years[año]` = festivos autonómicos de ese año (reemplazan a los `regional` genéricos). Fuente: la resolución anual de la Dirección General de Trabajo en el BOE (sale en octubre).
  - México: `school` = calendario escolar SEP del ciclo (cambia cada julio, Acuerdo en el DOF).
  - `payday`: aguinaldo / prima / gratificación.
- `src/data/events.js`: cuentas regresivas globales (`at(y)`), por país (`byCountry`) y estaciones (`season`).
- `src/families/`: familias masivas (fechas, edad, semanas, luna, hora) · `src/data/zonas.js`: zonas horarias.
- `src/en/index.js`: sección en inglés para EE. UU. (`/en/`): cuentas regresivas (`EVENTS`), feriados federales por año y "how many days until" de cada día. Cada página se enlaza con su par en español por `hreflang` (`en-US`). La fábrica la publica sólo cuando llega público de EE. UU. (o con `node scripts/fabrica.js idioma en activar`).
- `scripts/lib/aprender.js`: cómo aprende la fábrica (factores por familia y país con confianza, páginas vecinas, público por país e idioma, experimentos de títulos).
- `site.config.js`: dominio, países activos y su orden, anuncios, afiliados, analítica, límites de la fábrica.
- `factory/`: estado de la fábrica (`state.json`), actividad (`log.jsonl`), títulos propios (`overrides.json`), rutina diaria (`RUTINA.md`).

## Tareas típicas

**Año nuevo de decretos** (revisar cada octubre-diciembre): AR días turísticos y traslados por resolución, ES festivos autonómicos del BOE, MX calendario SEP (julio) y elecciones, US cierres federales por orden ejecutiva, CO/PE/CL leyes nuevas.

**Añadir un país** (por ejemplo Uruguay, Paraguay, El Salvador, Costa Rica, Panamá, Nicaragua, Cuba, Puerto Rico):
1. Copia la estructura de un país parecido de `src/data/countries/` (palabra local: feriado/festivo/día festivo; `slug`, `bridgeSlug`, `tz` con todas sus zonas horarias IANA, `locale`, `hemisphere`).
2. Programa cada feriado como regla con su ley; verifica 2 años contra la lista oficial.
3. Añade el código a `countries` en `site.config.js` (la fábrica sólo publica sus muestras hasta que las apruebes con `aprobar pais:<cc>`) y, si aplica, a `byCountry` de los eventos (Día de las Madres, del Padre, del Niño, del Maestro).
4. Pruebas en `scripts/tests/<cc>.js` (se cargan solas desde `scripts/test.js`).

**Añadir una cuenta regresiva**: entrada nueva en `events.js` con `id`, `slug` (como se busca: "cuanto falta para **el-mundial**"), `title`, `para`, `emoji`, `at(y)`, `lead`, `body`, `faq`.

## Comprobar y publicar

```bash
node scripts/test.js          # fechas
node scripts/build.js         # páginas → dist/
uv run --with pillow python scripts/og.py   # imágenes para compartir
BUILD_DATE=2027-11-15 node scripts/build.js # simular otra fecha (siempre vuelve a generar con la fecha real después)
node scripts/serve.js         # ver en http://localhost:4321
```

Antes de dar algo por terminado: pruebas en verde, `node scripts/check.js` con 0 errores, y revisar en el navegador la página tocada (celular y escritorio). Si el repositorio está en GitHub, el workflow `Fábrica` publica cada hora y en cada push, y avisa a Google e IndexNow. No hagas push ni publiques sin que el dueño lo pida.

## La fábrica

`build.js` sólo escribe las páginas publicadas en `factory/state.json` (más las básicas); `ALL=1` escribe todas.

```bash
node scripts/fabrica.js estado                 # cómo va
node scripts/fabrica.js ciclo [--max 50]       # un lote: cola → comprobando → publicada (o a revisión)
node scripts/fabrica.js revisar                # muestras que esperan revisión
node scripts/fabrica.js ver <ruta>             # leer una página (aunque no esté publicada)
node scripts/fabrica.js aprobar familia:luna   # o pais:ec, o una ruta; rechazar <ruta> "motivo"
node scripts/fabrica.js datos && node scripts/fabrica.js analizar   # Search Console + GA4 → factory/informe.md
node scripts/fabrica.js titulo <ruta> "Título" ["Descripción"]      # título propio (CTR)
node scripts/fabrica.js nota <ruta> "Párrafo"  # párrafo extra antes de las preguntas frecuentes
node scripts/fabrica.js registro "mensaje"     # anotar actividad en el panel
node scripts/fabrica.js idioma en [activar|desactivar]   # sección en inglés (normalmente la activan los datos)
node scripts/panel.js                          # Mi panel → panel/index.html (http://localhost:4321/panel/)
node scripts/reels.js                          # reels del día → reels/out/<fecha>/
```

La rutina diaria de Claude está en `factory/RUTINA.md`. Títulos: 35–60 caracteres; descripciones: 120–155.

## Estilo de los textos

Español neutro y claro, frases cortas, la respuesta primero ("El próximo festivo es el lunes 11 de enero"). Usa la palabra de cada país (festivo en CO/ES, feriado en AR/CL/PE, día festivo / puente en MX). Nada de relleno para SEO: cada página tiene que ser útil aunque Google no existiera.
