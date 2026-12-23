# Validación F.3

23 de diciembre de 2026. Linux x86_64, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 (binario externo).

| Comprobación | Resultado |
|---|---|
| Compilación completa y tipado | Correctos |
| Vitest | 103/103 (97 de regresión + 6 nuevas) |
| Consumidor externo | Correcto (paquetes, tipos, producción, ESM, SSR y CSS) |
| Playwright | 37/37 casos validados (33 correctos en la suite completa + 4 correctos en la reejecución dirigida; no una sola ejecución limpia) |
| npm audit, incluyendo desarrollo | 0 vulnerabilidades notificadas |

Las pruebas específicas verifican selección controlada/interna, ids inválidos, acciones independientes, expansión de varios niveles, conservación de selección contraída, ramas deshabilitadas, eliminación y colecciones vacías, duplicados y ciclos. El navegador verifica navegación por teclado, selección con Espacio, activación con Enter cuando no hay selección activa, expansión/contracción mediante flechas, retirada confirmada, tema oscuro y ancho móvil. Las comprobaciones axe existentes no detectaron infracciones en los escenarios correspondientes.

Durante el desarrollo se ajustó el estilo hover para preservar la selección: se recompiló el CSS, se verificó su aislamiento y se reconstruyó el catálogo antes de las pruebas de navegador. La ejecución completa de Playwright detectó coincidencias ambiguas de nombres en dos pruebas anteriores y dos expectativas de los nuevos tests (la acción principal no se activa con selección activa y el nombre accesible de una fila incluye su descripción). Se ajustaron únicamente los selectores y las secuencias de prueba; las cuatro pasaron al repetirlas. Las otras 33 ya habían pasado con el código final. Se evitó repetir la suite completa sin cambios de implementación.

Sin dependencias nuevas, cambios de lockfile ni GitHub Actions. Avisos no bloqueantes: chunk de catálogo 884,79 kB (269,86 kB gzip), consumidor 849,97 kB (260,94 kB gzip), avisos habituales de Lucide/Browserslist/npm. No se certifica Safari, VoiceOver ni CraftScript. Los ejemplos son locales y ficticios; no hay drag and drop, virtualización o selección en cascada.

## Comprobaciones manuales mínimas

Ejecuta `npm run validate && npm run dev:catalog`. En «Listas y árboles»:

1. Selecciona varios documentos con el teclado o trackpad, comprueba los bloqueados y ejecuta Ver detalle o Retirar elemento con confirmación.
2. Expande Clientes y Particulares, selecciona Activos, contrae y reabre la rama. Comprueba que conserva la selección. Retira una rama y verifica que se actualiza el contador.
3. Revisa tema oscuro, ventana estrecha y Restaurar colecciones.

Pendiente de confirmación en el Mac del usuario, incluidas las últimas fases no confirmadas explícitamente.

## Ajuste posterior: timeout de Vitest en macOS Monterey

23 de diciembre de 2026. El usuario informó un timeout de 5000 ms en la prueba de búsqueda, ordenación y paginación de `dataTableAdvanced.test.tsx` durante F.2. En Linux x86_64 con Node 24.24.0, la prueba aislada pasó en 643 ms con el código de F.3 (6/6 pruebas del archivo), por lo que no se reprodujo el timeout. La saturación por concurrencia es una hipótesis razonable, no una causa confirmada en macOS.

Se limitó Vitest a dos workers simultáneos y 15 segundos por prueba; no se modificaron las pruebas, las aserciones, las dependencias, el código de ejecución ni se añadieron reintentos. `npm run validate` pasó completo: compilación, tipado, 103/103 pruebas (17 archivos, 20,13 s de Vitest) y consumidor externo. No se repitió Playwright por ser un cambio exclusivamente en la configuración de Vitest y documentación. Falta validar en el Mac del usuario.
