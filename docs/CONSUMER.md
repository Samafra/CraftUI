# Consumir CraftUI (G.3)

Si estás empezando, consulta la [guía práctica](GETTING-STARTED.md) y los [ejemplos completos copiables](EXAMPLES.md).

Los cuatro paquetes están marcados como privados: pueden empaquetarse localmente, pero no se publican en npm. No es una release estable.

## Desarrollo dentro del repositorio

Desde la raíz, `npm ci` y `npm run dev`. Los workspaces se enlazan automáticamente, los paquetes se compilan en sus directorios `dist/` y el catálogo importa por nombre de paquete. No importar desde `src/` ni `dist/` directamente.

## Tarballs para una aplicación externa

Desde la raíz, ejecuta:

```bash
npm ci
npm run build:packages
npm pack -w @craftui/tokens
npm pack -w @craftui/theme
npm pack -w @craftui/icons
npm pack -w @craftui/react
```

Se generan cuatro archivos `craftui-*-0.1.0.tgz` en la raíz (no deben confirmarse en Git). Desde una aplicación React 19.2 con TypeScript, instala **juntos** los cuatro archivos, sustituyendo la ruta por la ruta real de CraftUI:

```bash
npm install /ruta/CraftUI/craftui-tokens-0.1.0.tgz \
  /ruta/CraftUI/craftui-theme-0.1.0.tgz \
  /ruta/CraftUI/craftui-icons-0.1.0.tgz \
  /ruta/CraftUI/craftui-react-0.1.0.tgz
```

React y React DOM son responsabilidad de la aplicación. La biblioteca no incluye otra copia de React ni requiere instalar Tailwind o compilar sus clases en el consumidor.

```tsx
import { CraftButton, CraftProvider, CraftIcon } from "@craftui/react";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";

export function App() {
  return (
    <CraftProvider locale="es-ES">
      <CraftButton onPress={() => alert("Guardado")}>
        <CraftIcon name="check" size={16}/> Guardar
      </CraftButton>
    </CraftProvider>
  );
}
```

Importa ambos CSS una sola vez en la entrada de la aplicación, primero tema y luego componentes. Las variables del tema se aplican al documento; los modos oscuro y sistema se seleccionan a través de `applyCraftTheme` de `@craftui/theme`. Puedes personalizarlas con reglas posteriores de especificidad equivalente al modo utilizado. Consulta [sistema de diseño](DESIGN-SYSTEM.md). El provider coordina el locale de React Aria y los mensajes internos de CraftUI; consulta [internacionalización y formatos](I18N.md) para idiomas, sustituciones y valores de negocio.

Consulta [layout](LAYOUT.md) para utilizar los siete componentes estructurales sin herramientas CSS adicionales.

Consulta también [componentes de acción](ACTIONS.md) para botones, grupos y menús.

Consulta [formularios](FORMS.md) para utilizar los campos controlados con validación y FormData.

Consulta también [campos especializados](SPECIALIZED-FIELDS.md) para importes, contraseñas y búsquedas.

Consulta también [selectores avanzados](SELECTORS.md) para selección simple, filtrable y múltiple.

Consulta también [fechas y horas](DATES.md) para fechas ISO, intervalos y tiempos locales.
 
Consulta también [formularios complejos](COMPLEX-FORMS.md) para sliders, adjuntos y validación cruzada.
 
Consulta también [navegación](NAVIGATION.md) para enlaces, rutas y pestañas.
 
Consulta también [menús y barras de navegación](NAVIGATION-SHELL.md) para composición de navegación empresarial.
 
Consulta también [paginación y pasos](PAGINATION-STEPPER.md) para listados y procesos guiados.
 
Consulta también [feedback y estados visuales](FEEDBACK.md) para notificaciones, avisos y estados de carga.
 
Consulta también [diálogos y paneles superpuestos](OVERLAYS.md) para confirmaciones, paneles, popover y ayuda contextual.
 
Consulta también [tabla avanzada de datos](DATA-TABLE.md) para búsqueda, filtros, selección, ordenación y acciones por registro.

## Comprobar empaquetado sin crear archivos permanentes

`npm run validate` comprueba la instalación real de los cuatro tarballs en un directorio temporal aislado, TypeScript, ESM y build de producción. Utiliza herramientas del repositorio y las dependencias externas del consumidor, no enlaces de workspace. La instalación puede acceder al registro npm; el directorio se elimina al finalizar.

## CraftScript

Las declaraciones `.d.ts`, los exports y la API son la base del futuro consumidor CraftScript. En esta fase solo se ha validado TypeScript y React; no se ha probado aún el compilador CraftScript.

Para servicios asíncronos, consulta el [contrato de datos remotos](DATA-TABLE-REMOTE.md): consulta controlada, resultados parciales y estados de solicitud sin dependencia de un cliente HTTP.

Para listas interactivas y jerarquías con selección, expansión y acciones, consulta [CraftList y CraftTree](COLLECTIONS.md).
