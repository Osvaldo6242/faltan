# Conectar la fábrica (Google, GitHub y Claude)

Esto se hace **una sola vez**. Después la fábrica corre sola cada hora y Claude revisa los datos cada día.
Nada de esto se puede hacer por ti: son tus cuentas.

## 1. GitHub (gratis)

1. Crea un repositorio **público** (por ejemplo `faltan`) y sube esta carpeta completa. Los archivos privados
   (`factory/secrets/`, `dist/`, `panel/`, `reels/out/`) ya están en `.gitignore`.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Settings → Actions → General → Workflow permissions**: marca "Read and write permissions" y
   "Allow GitHub Actions to create and approve pull requests".
4. En `site.config.js` pon tu dominio en `domain` (si aún no tienes, `https://TU-USUARIO.github.io/faltan`).
   Con dominio propio: **Settings → Pages → Custom domain**.

## 2. Google Search Console y Analytics (para que la fábrica sepa qué funciona)

1. Entra a [Google Cloud Console](https://console.cloud.google.com/), crea un proyecto y activa estas dos APIs:
   **Google Search Console API** y **Google Analytics Data API**.
2. **IAM y administración → Cuentas de servicio → Crear**. Ponle un nombre (por ejemplo `fabrica`).
   En la cuenta creada: **Claves → Agregar clave → JSON**. Se descarga un archivo; guárdalo bien, es una contraseña.
3. En [Search Console](https://search.google.com/search-console), agrega tu dominio y verifícalo.
   **Configuración → Usuarios y permisos → Agregar usuario**: pega el correo de la cuenta de servicio
   (termina en `iam.gserviceaccount.com`) con permiso **Propietario**. Hace falta Propietario para enviar
   el sitemap automáticamente.
4. En [Google Analytics](https://analytics.google.com/): crea una propiedad GA4 para el sitio.
   **Administrar → Acceso a la propiedad → Agregar**: el mismo correo con rol **Lector**.
5. En `site.config.js`:
   - `analytics.ga4`: el ID de medición (`G-XXXXXXXXXX`), para que el sitio cuente visitas.
   - `searchConsole.property`: `'sc-domain:tudominio.com'` (o la URL exacta si la agregaste como prefijo).
   - `ga4Property`: el **ID numérico** de la propiedad (Administrar → Detalles de la propiedad), para "Cómo llegan".
6. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**, nombre
   `GOOGLE_SERVICE_ACCOUNT`, valor: el contenido completo del archivo JSON.
   Para probar en tu computadora, copia ese archivo a `factory/secrets/google.json` (nunca se sube).

**Si Google no deja añadir la cuenta de servicio** ("correo no encontrado"; falla de Google desde 2026), usa tu
propio permiso en su lugar (tiene prioridad sobre la cuenta de servicio):
1. Google Cloud → **Google Auth Platform**: configura la pantalla de consentimiento (usuarios externos) y
   **Público → Publicar app** (en "Prueba" el permiso caduca a los 7 días). Luego **Clientes → Crear cliente →
   App de escritorio**.
2. En tu computadora, dentro del repositorio:
   `GOOGLE_OAUTH_CLIENT_ID=… GOOGLE_OAUTH_CLIENT_SECRET=… node scripts/google-permiso.js`
   Se abre Google: entra con la cuenta dueña de Search Console y Analytics y pulsa **Permitir** (avisa que la app no
   está verificada: es tuya; **Configuración avanzada → Ir a…**). El permiso se guarda solo como secreto
   `GOOGLE_OAUTH` en GitHub, sin mostrarse. Con `--local` se guarda en `factory/secrets/google-oauth.json`.
3. Se quita en https://myaccount.google.com/permissions.

Comprueba la conexión en tu computadora:

```bash
node scripts/fabrica.js datos && node scripts/fabrica.js analizar
```

Search Console tarda unos días en tener datos de un sitio nuevo; mientras tanto la fábrica usa prioridades base.

## 3. Claude (la rutina diaria)

1. Con una suscripción de Claude (Pro o Max), en una terminal: `claude setup-token`. Autoriza en el navegador y
   guarda el token que aparece como secreto `CLAUDE_CODE_OAUTH_TOKEN`
   (`gh secret set CLAUDE_CODE_OAUTH_TOKEN` y pégalo cuando lo pida). No cuesta extra: usa los límites de tu plan.
   Sin suscripción: crea una clave en [console.anthropic.com](https://console.anthropic.com/), ponle un límite de
   gasto y guárdala como secreto `ANTHROPIC_API_KEY`.
2. No hace falta instalar la app de Claude en GitHub: el workflow usa su propio permiso para guardar y proponer cambios.
3. Prueba: **Actions → Claude (rutina diaria) → Run workflow**. Al terminar verás el resumen del día, los
   títulos cambiados en `factory/overrides.json` y, si propuso algo nuevo, un pull request para que lo revises.

Lo que Claude puede hacer solo: aprobar o rechazar muestras, cambiar títulos y descripciones, añadir notas a
páginas y anotar su actividad. Lo que siempre llega como pull request (lo apruebas tú): código, familias nuevas
y cambios de fechas. Claude no puede tocar `site.config.js` ni los workflows.

## 4. Lo demás (opcional)

- **IndexNow (Bing, Yandex, Seznam…)**: funciona sin configurar; la clave ya está en `site.config.js`.
- **AdSense**: cuando tengas tráfico, pide la aprobación y pon tu `ca-pub-…` en `adsense`.
- **Afiliados**: date de alta en cada programa y pega tu enlace en `affiliateLinks`.
- **Redes**: crea las cuentas (TikTok, Instagram, YouTube) y sube los reels de cada día
  (**Actions → Reels → Artifacts**) a la hora de `agenda.csv`, o impórtala en tu programador de publicaciones.

## Si algo falla

- **La fábrica no publica**: mira **Actions → Fábrica**. Si `check.js` encontró errores, el lote no sale y el
  detalle está en el registro de la ejecución.
- **"Sin Search Console conectado"**: falta el secreto, falta `searchConsole.property` o la cuenta de servicio
  no tiene permiso en Search Console.
- **El panel**: descárgalo de cada ejecución de la Fábrica (Artifacts → panel) y abre `index.html`.
