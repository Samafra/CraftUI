# Validación D.4

22 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 56/56 (50 de regresión + 6 nuevas) |
| Playwright | 20/20 (18 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron valores simples y extremos de slider, foco por teclado y puntero, límites, FormData de rangos, estado deshabilitado y error, selección real de archivos múltiples en Chromium, tipo aceptado, límites individual/total y cantidad, rechazo completo de selección inválida, limpieza, obligatoriedad, reset, validación cruzada y corrección, foco del resumen y ancho móvil de 390 px en tema oscuro. En jsdom la selección de archivos se simula; el envío de File real por FormData se comprueba en Chromium. Se ajustaron durante el desarrollo los selectores y las aserciones dirigidas; la suite general final pasó completa. El consumidor externo valida los nuevos exports, los tipos, SSR, ESM y el aislamiento CSS. No se modificaron las dependencias ni el lockfile.

Avisos no bloqueantes: chunk de catálogo 786,88 kB (241,28 kB gzip), consumidor 767,53 kB (235,75 kB gzip), directivas «use client» ignoradas de Lucide, avisos de Browserslist/npm. No se ha certificado Safari/VoiceOver ni la integración CraftScript. No se transmiten archivos a un servidor; no hay carga asíncrona, eliminación individual, vista previa ni zona dedicada de drag-and-drop. Slider no soporta orientación vertical o marcas. CraftForm agrupa restricciones nativas y reglas cruzadas síncronas; no es un gestor global de estado ni un cliente de red.

## Comprobaciones manuales mínimas

Ejecuta `npm ci && npm run validate && npm run dev:catalog`. En Formularios → Solicitud con adjuntos:

1. Ajusta la prioridad y los dos extremos del intervalo usando el trackpad o teclado. Comprueba los valores y límites.
2. Usa un archivo TXT/PDF ficticio (hasta 1 MiB); prueba un archivo mayor o selecciona tres archivos permitidos, comprueba el rechazo, limpia y vuelve a adjuntar uno o dos válidos.
3. Rellena el asunto y confirma los datos. Pon la prioridad por encima del máximo del intervalo: Preparar solicitud debe mostrar el error. Corrige el intervalo y guarda; revisa el resultado, tema oscuro y Restablecer solicitud.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1, D.2 ni D.3.
