# Validación E.4

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo, tipado y consumidor externo) | Correcta |
| Vitest | 80/80 (74 de regresión + 6 nuevas) |
| Playwright | 28/28 (26 de regresión + 2 nuevas) |
| axe WCAG A/AA seleccionadas | Sin infracciones detectadas en los estados comprobados de la suite |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas cubren severidad, anuncios y cierre controlado de avisos; texto accesible del spinner y skeleton decorativo acotado; rango de progreso, límites e indeterminación; acción de estado vacío; notificaciones controladas con anuncios y foco de cierre; temporización mínima, pausa y persistencia. El consumidor externo comprueba exports, tipos, SSR, ESM y aislamiento CSS, incluyendo nombres de keyframes con prefijo craft-. No se han cambiado dependencias ni lockfile.

Avisos no bloqueantes: chunk de catálogo 824,28 kB (252,00 kB gzip), consumidor 796,51 kB (244,62 kB gzip), avisos de Lucide/Browserslist/npm. No se certifica Safari/VoiceOver ni la integración CraftScript. El sistema de notificaciones no es un servicio global, no deduplica ni prioriza automáticamente, y no reemplaza información esencial con avisos temporizados. Los ejemplos no llaman a servicios.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Feedback y estados»:

1. Cierra y vuelve a mostrar el aviso de revisión, comprueba los estados de etiquetas y prueba la acción del estado vacío.
2. Genera notificaciones persistente y temporal; cierra con Tab/Enter, comprueba que la temporal se pausa al mantener el cursor encima y desaparece al retirarlo transcurrido el tiempo restante.
3. Cambia el progreso y comprueba spinner, skeleton y progreso indeterminado en ambos temas y ventana estrecha; si tienes activada la reducción de movimiento, no deben animarse.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1–D.4 ni E.1–E.3.
