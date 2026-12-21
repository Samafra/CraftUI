# CraftUI

Biblioteca independiente de componentes React para aplicaciones empresariales y futuras aplicaciones escritas en CraftScript. Identidad visual y API propias; no depende de ABSIS ni de recursos propietarios.

**Estado:** A.2. Paquetes reutilizables con declaraciones TypeScript, estilos compilados, catálogo ejecutable y prueba de instalación externa. Los paquetes son privados, todavía no publicados en npm.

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

El catálogo muestra botón, campo de texto, selector, fecha, diálogo y tabla. Usa registros ficticios en memoria; no se comunica con un servicio ni persiste datos. `npm run dev` compila previamente la biblioteca. Si cambias un paquete, vuelve a compilarlo para actualizar el catálogo; las modificaciones del propio catálogo se recargan con Vite.

## Paquetes

| Workspace | Responsabilidad |
|---|---|
| `@craftui/tokens` | Valores semánticos tipados |
| `@craftui/theme` | Tema inicial y variables CSS |
| `@craftui/icons` | API de iconografía independiente de Lucide |
| `@craftui/react` | Componentes y provider React |
| `@craftui/catalog` | Aplicación de ejemplo que usa exclusivamente las APIs públicas |

Ejemplo en aplicación React (tras instalar los paquetes; consultar [guía de consumo](docs/CONSUMER.md)):

```tsx
import { CraftButton, CraftProvider } from "@craftui/react";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";

export function App() {
  return (
    <CraftProvider locale="es-ES">
      <CraftButton onPress={() => alert("Hola")}>Aceptar</CraftButton>
    </CraftProvider>
  );
}
```

## Validación

- `npm run validate`: build limpio de paquetes y catálogo, TypeScript, Vitest e instalación y compilación de un consumidor de tarballs en un directorio temporal independiente (puede requerir acceso a npm).
- `npm run test:e2e`: tests de interacción, accesibilidad automatizada y adaptación móvil. En sistemas compatibles, instalar previamente con `npx playwright install chromium`. Puede utilizarse un Chromium compatible ya instalado mediante `CRAFTUI_CHROMIUM`. Tras `validate`, `npm run test:e2e:built` evita recompilar los paquetes. En Monterey no se presupone que los navegadores actuales de Playwright sean instalables.
- [Validación de A.2](docs/VALIDATION-A2.md).

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md).
- [Catálogo y hoja de ruta](docs/ROADMAP.md).
- [Guía de consumo](docs/CONSUMER.md).
- [Normas de colaboración](AGENTS.md).

Se trabaja en la rama `develop`; no se configuran GitHub Actions.
