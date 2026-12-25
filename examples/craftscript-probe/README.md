# I.1 — Consumidor mínimo CraftScript + React + CraftUI

Prueba real de interoperabilidad, no el CRUD definitivo. La fuente de la
interfaz y la consulta HTTP son dos módulos CSC en perfil compatible.
No hay una versión TS/JS alternativa de la interfaz utilizada por Vite.
La fuente `main.csc` usa React.createElement en lugar de JSX; incluye
useState, useEffect, tipos de callbacks, import type, genéricos y componentes
públicos de CraftUI. `customers.csc` valida una respuesta JSON y consulta
el servidor HTTP de H.4 sin modificarlo. La tabla carga las primeras cinco
filas; el filtro es local, no una réplica del listado remoto completo.

## Requisitos

- CraftUI en develop, dependencias instaladas (Node según .nvmrc).
- CraftScript 1.2.0, commit
  [04dc12369789363144ef99078efdd674be78b2ac](https://github.com/Samafra/craftscript/commit/04dc12369789363144ef99078efdd674be78b2ac).
  Es la referencia del compilador I.5.I de CraftScript, no la numeración de CraftUI.
- Checkout limpio y compilado con su propio lockfile. No se instala un paquete
  npm de nombre parecido ni se modifica el compilador. El script valida versión,
  commit y limpieza del checkout.
- Por defecto busca ../craftscript desde la raíz de CraftUI. Si es otro directorio,
  define CRAFTSCRIPT_DIR (puede ser absoluto).

Desde CraftUI, si tu checkout de CraftScript ya coincide con la referencia:

```bash
(cd ../craftscript && npm ci && npm run build)
export CRAFTSCRIPT_DIR=../craftscript
npm run test:craftscript
npm run dev:craftscript
```

Si tu rama de CraftScript ya avanzó, no retrocedas ni modifiques sus cambios.
Puedes crear un worktree separado de solo esta referencia:

```bash
git -C ../craftscript fetch origin develop
git -C ../craftscript worktree add --detach "$PWD/../craftscript-ui-i1" 04dc12369789363144ef99078efdd674be78b2ac
(cd ../craftscript-ui-i1 && npm ci && npm run build)
export CRAFTSCRIPT_DIR=../craftscript-ui-i1
npm run test:craftscript
npm run dev:craftscript
```

Abre http://127.0.0.1:5175 (no 5174, reservado al CRUD TypeScript).
El servidor de demostración se inicia en loopback automáticamente. Debe mostrar
cinco filas, 12 clientes en el servicio, filtro local y Recargar. El botón
inicia una nueva consulta GET. Ctrl+C detiene Vite. También puedes iniciar
`npm run preview:craftscript` después del build. Para verificar desarrollo y
preview automáticamente, con Chromium de Playwright instalado y el puerto
5175 libre, ejecuta `npm run test:craftscript:browser` (opcional en macOS).

## Qué se comprueba y qué no

`npm run test:craftscript` construye paquetes CraftUI y ejecuta el compilador
real, verifica los dos módulos y sus mapas, enlace y borrado de tipos,
diagnóstico de tipo local y límites conocidos. Después crea copias temporales
TS de ambas fuentes CSC para **tsc --noEmit**: la única adaptación de texto
es la extensión del import local. Comprueba el consumidor frente a los .d.ts
reales y comprueba que una variante de botón inexistente se rechaza.
Las copias se eliminan y nunca se sirven, empaquetan ni emiten. El JavaScript
de la app procede del plugin craftscript/vite del checkout fijado; Vite resuelve
paquetes y empaqueta dependencias. El checker local CSC no reemplaza todavía
la comprobación de declaraciones npm. El script de regresión habitual
`npm run validate` permanece independiente del compilador externo.

Consulta [VALIDATION-I1.md](../../docs/VALIDATION-I1.md) para los resultados
y los límites. I.2 es la migración progresiva del CRUD; no se ha implementado
todavía el CRUD CSC completo.
