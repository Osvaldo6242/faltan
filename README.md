# Faltan: cuentas regresivas, feriados y fechas para todo el mundo hispanohablante

Sitio web estático y **fábrica de páginas** que responde en un segundo lo que millones de personas buscan
en Google cada mes, en 13 países (México, Colombia, Argentina, España, Chile, Perú, EE. UU., Bolivia,
Guatemala, Honduras, República Dominicana, Venezuela y Ecuador):

- **¿Cuándo es el próximo feriado / festivo / puente?** Días festivos 2027, puentes, calendario para imprimir.
- **¿Cuántos días faltan para el 15 de marzo?** (los 366 días del año) · **¿Cuánto falta para Navidad?**
- **Si nací en 1990, ¿cuántos años tengo?** · **¿En qué semana estamos?** · **¿Cuándo es la luna llena?**
- **¿Qué hora es en España? ¿Cuántas horas de diferencia hay entre México y España?**

Hoy son **2.160 páginas posibles**. La fábrica las publica por tandas (hasta **800 al día**), primero las que
más visitas pueden traer, y se amplía sola cuando la cola baja. Las fechas salen de reglas legales y
cálculos astronómicos, no de listas copiadas, así que el sitio se mantiene solo año tras año.

## Cómo funciona la fábrica

```
 Datos de Google ─► Qué páginas traen visitas ─► Busca parecidas ─► Las crea y comprueba ─► Publica y avisa a Google
   (cada hora)        (familias y países que rinden)   (otros países,     (control de calidad       (sitemap + IndexNow)
                                                       más de lo mismo)   + revisión de muestras)
```

1. **En cola**: todas las páginas posibles (`factory/catalog.json`), ordenadas por puntuación: demanda de la
   familia × cercanía de la fecha × lo que ya funciona en Google (familias, países y búsquedas reales).
2. **Construyendo → Comprobando**: cada lote se genera y pasa por `scripts/check.js` (texto roto, enlaces rotos,
   títulos duplicados, SEO). Lo que falla queda **rechazado** y no se publica.
3. **Revisando**: la primera vez que aparece una familia o un país, sólo salen unas muestras; Claude (o tú)
   las lee y aprueba. Después esa familia se publica sola.
4. **Publicada**: entra al sitemap de su familia y se avisa a Google (Search Console) y a Bing (IndexNow).
5. **Claude, cada día**: lee los datos de Google, reescribe títulos con pocos clics, mejora lo que está casi
   en la primera página y propone páginas nuevas para búsquedas que todavía no tienen respuesta (`factory/RUTINA.md`).

Las páginas que todavía no se publican nunca dan 404: los enlaces hacia ellas se muestran como texto normal.

## Mi panel

```bash
node scripts/fabrica.js datos && node scripts/panel.js && npm run dev
```

Abre http://localhost:4321/panel/. Tiene tres pestañas:

- **Visitas**: páginas en la web y visitas de Google por día, páginas que más traen, cómo llegan (Google, sin
  origen, otros buscadores, IA, redes) y países.
- **Fábrica**: tablero En cola → Construyendo → Comprobando → Revisando → Publicada, publicadas hoy, récords,
  familias y la actividad de Claude y de la fábrica.
- **Ingresos**: estimado por día, mes y año (AdSense + afiliados), calculadora "¿cuántas visitas necesito?" y
  afiliados activos.

El panel es privado y no se publica en el sitio. En la nube se descarga de cada ejecución (Actions → Fábrica → Artifacts → panel).
Para probarlo sin tráfico real: `node scripts/fabrica.js ciclo --demo` (sale marcado como DATOS DE DEMOSTRACIÓN).

## Ponerlo a funcionar 24/7 (gratis)

Los pasos completos están en [`factory/README.md`](factory/README.md). En resumen:

1. Sube esta carpeta a un repositorio **público** de GitHub (así las Actions y Pages son gratis).
2. **Settings → Pages → Source: GitHub Actions** y pon tu dominio en `site.config.js`.
3. **Settings → Actions → General**: "Read and write permissions" y "Allow GitHub Actions to create and approve pull requests".
4. Secretos (**Settings → Secrets and variables → Actions**): `GOOGLE_SERVICE_ACCOUNT` (Search Console y Analytics)
   y `ANTHROPIC_API_KEY` (rutina diaria de Claude).

Desde ahí corren solos tres flujos:

| Flujo | Cuándo | Qué hace |
|---|---|---|
| **Fábrica** (`fabrica.yml`) | cada hora y en cada push | ciclo de la fábrica, control de calidad, imágenes, publica en GitHub Pages, guarda el estado y avisa a buscadores |
| **Claude (rutina diaria)** (`claude-diario.yml`) | 6:40 en México | revisiones, títulos, notas y una propuesta diaria (PR) a partir de los datos |
| **Reels** (`reels.yml`) | 5:00 en México | videos verticales del día con su texto y hora sugerida, para descargar |

## Fábrica de reels

```bash
node scripts/reels.js            # reels/out/<fecha>/: un .mp4 por país y fecha, su texto y agenda.csv
```

Videos de 9 segundos (1080×1920) con la cuenta regresiva del próximo feriado de cada país y de las fechas
grandes. Cada uno trae su texto con enlace, la llamada "Comenta FERIADOS y te paso el calendario" y una hora
sugerida distinta. No se publican solos: súbelos tú o importa `agenda.csv` en tu programador de redes.

## SEO

- Títulos de hasta 60 caracteres y descripciones de hasta 160 (se eligen solos entre variantes), un `<h1>`,
  canonical, `hreflang` recíproco entre países (es-MX, es-CO…), datos estructurados (WebSite, Organization,
  WebPage con `dateModified`, BreadcrumbList, FAQPage).
- Sitemap índice + un sitemap por familia (en Search Console se ve qué familias indexa Google) con `lastmod`
  real: sólo cambia cuando cambia el contenido de la página (`factory/lastmod.json`).
- "Actualizado el…" visible en cada página, fuentes oficiales enlazadas, todo a 2 clics de la portada, sin
  páginas huérfanas (lo comprueba `check.js`) y redirecciones para páginas retiradas.
- Rápido: HTML estático, tipografía propia con `preload` (sin Google Fonts), sin dependencias y espacio
  reservado para anuncios (sin saltos de diseño).

## Cómo ganar dinero

Todo se activa en `site.config.js`; mientras esté vacío no aparece nada.

- **Google AdSense** (`adsense`): cuando el sitio tenga contenido y algo de tráfico. `ads.txt` se genera solo.
- **Afiliados** (`affiliateLinks`): cada familia y país tiene su oferta (viajes y actividades para puentes,
  calendarios y agendas, eSIM en las páginas de hora). Pega tu enlace de afiliado y aparece. Los clics se miden
  como evento `afiliado` en Analytics.
- **Supuestos del panel** (`revenue`): RPM, % de clics y ganancia por clic, para el estimado de ingresos.

## Mantenerlo al día

`CLAUDE.md` tiene las instrucciones para Claude. Abre esta carpeta con Claude y pídele, por ejemplo:
"Argentina publicó los días no laborables turísticos de 2027, agrégalos" o "Añade Uruguay". Claude verifica en
la fuente oficial, actualiza los datos, corre las pruebas y deja la propuesta lista.

## Estructura

```
site.config.js             dominio, países, anuncios, afiliados, analítica, límites de la fábrica
src/data/countries/        un archivo por país: feriados (reglas legales), decretos por año, fuentes
src/data/events.js         cuentas regresivas (Navidad, Día de las Madres, estaciones…)
src/families/              familias masivas: fechas (días, edad, semanas), luna, hora
src/lib/                   fechas, feriados, fases de la Luna, fábrica
scripts/build.js           genera dist/ (sólo lo publicado según factory/state.json; ALL=1 genera todo)
scripts/fabrica.js         la fábrica: iniciar, ciclo, datos, analizar, revisar, aprobar, titulo, nota…
scripts/check.js           control de calidad y SEO (si hay errores, no se publica)
scripts/panel.js           Mi panel (panel/index.html)
scripts/reels.js, .py      fábrica de reels
scripts/indexnow.js        aviso a buscadores
scripts/og.py              imágenes para compartir
scripts/test.js            pruebas de fechas (3.840 comprobaciones)
factory/                   estado de la fábrica, actividad, rutina de Claude, guía de conexión
```

## Comandos

```bash
npm test                        # fechas
npm run build                   # páginas → dist/
npm run check                   # control de calidad y SEO
npm run fabrica -- ciclo        # un ciclo de la fábrica (lo que corre cada hora en la nube)
npm run fabrica -- estado       # cómo va
npm run panel                   # Mi panel
npm run reels                   # reels del día
npm run dev                     # ver en http://localhost:4321
```
