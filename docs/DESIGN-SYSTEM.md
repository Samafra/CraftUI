# CraftUI — Sistema de diseño B

Identidad visual empresarial original: verdes petróleo, superficies neutras y colores semánticos para estados. Font stack de sistema para no exigir descargas de fuentes (la apariencia tipográfica puede variar por plataforma). Iconos de Lucide con nombres y contratos de CraftUI; no se han usado recursos de ABSIS.

## Tokens

`@craftui/tokens` contiene 33 valores de fundamentos y 33 de apariencia semántica (66 por tema). `craftTokens` sigue representando los valores claros, y `craftDarkTokens` representa los oscuros; ambos comparten las mismas claves. Las APIs y clases no necesitan conocer colores hexadecimales concretos.

| Familia | Ejemplos |
|---|---|
| Colores | primary, on-primary, accent, ink, muted, line, surface, page, soft, selected |
| Estados | danger, on-danger, error, disabled-bg, success, warning, info |
| Tipografía | font-family, font-xs a font-2xl; 400, 500, 600, 700; body y tight |
| Espaciado | 4, 8, 12, 16, 20, 24, 32, 40 y 48 px |
| Radios | small 4, control 8, panel 12, pill |
| Controles | small 36, medium 44 y large 52 px |
| Interacción | foco 2 px con separación 3 px, sombras y capas de diálogos/calendarios |

La paleta se expresa con roles semánticos. Por ejemplo:

| Rol | Claro | Oscuro |
|---|---|---|
| Principal | #216761 | #80d0c3 |
| Texto principal sobre botón principal | #ffffff | #102d2b |
| Página | #f3f6f5 | #142220 |
| Superficie | #ffffff | #20312e |
| Texto | #203331 | #e4eeeb |
| Peligro | #a53c39 | #f6a39d |
| Foco | #175ebc | #a4cdff |

El CSS de controles mantiene prefijos propios, usa variables en colores y dimensiones y evita resets sobre el documento. Se opta por cambiar inmediatamente los colores del botón para evitar contrastes intermedios durante el cambio de tema.

## Temas

Importa los dos CSS en la entrada de la aplicación.

```tsx
import { applyCraftTheme } from "@craftui/theme";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";

applyCraftTheme("system"); // también "light" o "dark"
```

- Sin atributo, el tema es claro (compatibilidad con A.2).
- `light` fija el tema claro.
- `dark` fija oscuro.
- `system` utiliza la preferencia del sistema mediante CSS, incluso si cambia durante la sesión.
- `applyCraftTheme` escribe `data-craft-theme` en la raíz del documento; no modifica el estado de React, no accede al almacenamiento y es seguro al importar/llamar en el servidor sin DOM.
- La persistencia se delega a la aplicación. El catálogo guarda la selección en localStorage y tolera su bloqueo.
- Se utiliza tema del documento (no varios simultáneos) para que diálogos, selectores y calendarios en portales hereden correctamente las variables. Las variables llevan prefijo `--craft-`; se configura color-scheme únicamente en los componentes y en el catálogo, no globalmente para aplicaciones de terceros.

## Iconografía

`CraftIcon` vive en `@craftui/icons` y se reexporta desde `@craftui/react`. En B se definieron 27 nombres estables; D.1 añade eye y eye-off (29 en total): navegación, acciones CRUD, estados, calendario, configuración y tema. `craftIconNames` permite enumerarlos. Tamaños nominales: small=16, medium=20, large=24, xlarge=32; se mantienen los valores numéricos de A.2.

```tsx
import { CraftIcon, CraftButton } from "@craftui/react";

<CraftButton><CraftIcon name="add" size="small"/> Nuevo</CraftButton>
<CraftIcon name="warning" label="Advertencia" size="large"/>
```

Un icono sin label es decorativo y no recibe foco. Un icono informativo aislado puede tener nombre accesible. Los controles que contienen solo un icono necesitan su propio nombre accesible; se incorporarán como componente en C.2.

## Catálogo

El selector Tema en la cabecera se aplica a todos los controles, al menú y al catálogo de fundamentos. La sección Fundamentos muestra paleta, escala tipográfica, espaciado e iconos. Son muestras de uso, no componentes públicos adicionales; la fase C implementará el layout y otros controles reutilizables.

## Accesibilidad

Pruebas de contraste cuantitativo de 22 parejas semánticas por tema, incluyendo botones, textos, error, estados y foco en superficies, y análisis automatizado axe de la pantalla inicial en claro y oscuro. No implican certificación WCAG completa; quedan revisiones de Safari, VoiceOver y otros escenarios de accesibilidad. La licencia definitiva de CraftUI y la auditoría de avisos de terceros quedan pendientes de la fase de distribución.
