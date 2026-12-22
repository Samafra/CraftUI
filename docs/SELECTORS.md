# Selectores avanzados (D.2)

`CraftSelect`, `CraftComboBox` y `CraftMultiSelect` se importan de `@craftui/react`. La aplicación controla los valores y recibe identificadores estables, no etiquetas visuales ni objetos de React Aria.

## Opciones y propiedades comunes

```tsx
const options: CraftOption[] = [
  {id:"normal", label:"Normal", description:"Tramitación habitual"},
  {id:"urgent", label:"Urgente"},
  {id:"paused", label:"En pausa", disabled:true},
];
```

Cada opción requiere un id de texto único y no vacío, y una etiqueta. description proporciona texto auxiliar en la lista, disabled impide elegir una opción. No cambies los identificadores al traducir etiquetas. El valor controlado debe ser null, una lista vacía o identificadores existentes en options; si retiras opciones, actualiza el valor en el consumidor.

| Propiedad | Uso |
|---|---|
| label, description, error | Etiqueta accesible, ayuda y error explícito asociados |
| required, disabled | Requisito y desactivación de todo el control |
| name | Nombre del dato en FormData |
| id, className | Identificación y extensión visual |
| options | Opciones disponibles |
| placeholder, emptyLabel | Texto sin selección y cuando la lista está vacía |

Los tres controles utilizan React Aria para teclado, foco, opciones deshabilitadas, posicionamiento del menú y validación nativa del formulario. No implementan selección remota, paginación ni un gestor de estado de negocio.

## CraftSelect

Compatible con el contrato anterior: value es string o null y onChange recibe string o null. Al elegir una opción el menú se cierra. Añade descripción, error, required, name y botón de limpieza opcional.

```tsx
const [priority,setPriority] = useState<string | null>(null);
<CraftSelect label="Prioridad" name="priority" options={options}
  value={priority} onChange={setPriority} required clearable/>
```

clearable es false por defecto para mantener compatibilidad; clearLabel personaliza el nombre accesible. Al limpiar se emite null y se devuelve el foco al activador. La limpieza se desactiva sin selección o cuando disabled es true. Un campo requerido vacío impide el envío nativo. Select no ofrece readOnly; si deseas bloquearlo utiliza disabled, teniendo en cuenta que se omitirá del envío del formulario.

## CraftComboBox

Selección única filtrable: al escribir, React Aria aplica una búsqueda de contenido sensible al idioma pero insensible a mayúsculas y acentos. Por ejemplo, «malaga» incluye «Málaga» con locale es-ES.

```tsx
const [city,setCity] = useState<string | null>(null);
<CraftComboBox label="Ciudad" name="city" options={[
  {id:"bcn",label:"Barcelona"},{id:"mal",label:"Málaga"}
]} value={city} onChange={setCity} required/>
```

El texto de edición no es el identificador seleccionado. No se admiten valores libres; Enter elige una opción, Escape restaura la selección anterior y al salir se confirma o restaura el valor válido. Borrar toda la entrada permite vaciar la selección. FormData transmite el id. onInputChange opcional observa el texto durante edición y restauración/selección; no sustituye onChange. menuTrigger controla la apertura: input (predeterminado), focus o manual. El botón permite abrir la lista. readOnly bloquea la edición sin deshabilitar el dato. El listado y filtrado son locales.

## CraftMultiSelect

value es un array de ids de solo lectura y onChange recibe un nuevo array. Al seleccionar o deseleccionar una opción el desplegable sigue abierto por defecto; closeOnSelect=true lo cierra tras cada cambio. Las etiquetas seleccionadas se muestran como texto y se ajustan al ancho disponible. El botón de limpieza está habilitado por defecto (clearable=false para ocultarlo); clearLabel personaliza su etiqueta.

```tsx
const [teams,setTeams] = useState<string[]>([]);
<CraftMultiSelect label="Equipos" name="teams" options={[
  {id:"sales",label:"Ventas"},{id:"support",label:"Soporte"}
]} value={teams} onChange={setTeams} required/>
```

Con Tab se enfoca el activador, Enter o flechas abren el listado; flechas navegan y Espacio o Enter alternan la selección; Escape cierra la lista. El array de entrada no se muta. FormData usa una entrada por id con el mismo name; recupera todas con data.getAll("teams"). required exige al menos una selección. Igual que Select, no admite readOnly. No se implementan chips individuales, búsqueda dentro del selector múltiple ni selección de todos los elementos en esta fase.

## Catálogo

Formularios → Selectores avanzados incluye prioridad, ciudad de entrega y equipos responsables en un formulario sin servicio remoto. El resultado demuestra la serialización de ids. Los tres controles comparten una lista desplazable, indicadores de selección, límites de ancho y temas claro/oscuro.
