# Validación F.1

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo al repositorio).

| Comprobación | Resultado |
|---|---|
| npm run validate (build completo y tipado) | Correcta |
| Vitest | 92/92 (86 de regresión + 6 nuevas) |
| Consumidor externo | Correcta (ejecución final completa) |
| Playwright | 33/33 (31 de regresión + 2 nuevas); axe sin infracciones detectadas en los escenarios existentes |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas cubren búsqueda sin tildes/caso, filtrado antes de paginar, ordenación sin mutar, filtros/orden controlados, reinicio de página, selección de página y entre páginas, filas no seleccionables, cambios de datos, acciones independientes de selección, actualización de callbacks, colecciones vacías e ids de columnas auxiliares. El consumidor externo comprueba exports, tipos, SSR, ESM y aislamiento CSS. No se han cambiado dependencias ni lockfile.

Durante el desarrollo se corrigieron la importación del consumidor externo, el desplazamiento del menú lateral del catálogo y los selectores/foco de las pruebas de navegador. La ejecución final completa de validate y Playwright pasó sin fallos.

Avisos no bloqueantes: chunk de catálogo 843,27 kB (257,77 kB gzip), consumidor 814,98 kB (250,57 kB gzip), avisos de Lucide/Browserslist/npm. No se certifica Safari/VoiceOver ni la integración CraftScript. La tabla funciona con la colección local completa, no con respuestas remotas parciales; la edición y eliminación del ejemplo son ficticias.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Tabla avanzada»:

1. Busca «alvaro», filtra por situación, ordena por Importe y cambia la página y el tamaño.
2. Selecciona registros en dos páginas; comprueba el contador, que los cerrados no se seleccionan y que Limpiar selección de tabla limpia todos.
3. Edita/elimina un expediente abierto desde sus acciones, comprueba los datos y la selección. Revisa tema oscuro y ventana estrecha con desplazamiento horizontal dentro de la tabla.

Pendiente de confirmación en el Mac del usuario; no se registra una confirmación manual explícita de C.2, C.3, D.1–D.4 ni E.1–E.5.
