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

Edita [src/config/site.ts](src/config/site.ts) para actualizar el nombre, la descripción, el país, WhatsApp, teléfono, correo, ciudad, dirección, horarios, cobertura, redes sociales y URL pública. Al omitir un campo opcional, se oculta su información en la página. Las redes se configuran con etiqueta y URL completa. Usa `publicUrl` o `SITE_URL` para el origen HTTPS público y `SITE_BASE` para el prefijo de la ruta.

El número comercial configurado para Colombia es `+57 321 557 6118`. El sitio deriva `573215576118` y construye los enlaces desde `https://wa.me/573215576118`. Los accesos generales usan el mensaje comercial, mientras que las tarjetas y el formulario incluyen el contexto de la consulta.

Obtén el consentimiento del propietario antes de publicar el número personal. El número activo queda visible en el HTML generado. En compilaciones de prueba, `PUBLIC_WHATSAPP` permite usar otro número o deshabilitar WhatsApp con un valor vacío.

El formulario valida los campos, construye el mensaje con codificación URL y abre WhatsApp. La persona revisa el mensaje en WhatsApp antes de enviarlo. El sitio carece de almacenamiento de formularios.

## Catálogo y fotografías

- Actualiza títulos y descripciones en [src/data/services.ts](src/data/services.ts), el proceso en [src/data/process.ts](src/data/process.ts) y las preguntas en [src/data/faq.ts](src/data/faq.ts).
- Las imágenes de servicios se guardan como `public/images/services/<id>.webp`. Si cambias el identificador, actualiza también el nombre del archivo. Sustituye las imágenes manteniendo una proporción cercana a 2:1 y ajusta el texto alternativo al contenido.
- El logo oficial de la raíz se reproduce byte a byte en `public/images/logo.png`. El encabezado, el pie y el favicon usan versiones reducidas del mismo archivo. La portada, las imágenes del catálogo y la foto ilustrativa del banco de trabajo se generaron para el proyecto. Consulta el [informe de implementación](docs/implementation-report.md) para ver su procedencia.
- El flotante usa una copia local del icono verde de WhatsApp atribuido a la marca. [Archivo original](https://meta.wikimedia.org/wiki/File:WhatsApp_Logo_green.svg)

### Incorporar una reparación real

1. Elige un `id` y un `slug` únicos y estables. Usa minúsculas, números y guiones. El `slug` identifica la ficha en `/reparaciones/`.
2. Guarda las fotografías auténticas y autorizadas en `public/images/repairs/<id>/`. Exporta a WebP o AVIF cuando sea apropiado. Revisa que las imágenes y su metadata estén libres de datos personales, como nombres, direcciones, placas y números de serie.
3. Agrega un objeto a `repairs` en [src/data/repairs.ts](src/data/repairs.ts) con `id`, `slug`, `title`, `category`, `description`, `result`, `coverImage` y `featured`. Usa una clave de `repairCategories` y documenta el resultado verificable. Para cada imagen, indica la ruta relativa a `public/`, como `images/repairs/<id>/portada.webp`, un texto alternativo y las dimensiones reales en píxeles mediante `src`, `alt`, `width` y `height`.
4. Agrega `brand`, `model`, `problem`, `solution` y `completedAt` (formato `AAAA-MM-DD`) si están disponibles. Usa `beforeImage`, `afterImage` y `gallery` para imágenes adicionales. Cada ficha en el portafolio muestra la comparación cuando hay fotos, o la portada cuando es la única imagen principal.
5. Marca `featured: true` para mostrar un trabajo en el inicio. En el inicio aparecen como máximo los primeros seis trabajos marcados, en el orden de la colección. El portafolio muestra toda la colección y habilita el filtro cuando hay trabajos en dos o más categorías.
6. Ejecuta `npm run check` y `npm run build`. Revisa el inicio y el portafolio con la configuración de alojamiento que corresponda.

Con la colección vacía, el enlace **Reparaciones** lleva a una página con un estado vacío y acceso al contacto. Las fichas e imágenes de prueba se cargan únicamente con la configuración de Playwright.

## Validación

```bash
npx playwright install chromium webkit
npm run test:e2e
CAPTURE_RESPONSIVE=1 npm run test:e2e -- --project=chromium -g responsive
CAPTURE_REPAIRS=1 npm run test:e2e -- --project=chromium -g 'portafolio responsive'
CAPTURE_FLOAT_FIX=1 npm run test:e2e -- --project=chromium -g 'cede a texto'
git diff --check
```

En Linux, la instalación de navegadores puede requerir dependencias del sistema. CI usa `npx playwright install --with-deps chromium webkit`. Playwright compila variantes estáticas para `/`, `/time-solutions-web/` y `/TIME-SOLUTIONS/`, más una compilación de `/TIME-SOLUTIONS/` con reparaciones ficticias. Usa los puertos 4321 a 4324, configurables con `E2E_ROOT_PORT`, `E2E_PROJECT_PORT`, `E2E_PAGES_PORT` y `E2E_REPAIRS_PORT`. Las capturas del portafolio se generan en `docs/screenshots/002/`. Las pruebas inspeccionan los enlaces comerciales localmente y las navegaciones de WhatsApp se interceptan con Playwright.

## GitHub Pages

La integración continua comprueba tipos, compila y ejecuta Playwright. El workflow de despliegue es manual y toma la subruta desde el alojamiento.

Cuando se autorice la demostración, habilita **Settings → Pages → Build and deployment → Source → GitHub Actions** y ejecuta **Demostración en GitHub Pages** desde Actions. El alojamiento provee la URL con HTTPS. Para habilitar indexación cuando se confirme la URL pública, configura `SITE_URL` como variable de Actions del repositorio o `publicUrl` en el archivo de configuración. La política predeterminada para una compilación sin URL pública es `noindex`.

Para comprobar la misma configuración localmente, ejecuta estos comandos con el origen real cuando esté disponible.

```bash
SITE_BASE=/TIME-SOLUTIONS/ npm run build
SITE_BASE=/TIME-SOLUTIONS/ npm run preview
```

Para un dominio raíz, compila con `SITE_BASE=/` o sin esa variable. Cualquier alojamiento estático puede servir `dist/` desde la ruta para la cual se compiló. El sitemap queda disponible al configurar el origen público. En alojamientos bajo subruta, `robots.txt` solo controla el rastreo si el alojamiento también lo sirve desde la raíz del dominio.

GitHub Pages es el destino de demostración técnica. Revisa las condiciones del proveedor antes de elegir el alojamiento comercial. [Guía de Astro para GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)

## Estado de la entrega

Quedan pendientes el consentimiento para publicar el WhatsApp personal del propietario, el contenido auténtico del portafolio y la confirmación de los demás datos comerciales. La revisión se realizó en navegadores automatizados. El [informe de implementación](docs/implementation-report.md) reúne los resultados y las limitaciones de la entrega inicial.
