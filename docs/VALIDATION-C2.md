# Validación C.2

21 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build limpio, tipado, consumidor externo) | Correcta |
| Vitest | 24/24 (18 de regresión + 6 nuevas) |
| Playwright | 10/10 (8 de regresión + 2 nuevas) |
| Contraste semántico de B (regresión) | 44 parejas correctas |
| axe WCAG 2.0/2.1 A/AA seleccionadas | Sin infracciones detectadas en estados iniciales claro/oscuro y menú abierto oscuro |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se verificaron los contratos de los cinco componentes de acción, herencia de grupos, bloqueo por disabled/loading, nombre accesible de iconos, separación de acciones, teclado y restauración del foco en menús, menú oscuro y ancho móvil. Las pruebas aceptan aria-haspopup="true" o "menu", equivalentes para un menú. La fixture externa usa los nuevos exports y comprueba SSR, ESM y aislamiento CSS. Se revisó visualmente el catálogo en ambos temas y se agregó un separador visible al botón dividido; la suite final pasó después del ajuste.

Avisos no bloqueantes: chunk de catálogo 660,06 kB (206,91 kB gzip), directivas «use client» ignoradas de Lucide, datos Browserslist antiguos y avisos npm del entorno. No se ha certificado Safari/VoiceOver ni la integración con CraftScript. Los menús son de un nivel y acciones sin selección persistente; el tooltip visual y toolbar con navegación por flechas quedan fuera del alcance.

## Comprobaciones manuales mínimas

1. Ejecuta `npm ci && npm run validate && npm run dev:catalog`; entra en Acciones. Pulsa Descargar, los iconos Crear/Editar y Vista lista/detalle; comprueba el mensaje y que Borrar permanece deshabilitado.
2. En Acciones de cliente, abre el menú con el teclado: recorre las opciones con flechas (se omite Duplicar no disponible), cierra con Escape (foco devuelto al activador) y vuelve a abrir para elegir Exportar.
3. Pulsa Guardar registro y luego la flecha del botón dividido: elige Guardar borrador y comprueba mensajes independientes. Cambia a Oscuro y verifica la legibilidad y el menú.

Pendiente de confirmación por el usuario en su Mac.
