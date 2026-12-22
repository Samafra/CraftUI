# Validación D.2

22 de diciembre de 2026. Linux x86_64; Chromium externo al repositorio.

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 44/44 (38 de regresión + 6 nuevas) |
| Playwright | 16/16 (14 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se comprobaron selección y limpieza, valores de formulario, opciones deshabilitadas, obligatoriedad, etiquetas y errores, recuperación de foco, filtrado local con acentos, Escape, selección múltiple y serialización mediante FormData.getAll. El consumidor externo verifica los nuevos exports, los tipos, SSR, ESM y el aislamiento CSS. El catálogo se revisó en tema claro y oscuro, y a ancho móvil. Las dependencias y el lockfile no cambian.

Avisos no bloqueantes: chunk de catálogo 745,22 kB (229,31 kB gzip), consumidor 598,40 kB (183,17 kB gzip), directivas «use client» ignoradas de Lucide, avisos de Browserslist/npm. No se ha certificado Safari/VoiceOver ni la integración CraftScript. El filtrado de ComboBox es local; no hay búsqueda remota, chips ni búsqueda interna en MultiSelect. Select y MultiSelect no ofrecen readOnly.

## Comprobaciones manuales mínimas

Ejecuta `npm ci && npm run validate && npm run dev:catalog`. En Formularios → Selectores avanzados:

1. Selecciona una prioridad y revisa la descripción y la opción deshabilitada. Limpia el campo y comprueba que no permite enviar el formulario vacío.
2. En Ciudad escribe «malaga», selecciona Málaga y prueba una búsqueda sin resultados seguida de Escape para recuperar la selección.
3. En Equipos selecciona y deselecciona varias opciones y guarda con todos los campos requeridos completos. Comprueba los identificadores del resultado y el tema oscuro a ancho reducido.

Pendiente de confirmación en el Mac del usuario. No se registra una confirmación manual explícita de C.2, C.3 ni D.1.
