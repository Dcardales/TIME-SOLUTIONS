# TIME-SOLUTIONS · Informe de implementación

## TIME-SOLUTIONS-002 · Portafolio y activación de WhatsApp

**Estado · PARTIAL para publicación.** La implementación y las pruebas técnicas aprobaron. El catálogo permanece vacío hasta recibir fotografías auténticas y autorizadas. Se configuró el número personal de WhatsApp indicado por el propietario, pero su publicación definitiva y cualquier despliegue quedan pendientes de su consentimiento.

### Cambios y arquitectura

La solución conserva Astro estático y define el modelo estricto `Repair` en `src/data/repairs.ts`. El inicio reutiliza `RepairCard` y presenta hasta seis trabajos destacados. `/reparaciones/` comparte el encabezado, pie y estilos del sitio. Las fichas se generan en HTML y funcionan sin JavaScript. El filtro aparece con dos o más categorías ocupadas y usa controles de radio que se ajustan a pantallas estrechas. Las fixtures viven exclusivamente en `tests/fixtures/` y se incorporan a una compilación de prueba separada. La compilación comercial no las incluye.

La colección productiva quedó vacía porque aún no hay fotografías auténticas autorizadas. El inicio oculta los destacados y el portafolio presenta un estado vacío con acceso al inicio y al contacto. El README documenta cómo agregar fichas, imágenes, datos opcionales y destacados. Las fotos se guardan en `public/images/repairs/<id>/`.

WhatsApp se configura en `src/config/site.ts` como Colombia y `+57 321 557 6118`. Los componentes derivan el enlace `https://wa.me/573215576118`. Los accesos generales usan el mensaje solicitado. Los servicios, fichas y formulario conservan sus mensajes específicos. Playwright interceptó los enlaces y no se enviaron mensajes. El icono verde local se atribuye a WhatsApp mediante [el archivo de Wikimedia Commons](https://meta.wikimedia.org/wiki/File:WhatsApp_Logo_green.svg), que identifica su origen en las normas de marca de Meta.

| Área | Archivos principales |
| --- | --- |
| Número y mensajes WhatsApp | `src/config/site.ts`, `src/config/contact.ts`, `src/utils/whatsapp.ts`, `src/components/ui/WhatsAppFloat.astro` |
| Modelo, tarjetas y rutas | `src/data/repairs.ts`, `src/components/ui/RepairCard.astro`, `src/components/sections/Gallery.astro`, `src/pages/reparaciones/index.astro`, `src/components/layout/` |
| Estilos y pruebas | `src/styles/global.css`, `playwright.config.ts`, `tests/e2e/repairs.spec.ts`, `tests/fixtures/` |
| Fotos autorizadas | `public/images/repairs/` |
| Guía y capturas | `README.md`, `docs/screenshots/002/` |

### Pruebas y capturas

| Validación | Resultado |
| --- | --- |
| `npm ci` | Aprobado con el lockfile y la caché local en modo offline. El primer intento falló porque este entorno no resolvió `registry.npmjs.org`. |
| `npm run check` | Aprobado, 38 archivos, sin errores, avisos ni sugerencias. |
| `npm run build` | Aprobado, genera el inicio, `/reparaciones/` y `robots.txt`. |
| `npm run test:e2e` | Aprobado, 92 pruebas en Chromium y WebKit. Incluye navegación, catálogo vacío, fixtures con varios trabajos, categorías, fotos opcionales, enlaces y mensajes WhatsApp, control flotante, ausencia de colisiones, WCAG automatizada y regresiones del FIX-001. |
| Responsive y GitHub Pages | Aprobado a 320, 360, 375, 390, 414, 430, 768, 1024, 1440 y 1920 px, con orientación horizontal y texto al 200 %. Se verificaron rutas y recursos bajo `/TIME-SOLUTIONS/`. |
| `git diff --check` | Aprobado. |
| Logo original | `public/images/logo.png` coincide byte a byte con `logo`. |

Las capturas de Chromium de inicio y portafolio usan fixtures de prueba, además de capturas de la página real vacía. Se generaron a 320 × 568, 390 × 844 y 1440 × 900 en [docs/screenshots/002](screenshots/002/). Las imágenes ficticias no son evidencia de reparaciones.

### Pendientes de publicación

Obtén el consentimiento del propietario antes de publicar su WhatsApp personal. Agrega trabajos solo cuando existan resultados verificables y fotos autorizadas. La implementación no se desplegó, no se hicieron commits ni push. También siguen pendientes los demás datos comerciales y el dominio público.

El informe de TIME-SOLUTIONS-001 que sigue conserva el historial de esa entrega. Sus referencias a la galería antigua y a WhatsApp pendiente corresponden a su fecha original y las actualiza este apartado.

## TIME-SOLUTIONS-002-FIX-001 · Estabilidad y colisiones responsive

**Estado · PARTIAL.** Chromium aprobó las 48 pruebas descubiertas. WebKit no pudo iniciar en este host: el lanzamiento devuelve el mensaje oficial de Playwright de dependencias de sistema ausentes y recomienda instalar `libavif13`. La instalación de dependencias del sistema fue rechazada por la revisión automática de permisos por ser un cambio privilegiado persistente. No se alteraron las aserciones, no se agregaron reintentos y WebKit no se deshabilitó. El servidor de pruebas sí arrancó correctamente cuando se permitió el acceso local requerido.

El informe de auditoría anterior registraba tres expiraciones de WebKit durante `beforeEach`/configuración, sin fallos de aserciones. En esta ejecución se confirmó que Playwright tenía sus binarios descargados, pero no podía iniciar el motor por dependencias del host (faltan, entre otras, bibliotecas WebKitGTK/JavaScriptCore y `libavif13`). La limitación actual confirma la causa ambiental de los bloqueos de arranque en este host; no permite probar si los tres timeouts del host original tenían exactamente el mismo origen. WebKit quedó serializado a un worker para reducir competencia por recursos en los runners limitados; no se aumentaron los timeouts ni se añadieron reintentos.

El flotante ahora examina el área realmente ocupada por texto, imágenes y controles, con un margen libre de 10 px. Se oculta temporalmente cuando el contenido relevante entra en su espacio, y vuelve al despejarse; conserva el tamaño móvil de 56 px, el control de escritorio, safe areas y las reglas de foco del formulario/menú. Las pruebas cruzan su posición con tarjetas, comparaciones de imágenes, filtros, CTA y pie de página en siete dimensiones y posiciones de scroll. La matriz de inicio y portafolio incluye ahora 11 anchos, incluido 1280 px.

| Validación | Resultado |
| --- | --- |
| `npm ci` | Aprobado con `npm_config_offline=true`: 293 paquetes instalados, 300 auditados, 0 vulnerabilidades. El DNS hacia `registry.npmjs.org` no estuvo disponible en línea; no se cambió el registro ni el lockfile. |
| `npm run check` | Aprobado, 38 archivos, 0 errores, 0 avisos, 0 sugerencias. |
| `npm run build` | Aprobado, compilación estática de dos páginas. |
| E2E Chromium | Dos ejecuciones completas reproducibles: 48 descubiertas por ejecución, 48 aprobadas, 0 fallidas, 0 omitidas en cada una. |
| E2E WebKit | 48 descubiertas; una prueba de arranque intentada y fallida antes de sus aserciones por dependencias faltantes, 47 no ejecutadas, 0 aprobadas, 0 omitidas. No se puede declarar la suite completa. |
| `git diff --check` | Aprobado. |

Las capturas antes/después bajo `docs/screenshots/002/` muestran la colisión con la fotografía a 320 × 568 y el texto de tarjeta a 1440 × 900, y el estado despejado después del cambio. Se generaron exclusivamente con fixtures aislados, no son evidencia comercial. `CAPTURE_FLOAT_FIX=1 npm run test:e2e -- --project=chromium -g 'cede a texto'` vuelve a generarlas. La colección productiva sigue vacía y no se enviaron mensajes reales.

El cambio no se ha desplegado. No se hicieron commits ni push. La implementación puede validarse en Chromium, pero la preparación técnica completa requiere instalar las dependencias oficiales de WebKit en un entorno autorizado y repetir las 48 pruebas allí.

Una ejecución Chromium adicional, iniciada sin `PLAYWRIGHT_BROWSERS_PATH`, no encontró los binarios instalados en `/tmp` y se interrumpió después de reportar 10 fallos de arranque, 1 caso interrumpido y 37 casos no ejecutados. No refleja fallos de producto y no se contabiliza como suite aprobada; las dos ejecuciones completas se repitieron después con la ruta de navegadores correcta y aprobaron 48/48.

---

## TIME-SOLUTIONS-001 · Informe de implementación

**Estado final · PASS técnico.** Las pruebas funcionales y responsive, la accesibilidad automatizada y la compilación estática aprobaron. La activación comercial depende del número de WhatsApp y los datos pendientes del propietario.

## Alcance y arquitectura

La entrega es una landing comercial estática en español de Colombia. Astro renderiza HTML y la hoja de estilos se compila con Tailwind CSS. TypeScript se verifica en modo estricto. Lucide se renderiza como iconografía estática y las fuentes Inter y Space Grotesk se sirven desde el sitio. Dos scripts pequeños gestionan el menú móvil y el formulario. La compilación final entrega 1.549 bytes de JavaScript de interfaz sin comprimir. Las preguntas frecuentes usan controles HTML nativos.

| Entregable | Archivos |
| --- | --- |
| Página, SEO, sitemap y robots | `src/pages/`, `src/layouts/BaseLayout.astro`, `astro.config.mjs` |
| Barra superior, navegación y footer | `src/components/layout/` |
| Hero, beneficios, servicios, nosotros, proceso, galería, preguntas frecuentes, banner y contacto | `src/components/sections/` |
| Marca, títulos, tarjeta de servicio y WhatsApp flotante | `src/components/ui/` |
| Configuración comercial, catálogo, galería, preguntas y proceso | `src/config/`, `src/data/` |
| Rutas de recursos, formatos y mensajes de WhatsApp | `src/utils/` |
| Estilos y recursos de producción | `src/styles/global.css`, `public/` |
| npm, TypeScript, exclusiones y lockfile | `package.json`, `package-lock.json`, `tsconfig.json`, `.gitignore`, `scripts/astro-compat.mjs` |
| Playwright, CI y despliegue manual | `playwright.config.ts`, `tests/e2e/`, `.github/workflows/` |
| Documentación y evidencia visual | `README.md`, `docs/implementation-report.md`, `docs/screenshots/`, `docs/lighthouse-summary.json` |

## Diseño y recursos

La vista solicitada de ThemeForest no respondió. La demo pública del autor permitió revisar su navegación, la llamada comercial sobre el banner, los bloques de beneficios y servicios, la presentación de empresa y el cierre de contacto. La implementación adapta esa secuencia a una landing de una sola página. La portada es fija y combina una fotografía de electrónica con un título de alto contraste. El catálogo claro contrasta con el encabezado, la portada, la presentación del negocio y el pie oscuros. En móviles, la fotografía se sitúa debajo del texto y las acciones. [Ficha de ElectroServ](https://themeforest.net/item/electroserv-electrical-repair-service/20762180) · [Demo del autor](https://electroserv.ancorathemes.com/)

| Recurso | Origen y uso |
| --- | --- |
| `logo`, `public/images/logo.png` | Logo del propietario. La copia coincide byte a byte con el archivo preexistente. |
| `public/images/logo-128.webp`, `public/favicon.png` | Versiones reducidas del logo oficial, con la composición y los colores del original. |
| `public/images/hero-*.webp` | Imagen ilustrativa original generada con ImageGen. Petición visual aplicada: manos soldando un circuito en un banco oscuro, con luz editorial cálida y sin marca. |
| `public/images/services/*.webp` | Seis paneles generados con ImageGen y recortados para el catálogo. Petición visual aplicada: televisor abierto, placa electrónica, cámaras CCTV, limpieza de ventilador, multímetro y herramientas de precisión. |
| `public/images/workbench-*.webp` | Imagen ilustrativa original generada con ImageGen. Petición visual aplicada: banco de electrónica vacío, herramientas ordenadas e iluminación de trabajo cálida. |
| Inter, Space Grotesk, Lucide | Introducidos mediante Fontsource y Lucide. Las tipografías usan SIL Open Font License 1.1 y Lucide usa ISC. Los paquetes incluyen sus textos de licencia. |

Las imágenes ilustrativas se entregaron como WebP local. La portada tiene prioridad de carga y el catálogo, el banco de trabajo y la galería usan carga diferida. Las imágenes de ImageGen son recursos generados para este proyecto y no proceden de un banco externo ni de la plantilla. La galería de trabajos requiere fotos auténticas con permiso de uso.

## Publicación y datos pendientes

GitHub Pages está preparado para un dominio raíz o una subruta. El flujo de despliegue requiere ejecución manual. La habilitación del alojamiento, el HTTPS real y la publicación quedan pendientes de autorización. Cuando se confirme la URL pública, el build generará canonical, imagen Open Graph absoluta y sitemap. La demostración sin URL pública conserva la etiqueta `noindex`.

Información pendiente del propietario: WhatsApp, teléfono, correo, ciudad, dirección, horarios, cobertura, perfiles sociales, URL pública, aprobación final del catálogo y fotografías reales. Mientras falte un WhatsApp válido, el sitio deshabilita el envío y oculta los enlaces directos y el control flotante.

## Validación de entrega

| Validación | Resultado |
| --- | --- |
| `npm ci --offline --no-audit` | Instalación limpia desde el lockfile final y la caché local de npm. |
| `npm run check` | 31 archivos revisados, 0 errores, 0 advertencias y 0 sugerencias. |
| `npm run build` | 1 página HTML estática y `robots.txt` en `dist/`. |
| Compilación de prueba en `/time-solutions-web/` | Página, recursos, canonical, `robots.txt` y sitemap accesibles. Se usó un origen reservado para pruebas. |
| `npm run test:e2e` | 32 pruebas aprobadas, 16 en Chromium 159 y 16 en WebKit 27.2. |
| `git diff --check` | Aprobado. Se revisaron también los espacios finales en los archivos de texto nuevos. |

Las pruebas verificaron carga y navegación, menú móvil con teclado y Escape, acordeón, validación del formulario, codificación de tildes, signos y saltos de línea en WhatsApp, estado sin número disponible, dimensiones táctiles, imágenes y errores de consola. Axe no reportó infracciones automáticas con las etiquetas de WCAG 2.2 AA incluidas. El mensaje de prueba se interceptó antes de contactar WhatsApp.

Se usó Node.js 24.18.1 con npm 11.16.0. El compilador nativo de Astro 7.4.14 devolvía SIGILL en el procesador local al ejecutar una instrucción BMI2. Se reinstaló la versión final de Astro tras comprobar avisos de seguridad aplicables a la rama 6 y se usó el compilador WebAssembly oficial en la caché del proyecto. El [README](../README.md) documenta la configuración. Chromium y WebKit se ejecutaron en el entorno local de Playwright. WebKit necesitó bibliotecas aisladas en la caché local y composición por software. Las pruebas cubren los motores y las resoluciones indicadas mediante emulación. Quedan fuera de esta evidencia los dispositivos físicos, la apertura de la app con el número comercial y la navegación asistida manual.

## Evidencia responsive

| Viewport probado | Columnas del catálogo | Chromium / WebKit | Captura de Chromium |
| --- | --- | --- | --- |
| 320 × 800 | 1 | Aprobado / Aprobado | |
| 360 × 800 | 1 | Aprobado / Aprobado | [360 × 800](screenshots/360x800.png) |
| 375 × 800 | 1 | Aprobado / Aprobado | |
| 390 × 844 | 1 | Aprobado / Aprobado | [390 × 844](screenshots/390x844.png) |
| 414 × 800 | 1 | Aprobado / Aprobado | |
| 430 × 800 | 1 | Aprobado / Aprobado | |
| 768 × 1024 | 2 | Aprobado / Aprobado | [768 × 1024](screenshots/768x1024.png) |
| 1024 × 800 | 3 | Aprobado / Aprobado | |
| 1280 × 800 | 3 | Aprobado / Aprobado | |
| 1440 × 900 | 3 | Aprobado / Aprobado | [1440 × 900](screenshots/1440x900.png) |
| 1920 × 800 | 3 | Aprobado / Aprobado | |
| 844 × 390 | 2 | Aprobado / Aprobado | |

Las cuatro capturas muestran la página completa y se inspeccionaron visualmente para revisar legibilidad, espaciado, jerarquía y encuadre. Los anchos de la tabla pasaron las comprobaciones de desbordamiento horizontal y tamaño táctil de las llamadas principales. El formulario y el control flotante también se verificaron a 320 × 640 con WhatsApp configurado.

## Lighthouse

Lighthouse 13.7.0 evaluó las compilaciones finales en Chromium headless con el perfil móvil y limitación simulada. Se ejecutó localmente sin Playwright en paralelo. El [resumen de la medición](lighthouse-summary.json) incluye los valores originales y el entorno de navegador.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Demostración sin URL pública | 85 | 100 | 100 | 66 | 2,3 s | 530 ms | 0 |
| Subruta con URL pública simulada | 87 | 100 | 100 | 100 | 1,7 s | 510 ms | 0 |

El rendimiento quedó por debajo del objetivo orientativo de 90. La auditoría registró tiempo de bloqueo del hilo principal en ambos perfiles. El SEO de la demostración bajó por la etiqueta `noindex` deliberada. El 100 de SEO corresponde a la configuración pública simulada y queda pendiente una medición del dominio definitivo.

## Estado de Git

`main` y la referencia local `origin/main` siguen en el commit `447d25f`. El README está modificado y los archivos del proyecto son nuevos en el árbol de trabajo. El archivo `logo` ya estaba presente como archivo sin seguimiento al empezar y se conservó. No hubo commits, push, publicación ni cambios de configuración remota.
