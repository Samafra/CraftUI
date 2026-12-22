# Validación E.5

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 86/86 (80 de regresión + 6 nuevas) |
| Playwright | 31/31 (30 en la suite completa + 1 tras esperar la restauración de foco en el test; 28 de regresión + 3 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas cubren API anterior del diálogo, tamaños, descripción, confirmación y cierre controlados; bloqueo de cierre durante confirmLoading, restricciones de botón, confirmación con rol alertdialog y foco no destructivo, panel y pie configurable, activación/cierre de popover, tooltip por foco y Escape. Se usa el mismo shim de CSS.escape de E.1 solo en jsdom: Chromium usa la implementación real. El consumidor externo comprueba exports, tipos, SSR de superficies cerradas, ESM y aislamiento CSS. No se han cambiado dependencias ni lockfile.

Avisos no bloqueantes: chunk de catálogo 835,27 kB (255,17 kB gzip), consumidor 809,79 kB (248,83 kB gzip), avisos de Lucide/Browserslist/npm. No se certifica Safari/VoiceOver ni la integración CraftScript. El ejemplo de guardado es simulado; la aplicación controla la validación, trabajo asíncrono y cierre de éxito. Los portales de modales y popovers comparten la capa 50; las notificaciones permanecen por debajo.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Diálogos y paneles»:

1. Edita el expediente, verifica el botón desactivado sin nombre, guarda y prueba la confirmación de eliminación (Cancelar y Eliminar definitivamente).
2. Abre los paneles inicial, lateral e inferior, selecciona una prioridad y aplica el filtro. Prueba Escape y la recuperación del foco con Tab.
3. Abre y cierra Información del expediente, comprueba la ayuda contextual con puntero/teclado y revisa tema oscuro y ventana estrecha.

La implementación de E está completa. Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1–D.4 ni E.1–E.5.
