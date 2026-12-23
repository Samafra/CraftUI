# Formularios complejos (D.4)

Importa CraftSlider, CraftFileUpload y CraftForm de `@craftui/react`. Estos componentes complementan los campos implementados en C.3, D.1, D.2 y D.3. No requieren dependencias adicionales.

## CraftSlider

Control horizontal siempre numérico y controlado. Las propiedades comunes son label, name, id, className, description, error, disabled, min (0), max (100), step (1) y formatOptions (Intl.NumberFormatOptions). Usa valores finitos dentro de los límites, min menor que max, un paso positivo y valores alineados al paso. El control no admite null ni required. La edición se realiza con flechas, Home/End, puntero o arrastre; React Aria gestiona los límites, el foco y el formato accesible. No se expone el estado de arrastre interno.

```tsx
const [priority,setPriority]=useState(40);
<CraftSlider label="Prioridad" name="priority" min={0} max={100} step={10}
  value={priority} onChange={setPriority}/>
```

onChange recibe un número con cada cambio; onChangeEnd permite observar el final de la interacción cuando React Aria lo notifica. FormData transmite la representación textual del valor numérico bajo name, sin aplicar el formato visual.

### Intervalo

```tsx
const [budget,setBudget]=useState<CraftSliderRange>([20,80]);
<CraftSlider range label="Intervalo" name="budget" value={budget} onChange={setBudget}
  min={0} max={100} step={10}/>
```

CraftSliderRange es una tupla readonly de dos números ordenados de menor a mayor. Cada cambio produce una tupla nueva. Los extremos no se cruzan. FormData utiliza budget.min y budget.max; startName y endName permiten sustituirlos. startLabel y endLabel personalizan los nombres accesibles de los extremos. error muestra y asocia un error de negocio; se debe usar la regla del formulario para impedir el envío en ese caso. No se ofrece orientación vertical, marcas o modo de solo lectura.

## CraftFileUpload

Es un selector de archivos local, no un servicio de almacenamiento. Usa el input type=file nativo para respetar el diálogo del sistema operativo y preservar los archivos reales en FormData. Por seguridad, la selección pertenece al navegador; no se puede inicializar desde una ruta, un File[] externo o un prop value. onChange opcional observa una copia de la selección.

```tsx
<CraftFileUpload label="Adjuntos" name="attachments" multiple required
  accept=".txt,application/pdf" maxFiles={2} maxFileSize={1024*1024}
  maxTotalSize={2*1024*1024}
  onChange={files=>console.log(files.map(file=>file.name))}/>
```

| Propiedad | Comportamiento |
|---|---|
| label, description, id, className | Etiqueta, ayuda y presentación |
| name | Nombre del campo en FormData |
| required, disabled | Validación nativa y omisión de campos deshabilitados |
| accept | Filtro de extensiones, MIME exactos o comodines MIME; separados por comas |
| multiple | Permite seleccionar varios archivos |
| maxFiles | Máximo de archivos cuando multiple es true; si no, solo uno |
| maxFileSize, maxTotalSize | Límites por archivo y total, en bytes |
| error | Error externo que bloquea la validación nativa mientras se mantenga |
| clearLabel | Texto del botón para retirar la selección completa |

Los límites deben ser enteros positivos. Una nueva selección sustituye a la anterior; si algún archivo incumple las reglas se rechaza toda la selección y se muestra el error. El usuario puede elegir archivos de nuevo o limpiar el error y selección. Cambiar las reglas puede invalidar una selección existente. El botón Quitar archivos limpia todo y devuelve el foco. El reset nativo del formulario también limpia. No hay eliminación individual, acumulación de selecciones, drag-and-drop dedicado ni vista previa. El idioma del selector nativo depende del navegador/sistema.

Usa data.getAll("attachments") para recuperar los File. Si el campo opcional está vacío, el navegador puede incluir una entrada File de nombre vacío; ignórala. No se modifica ni se lee el contenido. El nombre, extensión y MIME declarado **no garantizan el tipo real**: valida el tamaño, contenido, permisos y seguridad de nuevo en el servidor antes de almacenar cualquier archivo.

## CraftForm

```tsx
<CraftForm label="Solicitud"
  validate={data=>{
    const title=String(data.get("title")??"").trim();
    return title.length<3?["El asunto debe tener al menos tres caracteres."]:[];
  }}
  onSubmit={data=>{
    // FormData contiene los campos válidos, incluidos adjuntos.
    console.log(data.get("title"));
  }}
  onReset={()=>setTitle("")}>
  <CraftTextField label="Asunto" name="title" value={title} onChange={setTitle} required/>
  <CraftButton type="submit">Guardar</CraftButton>
  <CraftButton type="reset" variant="secondary">Restablecer</CraftButton>
</CraftForm>
```

CraftForm renderiza un formulario HTML (no anidar formularios). Por defecto conserva la validación nativa de los campos, ejecuta validate solo si aquella pasa y presenta los errores de negocio como una lista enfocada y anunciada. El resumen corresponde al último intento de envío y se sustituye al volver a validar o restablecer. Si no hay errores llama onSubmit con FormData; cancela la navegación y no ejecuta ninguna petición. onReset permite restaurar los valores controlados; el input file se vacía de forma nativa. errorTitle personaliza el título del resumen.

Mantén el estado y la lógica asíncrona de una operación de negocio en el consumidor, incluida la prevención de envíos duplicados, los mensajes del servidor y el uso de CraftButton loading/disabled. No se implementa todavía un gestor de estado de formulario global, validación asíncrona o reintentos de carga. Para validación de negocio específica del slider, usa validate; los errores mostrados mediante sus props no constituyen una restricción HTML.

## Catálogo

Formularios → Solicitud con adjuntos: asunto, prioridad, intervalo, archivos y consentimiento. La prioridad no debe superar el máximo del intervalo. Preparar solicitud muestra los datos y nombres de archivo localmente; no se hace ninguna llamada a un servicio.


Desde H.3, `validationMode="application"` permite asumir la validación del envío en el consumidor, conservando las indicaciones ARIA de obligatoriedad e invalidez. En este modo el formulario no bloquea el envío por restricciones nativas: `validate` se ejecuta en cada intento y `onSubmit` solo se ejecuta si no devuelve errores. Si se valida directamente en `onSubmit` (como en el CRUD), **no iniciar peticiones hasta comprobar todos los valores**. Útil cuando los errores son traducidos, de dominio o vienen del servidor. El modo predeterminado sigue siendo `native`. El servidor siempre revalida.
