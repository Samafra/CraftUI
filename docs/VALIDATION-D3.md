# Validación D.3

22 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 50/50 (44 de regresión + 6 nuevas) |
| Playwright | 18/18 (16 de regresión + 2 nuevas; 17 correctas en ejecución general y 1 correcta en repetición dirigida tras precisar un selector de día ambiguo) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron fechas bisiestas ISO, obligatoriedad, ayuda, errores, día no disponible, campos deshabilitados y de solo lectura, los dos nombres de FormData de intervalo, rango diciembre-enero, edición segmentada y formato HH:mm:ss, rechazo del horario fuera de límites, tema oscuro, calendario a 390 px y recuperación de foco al pulsar Escape. El consumidor externo verifica los nuevos exports, los tipos, SSR, ESM y el aislamiento CSS. No se modificaron las dependencias ni el lockfile.

Avisos no bloqueantes: chunk de catálogo 763,48 kB (233,79 kB gzip), consumidor 746,05 kB (228,82 kB gzip), directivas «use client» ignoradas de Lucide, avisos de Browserslist/npm. No se ha certificado Safari/VoiceOver ni la integración CraftScript. El ejemplo utiliza datos ficticios; no hay fechas con zona horaria, recurrencias ni reservas reales. Se utiliza un único mes visible en el calendario para facilitar el uso en pantallas estrechas.

## Comprobaciones manuales mínimas

Ejecuta `npm ci && npm run validate && npm run dev:catalog`. En Formularios → Fechas y horas:

1. Abre Fecha de entrega, comprueba los límites diciembre 2026-enero 2027 y que el 25/12 no se puede seleccionar; elige una fecha válida.
2. En Periodo de reserva, selecciona el 23/12/2026 y, avanzando de mes, el 02/01/2027. Comprueba los dos extremos.
3. Ajusta Hora de entrega (08:00–18:00), prueba un valor inválido y después Guarda reserva con una hora válida. Revisa los datos ISO, hora de referencia de solo lectura y tema oscuro a ancho reducido.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1 ni D.2.
