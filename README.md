# CraftUI

Biblioteca independiente de componentes React para aplicaciones empresariales y futuras aplicaciones escritas en CraftScript. Identidad visual y API propias; no depende de ABSIS ni de recursos propietarios.

**Estado:** I.1 (CRUD React/TypeScript completo y prueba de interoperabilidad CraftScript). Paquetes reutilizables, sistema de diseño, tres preferencias de tema (claro, oscuro y sistema) y catálogo interactivo. Los paquetes son privados, todavía no publicados en npm.

## Empezar

- [Guía práctica de aprendizaje](docs/GETTING-STARTED.md): conceptos, selección de controles y patrones de aplicación.
- [Ejemplos copiables en React](docs/EXAMPLES.md): formulario y tabla local, consulta asíncrona y preparación de un consumidor externo.
- [Plan de la aplicación CRUD](docs/CRUD-PLAN.md): contrato HTTP, navegación y subfases de H.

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
npm run dev:catalog
```

Si ya tienes el repositorio:

```bash
git switch develop
git pull --ff-only origin develop
npm ci
npm run validate
npm run dev:catalog
```

Abre la URL que muestra Vite (habitualmente <http://localhost:5173>). Finaliza el servidor con Ctrl+C. Se requiere Node 22.12 o posterior dentro de la serie 22, o Node 24. En macOS Monterey Intel, probar primero con Node 22.x (no se garantiza soporte oficial de un sistema operativo fuera de mantenimiento).

La validación de Vitest limita la concurrencia a dos workers y el tiempo máximo individual a 15 segundos para reducir fallos por saturación en equipos Intel antiguos. No se omiten pruebas ni se reintentan fallos automáticamente. Si el equipo continúa agotando el tiempo, prueba de forma aislada con `npx vitest run tests/dataTableAdvanced.test.tsx --maxWorkers=1` después de compilar.

El catálogo muestra botones, grupos y menús de acción, campos de texto, texto multilínea, número, moneda, contraseña, búsqueda, checkbox, radio, switch, selector simple, combobox, selector múltiple, fecha, diálogo, tabla, fundamentos visuales y siete componentes de layout. El selector Tema permite elegir Claro, Oscuro o Sistema y guarda la preferencia en el navegador. Usa registros ficticios en memoria; no se comunica con un servicio ni persiste datos. `npm run dev` compila previamente la biblioteca. Si cambias un paquete, vuelve a compilarlo para actualizar el catálogo; las modificaciones del propio catálogo se recargan con Vite.

## Prueba de interoperabilidad CraftScript (I.1)

Se ha compilado y ejecutado un consumidor CSC mínimo con el compilador real
CraftScript 1.2.0, perfil compatible, React sin JSX y paquetes CraftUI reales.
La prueba carga datos HTTP del servidor de H.4. No certifica compatibilidad
JSX ni comprobación nativa de declaraciones npm: se usa un control separado
tsc --noEmit, sin emisión TypeScript de la interfaz. Ver [guía reproducible](examples/craftscript-probe/README.md).

## Aplicación CRUD (H.4)

Después de compilar los paquetes, ejecuta `npm run dev:crud` y abre <http://127.0.0.1:5174>. Se consultan registros ficticios mediante un servicio HTTP local real iniciado con Vite, con búsqueda, filtros, ordenación, paginación y detalle. Las altas, ediciones y bajas funcionan mediante POST/PUT/DELETE, con validación, confirmación de baja y refresco del listado. Los datos se mantienen en memoria hasta reiniciar el servicio. Consulta [su guía](apps/crud/README.md).

## Paquetes

| Workspace | Responsabilidad |
|---|---|
| `@craftui/tokens` | Valores semánticos tipados |
| `@craftui/theme` | Temas claro/oscuro y variables CSS |
| `@craftui/icons` | API de iconografía independiente de Lucide |
| `@craftui/react` | Componentes y provider React |
| `@craftui/catalog` | Catálogo interactivo que usa exclusivamente las APIs públicas |
| `@craftui/crud` | Aplicación empresarial de referencia, independiente del catálogo (H.4) |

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
- [Validación de D.2](docs/VALIDATION-D2.md).
- [Validación de D.3](docs/VALIDATION-D3.md).
- [Validación de D.4](docs/VALIDATION-D4.md).
- [Validación de E.1](docs/VALIDATION-E1.md).
- [Validación de E.2](docs/VALIDATION-E2.md).
- [Validación de E.3](docs/VALIDATION-E3.md).
- [Validación de E.4](docs/VALIDATION-E4.md).
- [Validación de E.5](docs/VALIDATION-E5.md).
- [Validación de F.1](docs/VALIDATION-F1.md).
- [Validación de F.2](docs/VALIDATION-F2.md).
- [Validación de F.3](docs/VALIDATION-F3.md).
- [Validación de G.1: accesibilidad y adaptación](docs/VALIDATION-G1.md).
- [Validación de G.2: internacionalización](docs/VALIDATION-G2.md).
- [Validación de G.3: documentación y ejemplos](docs/VALIDATION-G3.md).
- [Validación de H.1: aplicación y navegación](docs/VALIDATION-H1.md).
- [Validación de H.2: lectura HTTP](docs/VALIDATION-H2.md).
- [Validación de H.3: alta y modificación](docs/VALIDATION-H3.md).
- [Validación de H.4: baja e integración completa](docs/VALIDATION-H4.md).
- [Validación de I.1: compatibilidad CraftScript](docs/VALIDATION-I1.md).


## Documentación

- [Arquitectura](docs/ARCHITECTURE.md).
- [Sistema de diseño](docs/DESIGN-SYSTEM.md).
- [Componentes de layout](docs/LAYOUT.md).
- [Componentes de acción](docs/ACTIONS.md).
- [Componentes básicos de formulario](docs/FORMS.md).
- [Campos especializados](docs/SPECIALIZED-FIELDS.md).
- [Selectores avanzados](docs/SELECTORS.md).
- [Fechas y horas](docs/DATES.md).
- [Formularios complejos](docs/COMPLEX-FORMS.md).
- [Navegación](docs/NAVIGATION.md).
- [Menús y barras de navegación](docs/NAVIGATION-SHELL.md).
- [Paginación y pasos](docs/PAGINATION-STEPPER.md).
- [Feedback y estados visuales](docs/FEEDBACK.md).
- [Diálogos y paneles superpuestos](docs/OVERLAYS.md).
- [Tabla avanzada de datos](docs/DATA-TABLE.md).
- [Tabla de datos remotos](docs/DATA-TABLE-REMOTE.md).
- [Listas y árboles](docs/COLLECTIONS.md).
- [Internacionalización y formatos](docs/I18N.md).
- [Catálogo y hoja de ruta](docs/ROADMAP.md).
- [Guía de consumo](docs/CONSUMER.md).
- [Normas de colaboración](AGENTS.md).

Se trabaja en la rama `develop`; no se configuran GitHub Actions.
