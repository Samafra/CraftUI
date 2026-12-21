# Validación C.1

21 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3 y Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 18/18 (11 de regresión + 7 nuevas) |
| Playwright | 8/8 (6 de regresión + 2 nuevas) |
| Contraste semántico de B (regresión) | 44 parejas correctas |
| axe inicial en claro y oscuro | Sin infracciones detectadas de las reglas WCAG 2.0/2.1 A/AA seleccionadas |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron los siete componentes mediante la API pública, incluidos el contexto de GridItem anidado, ajuste de span y start, herencia de los gaps, semántica y nombres accesibles de paneles y separadores, CSS responsive en 390/900/1440 px, ambos temas, y la instalación externa por tarballs, TypeScript, ESM y SSR. Se ajustó la herencia de gaps por eje y se repitió la suite completa. Revisión visual final del layout en claro, oscuro y móvil (sin desbordamiento de página). No se incluyen capturas ni artefactos de build en el repositorio.

Avisos no bloqueantes: chunk de catálogo 642,10 kB (201,48 kB gzip), directivas «use client» ignoradas de Lucide, datos Browserslist antiguos y avisos npm del entorno. No se ha certificado Safari/VoiceOver ni la integración con CraftScript. Los breakpoints son de viewport; contenido con ancho intrínseco elevado requiere ajuste o scroll local en el consumidor.

## Comprobaciones manuales mínimas

1. Ejecuta `npm ci && npm run validate && npm run dev:catalog`; entra en Layout y reduce y amplía la ventana: las tarjetas deben reorganizarse y no desbordar la página.
2. Cambia de Claro a Oscuro y comprueba la legibilidad, paneles, separadores y espacio entre elementos.
3. Pulsa Ver detalle y Ocultar; comprueba que el contenido adicional aparece y desaparece sin romper la distribución.

El usuario confirmó las tres comprobaciones manuales y las validaciones automáticas en su Mac. C.1 cerrada.
