# Validación C.3

21 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado, consumidor externo) | Correcta |
| Vitest | 32/32 (24 de regresión + 8 nuevas) |
| Playwright | 12/12 (10 de regresión + 2 nuevas) |
| axe WCAG 2.0/2.1 A/AA seleccionadas | Sin infracciones detectadas en estados iniciales claro/oscuro y menú abierto oscuro |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron los contratos de los seis campos: atributos, etiquetas/ayuda/error, texto multilínea, valores numéricos (vacío, coma decimal y ajuste al límite/paso), selección booleana y mixta, selección única por identificador, teclado, solo lectura, deshabilitación y envío FormData. Se corrigió el paso de isInvalid sin error explícito para no enmascarar la validación nativa; se verificaron los bloqueos de envío por campos requeridos y el envío válido. Se verificaron los exports, tipos, SSR, ESM y aislamiento CSS del consumidor externo. Se revisó visualmente el formulario en claro, oscuro y 390 px.

Avisos no bloqueantes: chunk de catálogo 697,59 kB (217,46 kB gzip), consumidor 520,13 kB (162,49 kB gzip), directivas «use client» ignoradas de Lucide, datos Browserslist antiguos y avisos npm del entorno. No se ha certificado Safari/VoiceOver ni la integración CraftScript. Los mensajes nativos dependen del navegador, y el gestor completo de formularios queda para fases posteriores. El usuario solicitó continuar C.3 sin una confirmación explícita de las comprobaciones manuales de C.2; no se registra esa confirmación como realizada.

## Comprobaciones manuales mínimas

1. Ejecuta `npm ci && npm run validate && npm run dev:catalog`; en Formularios → Preferencias del cliente, escribe un correo y observaciones multilínea; comprueba el código de cliente de solo lectura y los errores de campos obligatorios al enviar.
2. Cambia Unidades (por ejemplo 3,5); usa los botones y verifica el límite 0–10. Recorre Canal preferido con flechas, activa el consentimiento y alterna Recibir avisos. Pulsa Guardar preferencias; comprueba que el resultado coincide con los datos.
3. Cambia entre Claro y Oscuro y reduce la ventana: comprueba legibilidad, foco, indicadores de selección, estado deshabilitado y distribución sin desbordamiento.

Pendiente de confirmación por el usuario en su Mac.
