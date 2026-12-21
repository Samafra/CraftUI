# Componentes de acción (C.2)

Importa los controles desde `@craftui/react` y los dos CSS descritos en [CONSUMER.md](CONSUMER.md). No es necesario importar React Aria, Tailwind ni iconos de terceros.

## Botones

`CraftButton` conserva su API anterior y admite cinco variantes: `primary` (acción principal), `secondary` (alternativa neutra), `danger` (destructiva), `outline` (borde de acento) y `tertiary` (acción de baja prioridad). Los tamaños son `small`, `medium` y `large`. No uses exclusivamente el color para comunicar una acción destructiva.

| Propiedad | Uso |
|---|---|
| children | Texto y contenido visible |
| onPress | Función que ejecuta la acción (ratón, teclado o táctil) |
| variant, size | Apariencia y tamaño |
| startIcon, endIcon | Nombre de icono de CraftUI |
| fullWidth | Ocupa el ancho disponible |
| disabled | Deshabilita la acción |
| loading, loadingLabel | Bloquea la acción mientras se procesa; el consumidor controla la operación y el estado |
| type | button (predeterminado), submit o reset |
| id, className, ref | Identificación, extensión de estilos y referencia al botón |
| aria-label, aria-labelledby, aria-describedby | Nombres y descripciones accesibles, cuando sean necesarios |

```tsx
<CraftButton startIcon="add" onPress={createRecord}>Nuevo cliente</CraftButton>
<CraftButton variant="outline" endIcon="download">Exportar</CraftButton>
<CraftButton loading={saving} loadingLabel="Guardando…" type="submit">Guardar</CraftButton>
```

El control no ejecuta promesas ni gestiona errores automáticamente. Gestiona la operación en la aplicación; actualiza `loading` al comenzar y al finalizar. Mientras está pendiente permanece enfocable, no activa el submit y muestra la etiqueta de carga.

## CraftIconButton

Tiene las mismas opciones comunes de variante, tamaño, disabled, loading, tipo y onPress. Requiere `icon` y `label` para proporcionar un nombre accesible al botón. La etiqueta no es un tooltip visual: utiliza texto visible cuando el significado del icono pueda ser ambiguo. Durante la carga conserva la etiqueta y añade el estado de procesamiento al nombre accesible.

```tsx
<CraftIconButton icon="edit" label="Editar cliente" variant="secondary" onPress={edit}/>
```

## CraftButtonGroup

Agrupa acciones relacionadas con una etiqueta obligatoria. Hereda `variant` y `size` para los botones hijos; cada hijo puede sobrescribirlas. Un grupo deshabilitado impide activar sus controles, incluso en grupos anidados. `orientation` horizontal (predeterminada) o vertical, `connected` une visualmente botones hijos directos. Sin conexión los controles pueden envolver según el ancho disponible. Para navegación se utiliza Tab, no una semántica de toolbar ni un selector de valor.

```tsx
<CraftButtonGroup label="Vista" variant="secondary" size="small" connected>
  <CraftButton onPress={showList}>Lista</CraftButton>
  <CraftButton onPress={showDetails}>Detalle</CraftButton>
</CraftButtonGroup>
```

## CraftDropdownMenu

Menú de acciones de un solo nivel, sin submenús ni selección persistente. Cada acción posee un identificador de texto único, etiqueta, y opcionalmente icono, disabled y danger. Las separaciones se representan con `kind: "separator"` e id propio. La función `onAction` recibe exclusivamente el id de la acción activada.

```tsx
<CraftDropdownMenu label="Acciones" variant="outline" items={[
  { id: "edit", label: "Editar", icon: "edit" },
  { id: "copy", label: "Duplicar", disabled: true },
  { kind: "separator", id: "sep" },
  { id: "delete", label: "Eliminar", icon: "delete", danger: true },
]} onAction={id => handleAction(id)}/>
```

- `iconOnly` convierte el activador en un botón de icono, con `label` como nombre accesible; `startIcon` permite cambiar el icono.
- `placement`: bottom-start (predeterminado), bottom-end, top-start o top-end. La posición efectiva puede ajustarse al viewport.
- Estado no controlado: `defaultOpen`; controlado: `open` y `onOpenChange`. En el segundo caso el consumidor debe actualizar open al recibir cambios. Un menú sin acciones habilitadas o disabled se cierra y se desactiva.
- Tab permite llegar al botón; Enter/Espacio o flechas abren el menú, las flechas recorren opciones, las deshabilitadas se omiten, Enter activa la opción y Escape cancela; el comportamiento de foco y cierre lo gestiona React Aria.
- La selección llama al consumidor, no elimina registros ni ejecuta operaciones por sí misma. Confirma operaciones destructivas en la aplicación.

## CraftSplitButton

Dos botones unidos visualmente: uno ejecuta la acción principal y otro abre el menú. `label`, `onPress`, `items` y `onAction` son obligatorios; `menuLabel` proporciona un nombre específico al segundo botón. Admite variantes, tamaños, startIcon, placement, onOpenChange, disabled, primaryDisabled y menuDisabled. En loading se bloquean las dos acciones.

```tsx
<CraftSplitButton label="Guardar" menuLabel="Más opciones de guardado"
  onPress={save}
  items={[{id:"draft",label:"Guardar borrador"},{id:"close",label:"Guardar y cerrar"}]}
  onAction={handleSaveOption}
/>
```

Los controles mantienen la identidad visual y tokens de CraftUI en ambos temas. Las APIs son React/TypeScript en esta fase; su consumo en CraftScript se verificará en la fase I.
