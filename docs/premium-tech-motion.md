# TIME SOLUTIONS · Premium Tech Motion

## Resumen ejecutivo

El inicio y el portafolio comparten un sistema de movimiento basado en CSS y APIs nativas. La entrada del Hero acompaña la fotografía y los CTA con un circuito dorado de duración limitada. El resto de la página usa revelados al entrar en el viewport, interacciones en tarjetas y enlaces, un encabezado que responde al desplazamiento y un indicador de progreso. El HTML conserva el contenido comercial, las anclas, la semántica y la navegación entre documentos.

## Reconocimiento del repositorio

- Astro 7.4.14 genera HTML estático para `/` y `/reparaciones/`, además de `robots.txt` y el sitemap cuando hay un origen público. El inicio incluye Hero, beneficios, servicios, Nosotros, proceso, trabajos destacados cuando hay datos, FAQ, llamada a la acción, contacto y pie. El portafolio incluye un estado vacío y un catálogo filtrable cuando hay reparaciones en varias categorías.
- El proyecto usa Node.js 24.24.0 y npm 11.21.3 en este entorno, TypeScript 5.9.3, Tailwind CSS y su plugin Vite 4.3.5, Lucide Astro 1.87.0 y Playwright 1.65.2. No se encontró `AGENTS.md` en el repositorio ni en sus directorios ascendentes revisados.
- Los estilos existentes combinan negro `#080808`, dorados `#d4af37` y `#f5d76e`, Inter para texto y Space Grotesk para títulos. El contenedor llega a 81 rem y los cambios principales de composición ocurren a 33, 48 y 64 rem. El encabezado ya era sticky, el menú y las FAQ ya usaban `details` y el flotante ya cedía ante contenido cercano. El movimiento existente cubría transiciones de color de botones y desplazamiento suave en anclas.
- La configuración de Playwright compila la raíz, `/time-solutions-web/`, `/TIME-SOLUTIONS/` y una variante con reparaciones de prueba. Chromium y WebKit ejecutan las regresiones. CI ejecuta instalación, Astro Check, build y Playwright. El workflow de Pages usa la subruta del alojamiento y se inicia manualmente.

## Matriz de animaciones

| Animación | Estado | Componentes y técnica | Responsive | Movimiento reducido | Evidencia |
| --- | --- | --- | --- | --- | --- |
| Hero Cinematic Reveal | IMPLEMENTED | `Hero`, entrada CSS escalonada de texto y CTA. El título principal conserva opacidad completa y la foto tiene una capa de entrada | Recorrido y espera del segundo CTA menores bajo 48 rem | Estado final inmediato | Título, opacidad y CTA en Playwright. Capturas Hero |
| Animated Circuit Background | IMPLEMENTED | `HeroCircuit`, trazas y nodos SVG con hasta dos pulsos de longitud normalizada | Un pulso y trazas más tenues bajo 48 rem | Trazas estáticas | Activación, pausa al salir y ciclo de vida en Playwright |
| Scroll Reveal | IMPLEMENTED | Servicios, beneficios, proceso, Nosotros, contacto, FAQ, portafolio y pie. Un observador de revelado por documento y seis variantes mediante `data-reveal` | Recorrido de 12 px bajo 48 rem y movimiento lateral adaptado a vertical | El observador de efectos se desconecta y el contenido queda visible | Estado de revelado, limpieza y prueba sin JavaScript |
| Stagger Animation | IMPLEMENTED | `data-stagger` en rejillas y listas | 75 ms por posición hasta 225 ms en pantallas anchas. En móvil, 50 ms por posición hasta 100 ms | Estado final inmediato | Los primeros tres retrasos se registran en `animationstart` |
| Hover Lift | IMPLEMENTED | Tarjetas con enlace de servicio o reparación. Transformación de 6 px, borde y sombra | Hover en puntero preciso. Foco de teclado en cualquier ancho | Realce de borde en foco | Matriz de transformación y foco verificados |
| Golden Glow | IMPLEMENTED | Tarjetas, CTA, flotante y barra. Sombra dorada tenue y borde activo | Se activa por interacción compatible | Se conserva el realce estático de foco | Inspección de CSS y controles interactivos |
| Spotlight Effect | IMPLEMENTED | Tarjetas de servicios. Gradiente con coordenadas CSS y eventos delegados en la rejilla, agrupados por frame | Puntero preciso con hover, con exclusión explícita de eventos táctiles | Efecto y listeners desactivados | Coordenada local, salida del puntero y toque en Playwright |
| Button Shine Effect | IMPLEMENTED | Botones dorados y negros habilitados. Pseudo-elemento con un barrido CSS por hover o foco | En táctil se evita el hover simulado como activador | Destello desactivado | Animación del pseudo-elemento al enfocar el CTA y destino del enlace en Playwright |
| Animated Lucide Icons | IMPLEMENTED | Servicios, beneficios, proceso y botones con Lucide | Entrada breve o interacción de puntero preciso y foco | Iconos estáticos | Hover, foco y entrada de servicios en Playwright |
| Navbar Scroll Transition | IMPLEMENTED | `Header`, transición de fondo y borde con `aria-current="location"` en inicio | Mantiene la misma altura y funcionamiento en desktop y móvil | Actualización de estado inmediata | Encabezado activo y menú móvil en Playwright |
| Scroll Progress Indicator | IMPLEMENTED | Indicador dorado de 2 px. Timeline de raíz o CSS custom property con cálculo nativo de desplazamiento | Usa el alto del viewport y el rango del documento | Seguimiento directo del desplazamiento | Progreso en 0 %, 50 %, 100 % y fallback simulado |
| Text Reveal | IMPLEMENTED | Títulos de `SectionTitle` y `ContactBanner`, con opacidad y desplazamiento del nodo completo | Mantiene el ajuste natural de líneas | Títulos visibles desde el inicio | Headings accesibles, servicios y prueba sin JavaScript |
| Dynamic Glassmorphism | IMPLEMENTED | Encabezado desplazado y menú móvil. Fondo oscuro, borde dorado y blur de 10 px con fallback opaco | Se aplica a las superficies existentes | Fondo inmediato al cambiar de estado | Capturas posterior al scroll y regresiones del menú |
| Animated Gradients | IMPLEMENTED | Halo decorativo en el Hero, con transformación y opacidad durante 3.8 s | Contenedor acotado y recortado en móvil | Halo estático | Activación y pausa del circuito en Playwright |
| Floating Elements | IMPLEMENTED | Grupo de cuatro nodos SVG con recorrido máximo de 5 px en el Hero | Un solo grupo animado | Nodos estáticos | Iteración única y pausa del grupo en Playwright |
| Image Reveal + Image Zoom | IMPLEMENTED | Entrada de foto en Hero, Nosotros y tarjetas. Zoom de 3.5 % en contenedores con recorte | Conserva dimensiones, recorte, carga diferida y `srcset`. Hover preciso | Fotografías estáticas | Zoom calculado, imágenes de servicios y regresiones del portafolio |
| Accordion Animation | IMPLEMENTED | FAQ con `details`, rotación de Lucide y altura y opacidad de `::details-content` en navegadores compatibles. Alternativa de entrada por opacidad y cierre nativo | El alto sigue el contenido, incluso con texto en varias líneas | Apertura y cierre nativos inmediatos | Activación por Space, visibilidad de respuesta y operación sin JavaScript |
| WhatsApp Microinteraction | IMPLEMENTED | El icono del flotante entra con un pulso único cuando hay espacio, más realce de foco y hover | Respeta el área táctil, la zona segura y la lógica de colisión previa | Icono estático con foco visible | Destino de prueba, colisión y reaparición en las regresiones |
| Page Transitions | IMPLEMENTED | Fade nativo de 250 ms entre documentos del mismo origen. El navegador gestiona historial, scroll y foco | Compatible con cualquier ancho en motores que admiten la API | Opt-in desactivado | Chromium registra `pagereveal.viewTransition`. El historial se cubre en ambos motores |

## Decisiones de arquitectura

- `motion.css` centraliza los tokens de duración, curva, distancia, intensidad, límites responsive y reducción de movimiento. Los atributos `data-reveal`, `data-stagger`, `data-lift` y `data-image-zoom` aplican el sistema al HTML renderizado por Astro.
- El estado inicial de un revelado es visible. El módulo anima una vez al observar un elemento inicialmente bajo el viewport. Los destinos de ancla y el foco conservan la visibilidad. El título, los enlaces y las imágenes del Hero se sirven como HTML estático y la foto conserva `fetchpriority="high"`.
- El módulo cancela sus frames y listeners, desconecta observers en `pagehide` y reinicia el seguimiento cuando el documento vuelve desde BFCache. La observación separada del Hero permite pausar las capas decorativas fuera del viewport o con la pestaña oculta.
- El progreso nativo usa una declaración independiente de `animation-timeline` para conservarla tras la optimización CSS. El fallback reutiliza el frame que actualiza el encabezado. La navegación continúa mediante documentos estáticos y usa View Transitions del navegador donde hay soporte. [Timelines CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline) y [View Transitions entre documentos](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40view-transition).
- Las FAQ preservan el elemento nativo `details` con su grupo por nombre. El ajuste de altura se limita al panel expandible. El flotante mueve su icono dentro del área original, de modo que la geometría usada para detectar colisiones se conserva. [Elemento details](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) e [interpolación del tamaño intrínseco](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size).

## Archivos nuevos

| Ruta | Responsabilidad |
| --- | --- |
| `src/styles/motion.css` | Tokens, variantes, estados visuales, keyframes y preferencias de movimiento |
| `src/scripts/motion.ts` | Observación, estado del encabezado, cálculo alternativo de progreso, spotlight y ciclo de vida |
| `src/components/ui/HeroCircuit.astro` | Circuito SVG decorativo y capa ambiental del Hero |
| `tests/e2e/motion.spec.ts` | Pruebas de movimiento para Chromium y WebKit y capturas opcionales |
| `docs/premium-tech-motion.md` | Implementación y evidencia de validación |

## Archivos modificados

| Ruta | Cambio |
| --- | --- |
| `src/layouts/BaseLayout.astro` | Carga de la hoja y el módulo compartido. Posición explícita del enlace de salto en el orden de foco |
| `src/styles/global.css` | Selector de foto de servicio adaptado al contenedor, gestión del indicador de FAQ y preferencia trasladadas a la hoja de movimiento |
| `src/components/layout/{Header,Footer}.astro` | Barra decorativa y entradas escalonadas en el pie |
| `src/components/sections/{Hero,Benefits,Process,Services}.astro` | Circuito y entrada del Hero, revelado de rejillas e iconos |
| `src/components/sections/{About,Contact,ContactBanner,Faq,Gallery}.astro` | Revelados de contenido, contenedor de fotografía, icono de FAQ y escalonado de trabajos destacados |
| `src/components/ui/{ServiceCard,RepairCard,SectionTitle}.astro` | Variantes de movimiento, soporte de zoom y efectos de tarjetas |
| `src/components/ui/WhatsAppFloat.astro` | Entrada única del icono y nueva comprobación de colisiones al finalizar un revelado |
| `src/pages/reparaciones/index.astro` | Escalonado de la rejilla del portafolio |
| `tests/e2e/repairs.spec.ts` | Tolerancia de un píxel al ubicar un filtro cerca del flotante, con la comprobación de solapamiento y activación intacta |

## Rendimiento

Comparación local en Chromium 159.0.8154.6, con cinco cargas por variante y tamaño, contextos nuevos, movimiento habilitado, sin throttling y una ventana de observación de 1.4 s. Se sirvieron la compilación inicial y la final bajo la misma subruta de prueba. Los valores representan mediciones de laboratorio en el equipo de desarrollo.

| Viewport | LCP mediano inicial → final | CLS inicial → final |
| --- | ---: | ---: |
| 390 × 844 | 108 → 120 ms | 0.01230 → 0.01250 |
| 1440 × 900 | 124 → 140 ms | 0.00118 → 0.00118 |

La imagen siguió siendo el candidato de LCP en las 20 cargas. El HTML comprimido con gzip pasó de 14 396 a 18 254 bytes en Inicio y de 10 505 a 13 725 bytes en Reparaciones. La configuración existente incrusta el CSS y el JavaScript. Los recursos fotográficos y las fuentes conservan su peso.

El costo agregado se concentra en CSS y un módulo pequeño, sin dependencias adicionales. Los efectos usan principalmente `transform` y `opacity`. Las excepciones son el panel de FAQ que modifica su altura para desplazar el contenido, dos trazas SVG de duración limitada y el gradiente localizado de una tarjeta. Quedan pendientes las métricas de campo, Lighthouse y el perfilado en hardware móvil real.

## Accesibilidad

Se verificaron etiquetas y enlaces semánticos, foco visible, interacción mediante teclado, enlaces internos, FAQ nativa, puntero táctil emulado y navegación con JavaScript deshabilitado. El formulario conserva su dependencia previa de JavaScript y el enlace directo de contacto funciona como alternativa. El progreso, los nodos y las trazas SVG son decorativos. El modo de movimiento reducido deja visibles los estados finales, desactiva destellos, pulsos y spotlight, y mantiene el progreso ligado al scroll. El circuito dura hasta 4.15 s desde su activación y se pausa si sale de pantalla o la pestaña queda oculta.

## Inspección visual

Se revisaron el Hero y Servicios a 390 × 844 y 1440 × 900. En móvil se comprobó la lectura del título, los CTA apilados y el inicio de la foto. En escritorio se comprobó la integración lateral de la fotografía, las trazas de baja intensidad, el encabezado desplazado y la rejilla de tres columnas. Las capturas se guardan localmente en `.cache/motion-qa/`. Se pueden regenerar en PowerShell con `$env:CAPTURE_MOTION='1'; npm run test:e2e -- motion.spec.ts`.

## Resultados de pruebas

- La línea base pasó `npm run check` y `npm run build`. Playwright obtuvo 97 aprobadas de 98. WebKit en Windows omitía el enlace de salto con Tab. La posición explícita con `tabindex="0"` resolvió el problema en la comprobación comparativa del navegador.
- La versión final pasó `npm run check` con 42 archivos y cero errores, advertencias o sugerencias. `npm run build` generó las dos páginas estáticas y `robots.txt`.
- Con `CAPTURE_MOTION=1`, la suite final de `npm run test:e2e` obtuvo **114 aprobadas, 0 fallidas y 0 omitidas** en Chromium y WebKit. El total incluye 98 regresiones, 12 ejecuciones de casos de movimiento y 4 capturas opcionales. Pasaron las auditorías automatizadas WCAG 2.2 AA, las pruebas de 320 a 1920 px, las variantes de subruta, los enlaces de WhatsApp y el historial de navegación.
- El chequeo de tipos del proyecto es `npm run check`. La comprobación suplementaria `tsc --noEmit` devuelve dos diagnósticos TS2307 de `@lucide/astro` para su importación de `Icon.astro`. Ambos se reprodujeron compilando solo el módulo de datos de servicios preexistente con la configuración del repositorio. Astro Check resuelve esos imports.
- No hay scripts de lint ni de formato dedicados en el proyecto. Se usó `git diff --check` y se revisaron los espacios al final de línea en los archivos nuevos.
- El primer intento de iniciar Playwright en el entorno aislado devolvió `spawn EPERM`. Las ejecuciones de navegador se realizaron con permisos locales para lanzar sus procesos y servidores.

## Integridad de Git

La rama inicial era `main` siguiendo `origin/main`. El árbol inicial contenía cambios en `src/components/ui/WhatsAppFloat.astro`, `src/config/images.ts` y `tests/e2e/site.spec.ts`. Se conservó el ajuste de espera del flotante y se verificó que el diff de los otros dos archivos coincide con el inicial. El trabajo quedó en el árbol local, con las dependencias y los workflows en su versión previa. `git diff --check` pasó. Git informó el aviso de conversión LF a CRLF para el cambio preexistente en `src/config/images.ts`.

## Hallazgos y límites

- La cobertura de movimiento y responsive usa Chromium y WebKit automatizados. Las pruebas físicas, los lectores de pantalla y las métricas de campo siguen pendientes.
- Los navegadores sin soporte de View Transitions siguen usando su navegación habitual. Las FAQ usan opacidad de entrada y cierre nativo cuando no se puede interpolar el alto del panel.
- El chequeo directo con `tsc` conserva la incompatibilidad preexistente con los imports Astro de Lucide. El chequeo de Astro y la compilación de producción son los comandos aplicados por CI.

## Veredicto final

**PASS WITH NON-BLOCKING FINDINGS.** El build y la suite de navegador terminaron correctamente. La comprobación directa con `tsc` y la cobertura en hardware real quedan registradas como limitaciones.
