# H.4 — Baja, integración y auditoría del CRUD

## Entrega

El consumidor de referencia React/TypeScript completa las operaciones GET, POST, PUT y DELETE contra el mismo servicio HTTP de demostración. La baja se inicia desde el menú de cada fila o el detalle con CraftConfirmDialog, nombre y correo, foco inicial en Cancelar y confirmación de peligro explícita. Bloqueo compartido de mutaciones, cancelación de diálogo sin petición, error HTTP de demostración recuperable, manejo diferenciado de 404 concurrente y respuesta incierta. El listado refresca la consulta existente, conserva filtros, búsqueda y orden, corrige página fuera de rango y elimina de la selección el id afectado. No se reutilizan ids durante la sesión. La navegación a una URL eliminada muestra un 404 de cliente.

La API pública de los paquetes y sus dependencias no cambian. La aplicación consume exports públicos de CraftUI, sin importar implementación privada de React Aria. No hay publicación npm ni GitHub Actions. El servicio sigue siendo una demostración local volátil, sin base de datos, autenticación ni control de concurrencia por versiones. Una respuesta de escritura perdida no acredita éxito ni garantiza rollback; el consumidor refresca y solicita una nueva confirmación informada si procede.

## Resultados automáticos

- Compilación de paquetes, catálogo y CRUD; TypeScript y consumidor independiente: correctos.
- Vitest: 123/123 (120 previos y 3 nuevos de DELETE, errores, id no reutilizable y concurrencia).
- Playwright/Chromium: 49/49 (47 previos y 2 nuevos de confirmación, cancelación, error, selección entre páginas, corrección de página, detalle, fallo del refresco, baja concurrente y respuesta perdida). Se incluye auditoría axe del diálogo de confirmación a 320 px en tema oscuro y la regresión del catálogo.
- Preview de producción: POST 201, PUT 200, GET actualizado, DELETE 204 sin cuerpo, GET 404 y búsqueda vacía; proxy y backend reales.
- No se cambia lockfile; aviso no bloqueante habitual de Vite sobre chunks mayores de 500 kB. Node 24 y Chromium en el entorno de ejecución; macOS Monterey/Safari pendiente. Axe no certifica por completo WCAG.

## Validación abreviada en macOS

Desde la raíz del repositorio:

```bash
git switch develop
git pull --ff-only origin develop
npm run validate && npm run dev:crud
```

Si las dependencias aún no están instaladas, ejecutar npm ci antes de validar. Abrir http://127.0.0.1:5174.

1. En Clientes, buscar un registro ficticio y abrir Acciones → Eliminar. Verificar nombre, correo y foco en Cancelar; cancelar y comprobar que el registro permanece. Abrir de nuevo, marcar Simular error HTTP al eliminar, confirmar y comprobar que continúa en la tabla. Confirmar de nuevo sin la casilla.
2. En un servicio recién iniciado hay 12 clientes: seleccionar una fila de la primera página, ir a la tercera con tamaño 5, seleccionar y eliminar sus dos registros uno por uno. Verificar que la página se corrige a la segunda, que la selección de otros ids se conserva y que disminuye el total. Si ya se hicieron bajas, reiniciar Vite primero.
3. Crear un cliente ficticio, modificarlo, abrir su detalle y eliminarlo. Comprobar la confirmación, regreso al listado, ausencia en búsqueda e Inicio actualizado. Abrir la dirección anterior: Cliente no encontrado.

Reiniciar el servicio restaura los doce registros. Las tres comprobaciones pueden hacerse independientemente.

La fase H queda implementada; próxima: I.1, prueba real del compilador CraftScript con los paquetes de CraftUI. No se certifica todavía compatibilidad CraftScript.
