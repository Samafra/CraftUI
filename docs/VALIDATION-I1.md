# I.1 — Compatibilidad real CraftScript / CraftUI

## Referencia y alcance

- CraftUI: H.4 validada previamente por el usuario en macOS Monterey.
- CraftScript: repositorio Samafra/craftscript, develop, 1.2.0, commit
  04dc12369789363144ef99078efdd674be78b2ac (I.5.I del proyecto del compilador).
  Se clonó la referencia y se compiló con su propio npm ci y npm run build.
  No se cambió su repositorio ni se usó TypeScript como sustituto del compilador CSC.
- Node 24.24.0, Vite 7.3.8, React y CraftUI del lockfile de CraftUI.
- Consumidor independiente de prueba: [examples/craftscript-probe](../examples/craftscript-probe/README.md).
  Conserva las aplicaciones TypeScript existentes y el servicio HTTP de H.4.

## Matriz observada

| Capacidad | Resultado en la referencia | Evidencia |
|---|---|---|
| Módulos CSC e imports ESM relativos | Sí | Dos módulos propios enlazados, compilados y ejecutados |
| Imports npm React, React DOM, CraftUI y CSS | Sí en ejecución | Peticiones externas delegadas por CSC; resolución/empaquetado Vite |
| Interfaces, aliases de tipo de librería, import type, arrays, genéricos, predicados | Sí en sintaxis/emisión probadas | CraftColumn<Customer>, CustomerPage, useState y tabla genérica; eliminación de tipos, mapa |
| Checker local optativo | Parcial | El consumidor no genera diagnóstico y un inicializador number incorrecto genera COMPATIBLE_TYPE_NOT_ASSIGNABLE |
| Resolución y verificación de .d.ts externos por checker CSC | No certificada; pendiente | El paquete permanece delegado; una prop inválida del botón no genera diagnóstico |
| Contratos externos mediante comprobación independiente | Sí (puente) | tsc --noEmit comprueba los .d.ts reales y rechaza la variante de botón inválida |
| JSX | No | CraftScript rechaza una expresión JSX real (diagnóstico léxico) |
| Entrada .tsx | No en CLI compatible | CLI exige .csc o .mjs y rechaza la muestra .tsx |
| React sin JSX | Sí | createElement, createRoot, CraftProvider, CraftPanel, CraftStack, CraftTextField, CraftButton, CraftDataTable |
| Hooks, callbacks y estado | Sí | Cambio de filtro y recarga mediante useState/useEffect |
| async/await y fetch | Sí | Consulta GET real, error y recuperación; 12 clientes del servicio, 5 filas iniciales |
| Vite desarrollo y producción | Sí | Plugin original craftscript/vite; ambos ejecutados en Chromium, sin errores de página |

No se concluye compatibilidad completa con TypeScript ni un checker externo
CraftScript funcional por obtener cero diagnósticos. El caso negativo evita
esa falsa conclusión. El control tsc --noEmit es explícito, solo compara
contratos de consumidor, con skipLibCheck, y no produce el JS de la app.
La API y el plugin CSC emplean su emitter propio. Las copias TS se eliminan
antes del empaquetado. El CRUD completo en CSC, JSX y resolución nativa de
declaraciones son tareas distintas y permanecen pendientes.

## Validación automática

- Compilador CraftScript: instalación con lockfile y build correctos.
- CraftUI: npm run validate correcto (123/123 Vitest, build, TypeScript y consumidor independiente).
- Prueba I.1: enlace/compilación CSC, diagnósticos positivos/negativos,
  comprobación noEmit y build con Vite correctos.
- Dos escenarios Chromium reales (Vite dev y preview): lectura HTTP 200,
  filtrado, recarga, error 500 simulado en el navegador y recuperación correctos.
- Se mantienen lockfile, paquetes y CRUD TypeScript sin cambios de código.
  La suite Playwright previa de 49 tests de H.4 no se repite al no modificarse
  esos consumidores; se ejecutan los dos nuevos escenarios específicos.
- Avisos habituales de Vite sobre chunks mayores de 500 kB y de directivas
  use client no bloqueantes. No se ha certificado Safari/Monterey para I.1.

## Validación abreviada en macOS

Seguir [guía reproducible](../examples/craftscript-probe/README.md) (si el
compilador ha avanzado, usar worktree fijado independiente; no cambiar su rama).

1. Ejecutar npm run test:craftscript con CRAFTSCRIPT_DIR. Debe concluir con
   Vite empaquetando el consumidor CSC; los límites conocidos se verifican
   como expectativas negativas, no como fallos imprevistos.
2. npm run dev:craftscript, abrir http://127.0.0.1:5175; verificar 12 clientes
   en el servicio, cinco filas iniciales. Filtrar por Bruno, pulsar Recargar
   y comprobar que el resultado se conserva.

Próxima: I.2.A, modelos y adaptador HTTP en CSC para conservar íntegramente
el contrato de dominio y las operaciones del CRUD. JSX se aplaza hasta que
el compilador lo soporte. No se publica ninguna release ni se modifica main.
