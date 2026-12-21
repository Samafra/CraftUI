# Validación B

21 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3 y Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm ci con lockfile actualizado | Correcta |
| npm run validate (build completo, tipado, consumidor externo) | Correcta |
| Vitest | 11/11 (6 de regresión + 5 nuevas) |
| Playwright | 6/6 (4 de regresión + 2 nuevas) |
| Contraste semántico | 44 parejas correctas (22 por tema) |
| axe, pantalla inicial en claro y oscuro | Sin infracciones detectadas de las reglas WCAG 2.0/2.1 A/AA seleccionadas |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron los modos claro/oscuro/sistema, la persistencia, la conservación de estado, el calendario y diálogo en portales, la selección de tabla y la legibilidad de botones deshabilitados. La revisión de capturas a 1440 px y 390 px detectó una transición intermedia de contraste pobre; se eliminó dicha transición, se repitió la validación completa y se verificó la captura final en ambos modos. No se guardan capturas ni artefactos generados en Git.

Avisos no bloqueantes: chunk JS del catálogo 635,63 kB (199,40 kB gzip), directivas «use client» ignoradas de Lucide, datos Browserslist antiguos y avisos npm del entorno. No se ha certificado Safari ni VoiceOver. CraftScript, el empaquetado público y licencia propia siguen pendientes según la hoja de ruta.

## Comprobaciones manuales mínimas

1. Ejecuta `npm ci && npm run validate && npm run dev:catalog`; cambia el selector Tema entre Claro, Oscuro y Sistema. Reabre/recarga y comprueba la preferencia.
2. En ambos temas revisa legibilidad de los botones (incluyendo deshabilitado), formulario, tabla, calendario y diálogo.
3. Entra en Fundamentos y comprueba paleta, tipografía, espaciado y 27 iconos.

Pendiente de confirmación por el usuario en su Mac.

## Cierre

El usuario confirmó las tres comprobaciones manuales y las validaciones automáticas de B antes de iniciar C.1.
