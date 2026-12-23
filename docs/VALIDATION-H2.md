# H.2 — Servicio HTTP y lectura remota

## Entrega

El nuevo servidor HTTP Node se inicia en loopback con Vite dev/preview y atiende GET de listado y detalle por medio de un proxy del mismo origen. Los doce registros son ficticios y residen en el servidor. El listado calcula filtros, búsqueda, ordenación y paginación en el servicio, distingue totalItems de rows.length y responde JSON. La app valida respuestas, distingue carga/error/vacío/404, permite reintentar un error HTTP 500 real de demostración y cancela las lecturas obsoletas. Inicio y edición también obtienen datos mediante HTTP. Las escrituras devuelven 405; H.3/H.4 incorporarán los cambios de datos.

No se añadieron dependencias, configuración de CI ni cambios en el catálogo o API pública de los paquetes. Los límites de la consulta y contrato están en [guía del workspace](../apps/crud/README.md).

## Resultados automáticos

- Compilación de paquetes, catálogo y CRUD; TypeScript y consumidor independiente: correctos.
- Vitest: 117/117 (112 anteriores y cinco nuevas pruebas de consultas, ordenación/paginación, HTTP real, fallo, cancelación y validación de JSON).
- Playwright/Chromium: 46/46 (44 anteriores y dos nuevas pruebas de lectura y navegación concurrente). Tras ampliar la prueba de lectura para simular una disminución del total en la segunda página y comprobar la corrección a la primera, la prueba dirigida final también pasó. No se repitió la regresión al modificar únicamente esa comprobación.
- Preview de producción: compilación estática servida mediante Vite y proxy GET verificados; total 12, cinco filas en primera página y detalle c001.
- Se mantuvo la auditoría de accesibilidad automatizada del catálogo y CRUD, incluida la tabla remota en catalán/oscuro a 320 px sin desbordamiento de página.

La validación se ha realizado en Node 24 y Chromium; queda pendiente la comprobación en Monterey/Safari. La auditoría axe no certifica por completo WCAG. El build mantiene el aviso de tamaño de chunks de Vite, no bloqueante.

## Validación abreviada en macOS

```bash
git switch develop
git pull --ff-only origin develop
npm run validate && npm run dev:crud
```

Si las dependencias aún no están instaladas, ejecutar npm ci antes de validar. Abrir http://127.0.0.1:5174.

1. En Clientes comprobar que aparecen 12 registros, cambiar página/tamaño, ordenar por nombre, filtrar por Inactivo y buscar un nombre sin tilde; debe obtenerse el total filtrado y las filas correspondientes. Buscar un texto inexistente: distinguir vacío de error.
2. Pulsar Simular error HTTP y verificar que se ocultan las filas. Pulsar Reintentar, cambiar rápidamente la búsqueda y comprobar que solo se muestran los resultados de la consulta actual.
3. Abrir Ver detalle y Editar de un cliente, volver al listado y navegar con el historial. Comprobar que los datos vienen precargados, incluido un enlace directo a #/clientes/c001. Los formularios no tienen guardado todavía.

Próxima fase: H.3, alta y modificación de registros mediante HTTP.
