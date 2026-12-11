# TS-MOTION-001-FIX-001 · Rendimiento y accesibilidad

## 1. Resumen ejecutivo

Se corrigió la duplicación de `aria-current` al reactivar Inicio y se redujo el trabajo de renderizado del circuito del Hero. La fotografía, los CTA, el halo, las seis pistas, los pulsos y el flotado de nodos siguen presentes. El ajuste no requiere dependencias, un router cliente ni cambios en la publicación estática.

## 2. Línea base

Se revisaron el informe original de Premium Tech Motion, el informe independiente de cierre, sus datos de rendimiento, el aislamiento de pintura y la grabación. Las evidencias nuevas están en `.cache/motion-fix-001/`. Se usó la compilación histórica previa a Premium Tech Motion como **A**, un build fresco del árbol al entrar a este trabajo como **B**, y la compilación corregida como **C**. A conserva la subruta de su compilación original. El servidor del benchmark resuelve el prefijo de sus recursos al servirlos en localhost.

La sonda independiente reprodujo Inicio y Contacto marcados simultáneamente en cada navegación, en Chromium y WebKit. En ambos, la vuelta real por historial de la sonda informó `persisted: false`, incluso al intentar habilitar BFCache en Chromium.

En un perfil inicial aislado de escritorio de aproximadamente 2.5 s, B registró 283 eventos Paint y 143 Layout. Al desactivar solo los pulsos, Paint bajó a 27 y Layout quedó en 142. Al desactivar solo los nodos, Layout bajó a 6 y Paint quedó en 276. Al desactivar solo el halo, se observaron 274 Paint y 143 Layout. Son controles en tiempo de ejecución, separados del benchmark final.

## 3. MOTION-F01 · Causa y resolución

**RESOLVED.** Al ejecutarse `pageshow` persistido, el controlador se creaba con `current` vacío, pero el DOM conservaba la marca de la sección anterior. El primer cálculo solo tenía información para agregar una nueva marca, no para retirar la anterior.

El scroll espía sigue determinando la sección a partir de los rectángulos y del borde inferior del encabezado. Al inicializarse o cambiar la sección, reconcilia todas las anclas administradas y retira las marcas obsoletas antes de marcar la sección activa con `aria-current="location"`. Escritorio y móvil reciben el mismo estado de sección en sus respectivos conjuntos. Reparaciones conserva su marca de documento `aria-current="page"` generada por Astro. La CSS visual continúa usando ese atributo y el menú conserva su manejo previo de apertura y foco.

La reactivación sintética pasó de dos marcas a una por conjunto en los dos motores. La prueba cubre el fallo original, anclas, scroll rápido, navegación de ida/vuelta repetida, historial adelante y atrás, cambio móvil/escritorio y diferencia entre marca de ubicación y marca de página. La restauración real **desde BFCache** permanece **NOT VERIFIED**.

## 4. MOTION-F02 · Causa y resolución

**RESOLVED** en las condiciones locales medidas. La traza atribuyó la pintura recurrente a la modificación de `stroke-dashoffset` y el layout recurrente al movimiento del grupo SVG de nodos.

La geometría de las pistas se mantiene como SVG estático. Cada pulso es una capa HTML estrecha que interpola `transform` sobre las mismas coordenadas y `opacity` durante el recorrido. Astro deriva los keyframes de los puntos de las pistas, distribuye los tramos por longitud y gira el segmento cerca de las esquinas. Los cuatro círculos se dibujan en un segundo SVG estático, dentro de un contenedor HTML que anima traslación y opacidad.

La prueba adicional de CPU y red limitadas reprodujo un salto de aproximadamente 508 px en una compilación intermedia. La foto del Hero podía pintar mientras el analizador HTML aún no había recibido el bloque de texto, al que CSS daba prioridad visual. Se ordenaron el texto, los CTA, la foto y el circuito en ese orden en el HTML y se mantuvo la prioridad de descarga de la foto. En la sonda que sirve HTML por partes, B pintó la foto en y=113 antes del título y después la movió a y=647, con un desplazamiento de .52325. C mostró primero título y CTA, la foto entró directamente en y=647 y el único desplazamiento registrado fue de .00448. [Diagnóstico de HTML por partes](../.cache/motion-fix-001/stream-order.json).

El observador actualizado toma la última intersección notificada y valida su señal antes de publicar estado. La pausa por viewport y visibilidad evita que las capas sigan avanzando fuera de vista. El cambio de movimiento reducido y `pagehide` invalidan observadores y listeners. Las pruebas simulan una entrega tardía tras desconectar el observador y verifican que el Hero conserva su estado.

## 5. Decisiones de renderizado

- El escenario conserva el recorte centrado del `viewBox` original mediante una escala calculada desde ancho y alto. Hay un pulso bajo 48 rem y dos en escritorio.
- Se prefirió interpolar transformaciones de capas HTML sobre coordenadas generadas a mantener el marcador dentro del SVG con `animateMotion` o depender de que el motor componga `offset-distance`. La comprobación de Paint y Layout respalda la decisión para Chromium. [Guía de animaciones de alto rendimiento](https://web.dev/articles/animations-guide).
- El halo conserva un gradiente estático sobre una capa que cambia posición, escala y opacidad. El aislamiento no lo señaló como causa principal. Las sombras de tarjetas y CTA siguen asociadas a interacción. Se evitó añadir filtros, rasterizados externos o `will-change` global.
- El título, la foto, los CTA y el circuito estático están presentes en el HTML inicial. Los efectos permanecen finitos y la foto conserva su prioridad de carga. Se mantuvo la semántica decorativa `aria-hidden`.

## 6. Matriz de rendimiento

`node scripts/benchmark-motion.mjs` compara A, B y C con contextos nuevos, caché desactivada, DPR 1, movimiento habilitado y tres repeticiones rotadas por perfil. Se traza desde la inicialización del documento durante 2.5 s, o 4.5 s en el perfil limitado. El perfil limitado usa CPU 4×, 150 ms de latencia y 200 kB/s de bajada. Los escenarios de actividad tienen ventanas de 1.2 s y miden scroll alternado, Hero fuera del viewport y visibilidad oculta simulada. El JSON contiene duraciones reales, costos normalizados por segundo y las fuentes de los desplazamientos. El CLS es el máximo de las ventanas de sesión dentro de la captura. [Método de agregación de CLS](https://web.dev/articles/cls). Se guardaron las trazas crudas de escritorio para los tres builds.

B y C se compilaron desde la raíz con `npm run build -- --outDir .cache/motion-fix-001/before` y su equivalente con `after`. El script acepta cuatro argumentos posicionales para repetir la comparación con otras rutas, en orden A, B, C y directorio de evidencias.

Chromium 159.0.8154.6. Medianas de tres ejecuciones por celda. Los corchetes muestran mínimo–máximo y los tiempos están en milisegundos.

| Perfil | LCP A / B / C | CLS A / B / C | Paint total A / B / C | Layout total A / B / C | Hilo principal A / B / C |
|---|---|---|---|---|---|
| Escritorio 1440 × 900 | 124 [120–152] / 140 / 140 | .00118 / .00118 / .00118 | 4.50 / 35.41 / 7.42 | 73.33 / 87.10 / 85.21 | 156.32 / 275.88 / 239.48 |
| Móvil 390 × 844 | 104 [104–124] / 120 [108–124] / 120 [120–124] | .01230 / .01250 / .01250 | 1.94 / 32.82 / 3.70 | 69.13 / 78.06 / 78.06 | 141.33 / 302.04 / 241.93 |
| Móvil con CPU y red limitadas | 1 764 [1 760–1 772] / 1 840 [1 828–1 844] / 1 856 [1 844–1 876] | .01230 / .01250 / .01230 | 46.59 / 279.04 / 46.50 | 445.83 / 632.35 / 488.94 | 1 760.03 / 3 059.45 / 2 779.24 |

| Perfil | Eventos Paint B → C | Eventos Layout B → C | Paint B → C, ms/s | Recalcular estilo B → C, ms/s |
|---|---:|---:|---:|---:|
| Escritorio | 295 [295–297] → 53, −82.0 % | 148 [147–149] → 11, −92.6 % | 14.13 → 2.95 | 16.27 → 18.43 |
| Móvil | 294 [292–294] → 44 [40–44], −85.0 % | 150 [149–150] → 11 [10–11], −92.7 % | 13.11 → 1.48 | 16.26 → 18.16 |
| CPU y red limitadas | 450 [436–456] → 69 [67–76], −84.7 % | 222 [218–227] → 16 [16–20], −92.8 % | 61.93 → 10.30 | 112.86 → 116.46 |

La reducción de eventos superó los objetivos de referencia en los tres perfiles. En la sonda de reposo de 2.5 s, B registró 283 Paint y 143 Layout, y el prototipo compuesto antes del ajuste del orden de HTML registró 40 Paint y 7 Layout. Con sus capas del circuito desactivadas, se observaron 26 Paint y 6 Layout. El tiempo de layout del benchmark final incluye la carga inicial del documento.

El LCP mediano local permaneció en 140 ms en escritorio y 120 ms en móvil. Bajo limitación quedó 16 ms por encima de B, con tres muestras por variante y rangos que se tocan. No se alcanzó el objetivo de acercar el LCP a A. El intervalo RAF mediano fue de 16.7 ms. En CPU limitada se observaron 14 → 16 tareas largas en total y el máximo bajó de 258 a 160 ms. Este recuento incluye inicialización, fuentes y otros trabajos del documento. No permite atribuir las dos tareas adicionales al circuito. La traza no aportó un contador de fotogramas perdidos utilizable.

En una iteración anterior al cambio de orden del HTML hubo valores atípicos de .35822 en B y .52903 en el prototipo. La sonda de atribución volvió a detectar el desplazamiento de la foto y motivó la corrección. En la corrida final, el CLS limitado quedó entre .01230 y .01250 para B y C, sin desplazamientos individuales mayores de .03. Esta corrida breve no establece una distribución de campo.

| Actividad de escritorio | Paint B → C | Layout B → C | Hilo principal B → C |
|---|---:|---:|---:|
| Scroll alternado, 1.2 s | 371 → 382 | 92 → 89 | 251.69 → 271.08 ms |
| Hero fuera del viewport, 1.2 s | 117 → 119 | 49 → 50 | 116.16 → 117.76 ms |
| Visibilidad oculta simulada, 1.2 s | 25 → 14 | 5 → 5 | 51.99 → 61.15 ms |

El circuito quedó pausado en todas las muestras ocultas y fuera del viewport. El scroll alternado mide la página completa y el tiempo de hilo principal fue mayor en C, con rangos de 223–252 ms en B y 270–328 ms en C. La optimización se concentra en el Hero durante la reproducción. El scroll extremo y el recálculo de estilos conservan margen de mejora.

| Recursos en bytes | Inicio B → C | Reparaciones B → C |
|---|---:|---:|
| CSS inline bruto | 34 924 → 37 611 | 36 889 → 37 415 |
| Módulos JS inline brutos | 7 465 → 7 545 | 6 861 → 6 941 |
| HTML comprimido gzip | 18 169 → 18 662 | 13 648 → 13 804 |

[Datos del benchmark](../.cache/motion-fix-001/release/benchmark.json) y trazas comprimidas [A](../.cache/motion-fix-001/release/trace-A-desktop.json.gz), [B](../.cache/motion-fix-001/release/trace-B-desktop.json.gz), [C](../.cache/motion-fix-001/release/trace-C-desktop.json.gz).

## 7. Preservación visual

Se compararon videos y fotogramas a 1440 × 900 y 390 × 844 con el movimiento habilitado. Se conservan el encuadre, la jerarquía, el color y la relación de las pistas con el texto. El pulso nuevo es ligeramente más corto y gira como un segmento al cruzar una esquina, donde antes el trazo luminoso podía doblarse sobre dos tramos simultáneamente. La diferencia se limita a la decoración durante el movimiento. Tras asentarse, la comparación RGB encontró 2 640 de 1 296 000 píxeles con diferencia superior a dos niveles por canal en escritorio y 1 de 329 160 en móvil. Estas cifras describen las capturas y pueden incluir diferencias de antialiasing.

- Escritorio [antes](../.cache/motion-fix-001/visual-release/before-1440-1350.png) y [después](../.cache/motion-fix-001/visual-release/after-1440-1350.png).
- Móvil [antes](../.cache/motion-fix-001/visual-release/before-390-1350.png) y [después](../.cache/motion-fix-001/visual-release/after-390-1350.png).
- Grabaciones de escritorio [antes](../.cache/motion-fix-001/visual-release/before-1440.webm) y [después](../.cache/motion-fix-001/visual-release/after-1440.webm), y móvil [antes](../.cache/motion-fix-001/visual-release/before-390.webm) y [después](../.cache/motion-fix-001/visual-release/after-390.webm).

## 8. Accesibilidad

Se revalidaron la semántica del enlace actual, teclado y foco visible, anclas, CTA, contenido sin JavaScript, interacción táctil y cambios dinámicos de movimiento reducido. Los pulsos y nodos se mantienen fuera del árbol accesible. La decoración automática dura hasta 4.15 s de reproducción activa y el movimiento reducido conserva la composición estática. La ocultación se simuló al nivel de `document.hidden` y `visibilitychange`. Esta prueba no equivale a medir una pestaña real en segundo plano.

## 9. Pruebas

| Comando o escenario | Resultado |
|---|---|
| `npm run check` | 44 archivos, 0 errores, advertencias o sugerencias |
| `npm run build` | Inicio, Reparaciones y robots.txt generados |
| `CAPTURE_MOTION=1 npm run test:e2e` | 118 aprobadas, 0 fallidas, en Chromium y WebKit |
| Responsive y accesibilidad | Anchos de 320 a 1920 px en Inicio y Reparaciones, auditorías axe y variantes de GitHub Pages aprobadas |
| `git diff --check` | Código de salida 0 |

`tsc --noEmit` reprodujo los mismos dos TS2307 de Lucide para `./Icon.astro` ya documentados y confirmados en HEAD durante la auditoría. Astro Check resuelve las importaciones del proyecto. Se mantuvieron las 114 ejecuciones originales, incluidas las capturas opcionales habilitadas mediante `CAPTURE_MOTION=1`, y se añadieron dos casos ejecutados por ambos motores.

## 10. Archivos

| Archivo | Cambio |
|---|---|
| `src/scripts/motion.ts` | Reconciliación de estado de navegación e invalidación de callbacks obsoletos |
| `src/components/ui/HeroCircuit.astro` | Geometría fija, pulsos sobre coordenadas compartidas y nodos dentro de una capa HTML |
| `src/components/sections/Hero.astro` | Orden de HTML coherente con la lectura y presentación del Hero |
| `src/styles/motion.css` | Composición del escenario, transformaciones, opacidad y estados de pausa |
| `tests/e2e/motion-hardening.spec.ts` | Regresión de navegación y pruebas de movimiento y lifecycle |
| `scripts/benchmark-motion.mjs` | Benchmark local reproducible y exportación de evidencias |
| `docs/premium-tech-motion-fix-001.md` | Informe y vínculos a pruebas y capturas |

## 11. Integridad de Git

HEAD y la referencia local `origin/main` permanecieron en `ed96bc4ab870456264c97f509578acc0e6648211`. El manifiesto inicial tenía 92 archivos versionados o no ignorados. 88 conservaron exactamente sus hashes y los cuatro archivos de implementación cambiaron dentro del alcance descrito. Se añadieron la prueba, el benchmark y este informe. No se realizaron commits, push ni despliegues.

La espera previa del flotante, su destino comercial, la configuración de imágenes y la prueba original se conservaron. El diff combinado de `src/config/images.ts` y `tests/e2e/site.spec.ts` conserva el hash `28573cd17d71dbe89a259c3137cb91b4bc3250a1`. Se preservaron los workflows, las dependencias y los archivos de la auditoría original. Git solo avisó de la conversión LF a CRLF en el cambio previo de `src/config/images.ts`.

## 12. Riesgos y límites

Quedan pendientes dispositivos físicos, lectores de pantalla, una restauración real desde BFCache, pestaña oculta real, consumo energético y métricas de campo. La estabilidad de cuadros se estima con intervalos de RAF y no sustituye el recuento de fotogramas perdidos en un dispositivo. La atribución de costos se midió en Chromium. WebKit se validó funcional y visualmente mediante las ejecuciones del navegador, sin inferir equivalencia de trazas de rendimiento.

## 13. Veredicto

**PASS WITH NON-BLOCKING FINDINGS.** MOTION-F01 y MOTION-F02 están resueltos dentro del alcance verificado. Se conservan las interacciones y la composición, pasaron las 118 ejecuciones y quedaron respaldadas las mejoras de pintura, layout y orden de carga del Hero. BFCache real, QA física y las métricas de campo quedan pendientes para la revisión posterior.
