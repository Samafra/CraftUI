# Validación F.2

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo).

| Comprobación | Resultado |
|---|---|
| Compilación completa de paquetes y catálogo | Correcta |
| Tipado TypeScript | Correcto |
| Vitest | 97/97 (92 de regresión + 5 nuevas) |
| Consumidor externo | Correcto (paquetes, tipos, build, ESM, SSR y CSS) |
| Playwright | 35/35 (33 de regresión + 2 nuevas); axe sin infracciones detectadas en los escenarios existentes |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Se verifica que el contrato remoto no procesa nuevamente una página del servicio, no emite cambios de consulta no solicitados, conserva la selección entre páginas, distingue los estados de carga/error/vacío, permite reintentar sin dependencia del servicio y conserva las acciones de fila. El ejemplo comprueba cancelación y filtrado/ordenación antes de paginar. La regresión incluye la compatibilidad con F.1.

Durante el desarrollo se corrigió la ubicación de aria-busy (React Aria no propagaba la propiedad al grid) y una opción de selector de Testing Library no contemplada por sus tipos. Compilación, tipado, tests y consumidor se ejecutaron después de dichas correcciones (el último cambio fue exclusivamente de un selector de test).

No se modificaron las dependencias, el lockfile ni se añadieron GitHub Actions. Avisos no bloqueantes: chunk de catálogo de 848,22 kB (259,34 kB gzip) y consumidor de 816,43 kB (251,17 kB gzip), avisos de Lucide/Browserslist/npm.

El catálogo simula una consulta cancelable; no certifica una API real, persistencia CRUD, Safari/VoiceOver ni integración con CraftScript. Sigue pendiente confirmación en el Mac del usuario, incluida F.1.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Tabla remota»:

1. Cambia página y tamaño; busca «Jorge», filtra por Cerrado y ordena por Importe. Debe actualizarse el total y volver a página 1 al cambiar criterios.
2. Pulsa Simular error remoto. Comprueba el mensaje, ausencia de filas antiguas y Reintentar. Busca rápidamente «Álvaro» y «Jorge»: debe prevalecer la última consulta.
3. Selecciona expedientes abiertos de dos páginas y verifica el contador. Limpia la selección y comprueba el tema oscuro y la ventana estrecha.
