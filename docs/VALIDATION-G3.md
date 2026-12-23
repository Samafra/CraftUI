# G.3 — Documentación y preparación del CRUD

## Entrega

- [Guía práctica](GETTING-STARTED.md): ruta progresiva, conceptos React/TSX, componentes, tipos de valores y patrones de implementación.
- [Ejemplos copiables](EXAMPLES.md): proyecto consumidor independiente, instalación de tarballs, entrada, formulario y tabla local, tabla asíncrona con servicio simulado.
- [Plan CRUD](CRUD-PLAN.md): páginas, modelo, contrato HTTP propuesto, estados, navegación, criterios de aceptación y subfases H.1–H.4; preparación de la integración CraftScript I.
- Índice README, guía de consumo, arquitectura y roadmap sincronizados.

## Comprobaciones automáticas

Se extrajeron temporalmente los tres bloques TSX completos de EXAMPLES.md, compilándolos con TypeScript 5.9.3, configuración estricta y los exports públicos de los paquetes construidos de G.2. Resultado: correcto. Para probar main.tsx se ajustó únicamente la ruta de importación de App al nombre temporal del ejemplo local.

Dos pruebas dirigidas temporales de Vitest/jsdom con React y los controles reales verificaron:
- Alta local y búsqueda del registro añadido.
- Consulta asíncrona, cambio de página, fallo simulado, reintento y resultado vacío.

Resultado: 2/2. Los archivos temporales se retiraron. Son comprobaciones de los ejemplos documentales, no nuevas pruebas de regresión permanentes. No se repitió la suite completa, al no haber modificaciones de código de producción, dependencias, configuración ni tests existentes. La última validación completa de G.2 registró 108/108 Vitest, 42/42 Playwright y consumidor externo correcto; no es una nueva ejecución de G.3.

Los comandos de instalación externa y compilación Vite se basan en el consumidor previamente validado en G.2; en G.3 no se vuelve a crear un consumidor externo desde npm ni se certifican macOS Monterey/Safari. La app CRUD HTTP y la compilación CraftScript aún no se han implementado.

## Revisión local abreviada

```bash
git switch develop
git pull --ff-only origin develop
```

1. Abrir la guía práctica, revisar los ejemplos y comprobar que el plan de H satisface el flujo esperado de consulta, alta, edición, baja y navegación.
2. Opcionalmente copiar cualquiera de los ejemplos al consumidor de práctica siguiendo EXAMPLES.md; comprobar que compila y muestra el flujo descrito. No es necesario reinstalar o repetir todas las pruebas de la biblioteca para validar esta entrega exclusivamente documental.

Próxima subfase: H.1.
