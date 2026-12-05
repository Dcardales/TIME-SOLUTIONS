# TIME SOLUTIONS · Electrónica y Multiservicios

Landing comercial en español de Colombia para presentar servicios técnicos a hogares y negocios y recibir solicitudes de cotización mediante WhatsApp. Astro genera todo el sitio como archivos estáticos. La navegación móvil y el formulario usan TypeScript en el navegador.

## Requisitos y comandos

Usa Node.js 24 LTS y npm. El mínimo compatible en Node.js 22 es 22.23.4.

```bash
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

El sitio de desarrollo se abre por defecto en `http://localhost:4321/`. La salida de producción está en `dist/`.

### Compatibilidad con procesadores x64 antiguos

El binario nativo del compilador de Astro 7.4.14 requiere BMI2 en Linux x64. Si este equipo muestra `Illegal instruction`, instala el compilador WebAssembly oficial en la caché del proyecto y vuelve a ejecutar los comandos de npm. El ajuste se aplica solo cuando existe ese paquete en la caché.

```bash
npm --prefix .cache/astro-wasi install --force --no-audit @astrojs/compiler-binding-wasm32-wasi@0.5.3
npm run build
```

La opción `--force` se limita a esta instalación local de un paquete marcado como `wasm32`. CI y los equipos compatibles usan el compilador nativo.

## Datos del negocio

Edita [src/config/site.ts](src/config/site.ts) para actualizar el nombre, la descripción, WhatsApp, teléfono, correo, ciudad, dirección, horarios, cobertura, redes sociales y URL pública. Al omitir un campo opcional, se oculta su información en la página. Las redes se configuran con etiqueta y URL completa. Usa `publicUrl` o `SITE_URL` para el origen HTTPS público y `SITE_BASE` para el prefijo de la ruta.

Configura `whatsapp` con el número internacional completo, incluido el código de país. También se admite `PUBLIC_WHATSAPP` como variable de compilación. El valor es público y queda en el HTML de producción. El sitio comprueba el formato y activa los enlaces, el botón flotante y el formulario cuando es válido. La comprobación de que el número corresponde al negocio se hace antes de publicarlo.

El formulario valida los campos, construye el mensaje con codificación URL y abre WhatsApp. La persona revisa el mensaje en WhatsApp antes de enviarlo. El sitio carece de almacenamiento de formularios.

## Catálogo y fotografías

- Actualiza títulos y descripciones en [src/data/services.ts](src/data/services.ts), el proceso en [src/data/process.ts](src/data/process.ts) y las preguntas en [src/data/faq.ts](src/data/faq.ts).
- Las imágenes de servicios se guardan como `public/images/services/<id>.webp`. Si cambias el identificador, actualiza también el nombre del archivo. Sustituye las imágenes manteniendo una proporción cercana a 2:1 y ajusta el texto alternativo al contenido.
- Para añadir trabajos realizados, coloca fotos auténticas y autorizadas en `public/images/gallery/`. Registra cada ruta relativa a `public/`, texto alternativo, leyenda y dimensiones en [src/data/gallery.ts](src/data/gallery.ts). Con el catálogo vacío, la sección y su enlace se ocultan.
- El logo oficial de la raíz se reproduce byte a byte en `public/images/logo.png`. El encabezado, el pie y el favicon usan versiones reducidas del mismo archivo. La portada, las imágenes del catálogo y la foto ilustrativa del banco de trabajo se generaron para el proyecto. Consulta el [informe de implementación](docs/implementation-report.md) para ver su procedencia.

## Validación

```bash
npx playwright install chromium webkit
npm run test:e2e
CAPTURE_RESPONSIVE=1 npm run test:e2e -- --project=chromium -g responsive
git diff --check
```

En Linux, la instalación de navegadores puede requerir dependencias del sistema. CI usa `npx playwright install --with-deps chromium webkit`. Playwright compila dos variantes en `.cache/e2e/` y usa los puertos locales 4321 y 4322. Las capturas de página completa se generan en `docs/screenshots/`. El número reservado de pruebas queda limitado a la compilación de prueba y Playwright intercepta las solicitudes a WhatsApp.

## GitHub Pages

La integración continua comprueba tipos, compila y ejecuta Playwright. El workflow de despliegue es manual y toma la subruta desde el alojamiento.

Cuando se autorice la demostración, habilita **Settings → Pages → Build and deployment → Source → GitHub Actions** y ejecuta **Demostración en GitHub Pages** desde Actions. El alojamiento provee la URL con HTTPS. Para habilitar indexación cuando se confirme la URL pública, configura `SITE_URL` como variable de Actions del repositorio o `publicUrl` en el archivo de configuración. La política predeterminada para una compilación sin URL pública es `noindex`.

Para comprobar la misma configuración localmente, ejecuta estos comandos con el origen real cuando esté disponible.

```bash
SITE_BASE=/time-solutions-web/ npm run build
SITE_BASE=/time-solutions-web/ npm run preview
```

Para un dominio raíz, compila con `SITE_BASE=/` o sin esa variable. Cualquier alojamiento estático puede servir `dist/` desde la ruta para la cual se compiló. El sitemap queda disponible al configurar el origen público. En alojamientos bajo subruta, `robots.txt` solo controla el rastreo si el alojamiento también lo sirve desde la raíz del dominio.

GitHub Pages es el destino de demostración técnica. Revisa las condiciones del proveedor antes de elegir el alojamiento comercial. [Guía de Astro para GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)

## Estado de la entrega

Quedan por confirmar el número comercial, teléfono, correo, ciudad, dirección, horario, cobertura, redes sociales, URL pública, catálogo definitivo y fotografías reales. La revisión se realizó en navegadores automatizados. El [informe de implementación](docs/implementation-report.md) reúne los resultados y las limitaciones.
