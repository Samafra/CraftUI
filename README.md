# CraftUI

Biblioteca independiente de componentes React para aplicaciones empresariales y futuras aplicaciones escritas en CraftScript. Identidad visual y API propias; no depende de ABSIS ni de recursos propietarios.

**Estado:** fase A.1, laboratorio de arquitectura y prueba de concepto. No es una distribución npm lista para producción.

## Ejecutar en local

Desde tu directorio de proyectos:

```bash
git clone https://github.com/Samafra/CraftUI.git
cd CraftUI
git switch develop
node --version
npm --version
npm ci
npm run validate
npm run dev
```

Si ya tienes el repositorio:

```bash
git switch develop
git pull --ff-only origin develop
npm ci
npm run validate
npm run dev
```

Abre la URL que muestra Vite (habitualmente <http://localhost:5173>). Finaliza el servidor con Ctrl+C. Se requiere Node 22.12 o posterior dentro de la serie 22, o Node 24. En macOS Monterey Intel, probar primero con Node 22.x (no se garantiza soporte oficial de un sistema operativo fuera de mantenimiento).

El laboratorio muestra botón, campo de texto, selector, fecha, diálogo y tabla. Usa registros ficticios en memoria; no se comunica con un servicio ni persiste datos.

## Pruebas

- `npm run validate`: comprobación TypeScript, tests unitarios y build de producción.
- `npm run test:e2e`: tests de interacción, accesibilidad automatizada y adaptación móvil. En sistemas compatibles, instalar previamente con `npx playwright install chromium`. Puede utilizarse un Chromium compatible ya instalado mediante la variable de entorno `CRAFTUI_CHROMIUM` con su ruta absoluta. En Monterey no se presupone que los navegadores actuales de Playwright sean instalables.
- [Validación de A.1](docs/VALIDATION-A1.md): resultados y comprobaciones locales mínimas.

## Documentación

- [Arquitectura y decisiones tecnológicas](docs/ARCHITECTURE.md).
- [Catálogo y hoja de ruta](docs/ROADMAP.md).
- [Normas de colaboración](AGENTS.md).

Se trabaja en la rama `develop`; no se configuran GitHub Actions.
