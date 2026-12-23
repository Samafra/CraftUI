# H.3 — Alta y modificación HTTP

## Entrega

POST /api/customers y PUT /api/customers/:id se conectan al mismo servidor Node de H.2, con almacenamiento en memoria por instancia, validación de JSON y de dominio y correo único sin distinguir mayúsculas/minúsculas. POST asigna id y PUT conserva el existente. El formulario CustomerForm compartido mantiene el borrador ante fallos y bloquea escrituras concurrentes de la aplicación. La confirmación de guardado y el refresco GET son independientes. No se cancela una escritura por navegar; no se reintenta automáticamente una operación de resultado incierto. Se añade el modo optativo application a CraftForm, manteniendo el comportamiento nativo predeterminado. No se cambian dependencias, lockfile ni configuración CI.

## Resultados

- Compilación, TypeScript, Vitest y consumidor independiente: 120/120 tests (117 previos y 3 nuevos de HTTP real, validación, concurrencia, conflictos y fallos).
- Playwright/Chromium: regresión de 46 pruebas existentes aprobada; la nueva prueba de alta/edición detectó un problema al abrir el calendario después de un envío vacío. Se corrigió mediante el modo de validación de aplicación, se repitió la validación completa npm y las 5 pruebas de CRUD mediante ejecuciones dirigidas (4 previas y nueva prueba enfocada). El segundo ajuste fue usar la interacción de teclado sobre el checkbox, en lugar de check() sobre su input visualmente oculto; no se amplió el timeout global. Las tres pruebas dirigidas de validación nativa, fechas y selección por teclado también pasaron después del cambio de CraftForm. Se verifica además el éxito de PUT con error de GET posterior (reintento solo GET), cancelación de borrador, doble envío en el mismo turno y escritura pendiente al navegar.
- Preview de producción: POST 201, PUT 200 y GET de datos actualizados, con proxy real.
- Se conserva el aviso no bloqueante de Vite sobre chunks mayores de 500 kB. Chromium/Node 24 en el entorno de ejecución; Monterey/Safari pendiente. No se certifica persistencia de datos ni autenticación.

## Validación abreviada en macOS

```bash
git switch develop
git pull --ff-only origin develop
npm run validate && npm run dev:crud
```

Si las dependencias no están instaladas, ejecutar npm ci antes de validar. Abrir http://127.0.0.1:5174.

1. Nuevo cliente: intentar Guardar vacío; rellenar nombre, correo ficticio único y fecha. Guardar y comprobar confirmación, total 13 y registro mediante búsqueda.
2. En la tabla abrir Editar del nuevo cliente; cambiar nombre, estado o límite y Guardar. Comprobar cambios mediante búsqueda y detalle. Abrir de nuevo, cambiar algo y Cancelar: el registro guardado no debe cambiar.
3. En otro alta usar ana@example.test: error por duplicado, borrador conservado. Corregir el correo y marcar Simular error HTTP al guardar: debe aparecer error y conservar los valores, sin alta. Guardar de nuevo: éxito y una única alta.

Reiniciar el servidor restaura los 12 registros ficticios. DELETE todavía no está habilitado.

Próxima fase: H.4 — baja, confirmación, integración y auditoría del CRUD.
