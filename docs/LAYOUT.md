# CraftUI — Layout C.1

Los siete componentes se importan desde `@craftui/react` y utilizan sus estilos compilados junto con `@craftui/theme/styles.css`. Son componentes de estructura, sin motor de interacción adicional. React Aria sigue siendo el motor de los controles interactivos.

## Adaptación responsive

Las propiedades responsive aceptan un único valor o un objeto con puntos de ruptura:

| Punto | Ancho mínimo (viewport) |
|---|---:|
| base | 0 px |
| sm | 640 px |
| md | 768 px |
| lg | 1024 px |
| xl | 1280 px |

Los valores se heredan del punto anterior; si falta `base`, se utiliza el valor por defecto del componente. Los puntos de ruptura se exportan como `craftBreakpoints`. La CSS responde al ancho de ventana, no al ancho del contenedor: no se necesitan listeners JavaScript, medidas del DOM ni container queries (que no se presuponen disponibles en Safari de Monterey). No se invierte el orden del DOM al variar el tamaño.

Los tamaños de espaciado son números semánticos: 0=0 px, 1=4 px, 2=8 px, 3=12 px, 4=16 px, 5=20 px, 6=24 px, 8=32 px, 10=40 px, 12=48 px; usan los tokens de B. No representan píxeles directamente.

## Componentes

Los elementos estructurales aceptan atributos HTML, `className`, `style` e identificadores. Los props de CraftUI tienen prioridad sobre sus variables internas. Los wrappers no añaden focusabilidad, roles arbitrarios ni dependencias de otros sistemas CSS.

| Componente | Propiedades principales (valor inicial) |
|---|---|
| CraftContainer | size=lg, padding=4, centered=true, as=div |
| CraftGrid | columns=1, gap=4, rowGap/columnGap opcionales, align=stretch, as=div |
| CraftGridItem | span=1, start=auto, rowSpan=1, as=div |
| CraftStack | direction=column, gap=3, align=stretch, justify=start, wrap=false, as=div |
| CraftSpacer | size=4, axis=block, grow=false |
| CraftDivider | orientation=horizontal, spacing=0, decorative=false |
| CraftPanel | variant=surface, padding=6, gap=4, as=div, headingLevel=2, heading/description/actions/footer opcionales |

### CraftContainer

`size`: sm=36rem, md=48rem, lg=64rem, xl=80rem, full=sin límite. Incluye padding horizontal en su ancho y puede usar `as="main"` u otra etiqueta estructural. Es fluido en anchos inferiores al máximo elegido.

### CraftGrid y CraftGridItem

`columns` acepta enteros 1–12. El grid crea pistas iguales con mínimo cero. Los hijos directos que sean CraftGridItem aceptan span 1–12 o full, start 1–12 o auto y rowSpan 1–12. Se limitan span y start a las columnas reales en cada breakpoint, incluso en grids anidados, para evitar columnas implícitas. full ocupa todas las pistas e ignora start. Se conserva el orden del DOM y el flujo normal de filas (no dense). Los gaps específicos por eje heredan gap hasta su primera anulación explícita; después mantienen la anulación.

Un contenido de ancho intrínseco elevado (texto sin cortes, imágenes o tablas de ancho mínimo) sigue siendo responsabilidad del consumidor: aplicar ajuste de texto, tamaño máximo u overflow local según corresponda. Grid no oculta ni recorta contenidos por defecto.

### CraftStack

`direction` row/column, `align` start/center/end/stretch/baseline y `justify` start/center/end/between/around/evenly. `wrap` habilita el salto de línea. Las cinco propiedades son responsive. No añade separación exterior.

### CraftSpacer y CraftDivider

Spacer inserta espacio decorativo en el eje block/inline/both. `grow` permite ocupar el hueco disponible en un padre flex. No tiene contenido, foco ni semántica. En un flujo normal utiliza block; en un Stack horizontal, inline. Divider es un separador de 1 px con orientación y margen responsive opcional; usa role separator con aria-orientation o aria-hidden si es decorativo. Un separador vertical se estira en un Stack horizontal con altura disponible.

### CraftPanel

Variantes surface, soft y outline. Puede tener encabezado semántico h2–h6, descripción, acciones, cuerpo y pie. Por defecto es div; `as="section"` con heading genera una región nombrada automáticamente, con identificador estable de React. Las acciones son contenido proporcionado por la aplicación: no hay botones implícitos. Se utilizan los colores y radios semánticos del tema actual.

## Ejemplo junto a un formulario

```tsx
import {CraftContainer, CraftGrid, CraftGridItem, CraftPanel,
  CraftStack, CraftSpacer, CraftDivider, CraftButton} from "@craftui/react";

export function Example() {
  return (
    <CraftContainer size="lg" padding={{base:2,md:4}}>
      <CraftGrid columns={{base:1,md:12}} gap={4}>
        <CraftGridItem span={{base:"full",md:8}}>
          <CraftPanel as="section" heading="Clientes" headingLevel={2}>
            <CraftStack direction={{base:"column",md:"row"}} align="center">
              <span>Listado</span>
              <CraftSpacer grow axis="inline"/>
              <CraftButton onPress={()=>alert("Nuevo cliente")}>Nuevo</CraftButton>
            </CraftStack>
            <CraftDivider spacing={3}/>
            Contenido de la página
          </CraftPanel>
        </CraftGridItem>
        <CraftGridItem span={{base:"full",md:4}}>
          <CraftPanel heading="Resumen" variant="soft">128 clientes</CraftPanel>
        </CraftGridItem>
      </CraftGrid>
    </CraftContainer>
  );
}
```

El uso de propiedades declarativas evita que el consumidor necesite Tailwind instalado. La API es TypeScript por ahora; la compatibilidad con el compilador CraftScript se validará en I.
