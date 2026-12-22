# Validación E.3

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 74/74 (68 de regresión + 6 nuevas) |
| Playwright | 26/26 (25 en la suite completa + 1 tras corregir el selector ambiguo de una prueba de regresión; 24 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas cubren rangos, saltos y límites de página, colecciones grandes, valores inválidos, estado vacío y deshabilitado, tamaños controlados, variante compacta y ajuste al reducir datos de la tabla. Stepper: orden, estado actual, completado y error, navegación hacia atrás o libre, pasos deshabilitados, modo informativo y colección vacía. El consumidor externo comprueba exports, tipos, SSR, ESM y aislamiento CSS. No se han cambiado dependencias ni lockfile.

Avisos no bloqueantes: chunk de catálogo 813,54 kB (249,08 kB gzip), consumidor 788,72 kB (242,32 kB gzip), avisos de Lucide/Browserslist/npm. No se certifica Safari/VoiceOver ni la integración CraftScript. Los listados y procesos del catálogo son ficticios, no llaman a un servicio real. El consumidor controla la carga, validaciones de negocio y persistencia.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Paginación y pasos»:

1. Selecciona páginas, incluida la última, y cambia la cantidad de registros por página. Comprueba el rango y la desactivación de Siguiente en la última página.
2. En «Proceso de alta», prueba el error simulado, su corrección, avance, regreso mediante un paso anterior y finalización.
3. En tema oscuro y ventana estrecha comprueba lectura y foco visible con Tab, sin desbordamiento horizontal. Verifica también Anterior/Siguiente en la tabla de clientes.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1–D.4 ni E.1–E.2.
