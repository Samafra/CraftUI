# Componentes básicos de formulario (C.3)

Los campos se importan de `@craftui/react` y utilizan los estilos compilados de CraftUI. Consulta [consumo](CONSUMER.md). No es necesario instalar React Aria ni Tailwind en el consumidor.

## Conceptos y propiedades comunes

Los seis controles son controlados: la aplicación aporta `value` y lo actualiza en `onChange`. No mutan los datos de negocio ni realizan llamadas de red. Dentro de un `form`, `name` permite incluir el campo en `FormData`; las reglas de HTML excluyen los campos deshabilitados y los booleanos no seleccionados.

| Propiedad | Uso |
|---|---|
| label | Etiqueta visible y nombre accesible, obligatorio |
| description | Ayuda vinculada al campo |
| error | Mensaje de validación explícito, asociado al estado inválido |
| required | Valor obligatorio; asterisco visible, semántica y validación nativa |
| disabled | Deshabilita la interacción y excluye el dato del envío nativo |
| readOnly | Impide modificar el valor sin deshabilitarlo |
| name | Nombre del dato en el envío nativo |
| id, className | Identificador y clase del contenedor del campo |
| value, onChange | Valor controlado y callback tipado |

En un formulario HTML normal, la validación nativa comprueba los requisitos de entrada y evita enviar datos no válidos. Con `noValidate`, el consumidor debe validar explícitamente y proporcionar los errores. Para validaciones de negocio complejas, el servidor debe volver a comprobar los datos. CraftUI no implementa todavía un gestor de formulario completo, ni un diccionario propio de mensajes de validación.

## CraftTextField y CraftTextArea

Ambos reciben y emiten cadenas de texto. Admiten placeholder, minLength, maxLength y autoComplete. El campo de una línea admite type (text, email, tel, url, password, search), inputMode y pattern; para comportamientos especializados de búsqueda y contraseña con botón de visibilidad se utilizan los componentes de [D.1](SPECIALIZED-FIELDS.md).

```tsx
const [email, setEmail] = useState("");
const [notes, setNotes] = useState("");

<CraftTextField label="Correo" name="email" type="email"
  autoComplete="email" value={email} onChange={setEmail} required/>

<CraftTextArea label="Observaciones" name="notes" value={notes}
  onChange={setNotes} rows={4} maxLength={200}
  description={notes.length + " de 200 caracteres"}/>
```

TextArea permite varias líneas y ajuste de altura vertical por defecto. Utiliza resize="none" si no quieres permitir el redimensionamiento. rows indica las filas iniciales (3 por defecto).

## CraftNumberField

`value` y `onChange` utilizan `number | null`: null representa una entrada vacía, no cero. El texto intermedio mientras se escribe es responsabilidad del motor de edición; el callback se emite al confirmar (por ejemplo, al salir del campo o usar los controles de incremento). El idioma del provider determina la lectura y formato de separadores decimales y agrupación.

```tsx
const [units, setUnits] = useState<number | null>(2.5);

<CraftNumberField label="Unidades" name="units" value={units}
  onChange={setUnits} min={0} max={10} step={0.5}
  formatOptions={{maximumFractionDigits: 1}}/>
```

- min y max son límites finitos opcionales (min no debe superar max). step debe ser positivo y finito; por defecto es 1.
- commitBehavior="snap" (predeterminado) ajusta al límite y al paso más próximo al confirmar. "validate" conserva valores fuera del paso/límite y permite mostrar un error.
- formatOptions permite minimumFractionDigits, maximumFractionDigits y useGrouping. Configura step y precisión de forma coherente.
- hideSteppers oculta los botones, sin impedir la edición con teclado.
- El callback y FormData entregan números o su representación no localizada; no se recibe la coma decimal como parte del número. Usa números finitos; los valores no finitos se tratan como entrada vacía. Para importes monetarios utiliza CraftCurrencyField; ninguno implementa aritmética decimal exacta.

## CraftCheckbox y CraftSwitch

Ambos reciben y emiten booleanos; value=false significa desmarcado/apagado. Checkbox representa selección o consentimiento y permite mostrar indeterminate (estado mixto). El consumidor debe actualizar ese estado por separado si la lógica de negocio lo requiere; no constituye un tercer valor de onChange. Switch representa una configuración activada/desactivada.

```tsx
const [accepted, setAccepted] = useState(false);
const [alerts, setAlerts] = useState(true);

<CraftCheckbox label="Acepto las condiciones" name="accepted"
  value={accepted} onChange={setAccepted} required/>

<CraftSwitch label="Recibir avisos" name="alerts"
  value={alerts} onChange={setAlerts}/>
```

Espacio activa el control cuando tiene foco. submissionValue define la cadena enviada en un formulario si está marcado (por defecto "on"). El campo sin marcar se omite de FormData. Para enviar un booleano explícito, usa el estado de React, no la ausencia/presencia de cadenas.

## CraftRadioGroup

Selección única por identificador. Recibe `string | null` y emite el identificador de la opción seleccionada. No incluye una acción para limpiar la selección: el consumidor puede asignar null. Cada `CraftRadioOption` tiene id único, label, y opcionalmente disabled y description. orientation="horizontal" permite distribuir las opciones en fila y envolverlas; por defecto la disposición es vertical. Tab entra/sale del grupo y las flechas recorren opciones habilitadas.

```tsx
const [channel, setChannel] = useState<string | null>(null);

<CraftRadioGroup label="Canal preferido" name="channel" required
  value={channel} onChange={setChannel} options={[
    {id:"email", label:"Correo"},
    {id:"phone", label:"Teléfono"},
    {id:"mail", label:"Correo postal", disabled:true}
  ]}/>
```

## Verificación y límites

El catálogo contiene un formulario de preferencias con validación nativa y un mensaje tras el envío de datos ficticios. El CSS se basa en los tokens de ambos temas, con indicadores distinguibles sin depender exclusivamente del color, estados de foco, error y desactivación. Esta fase no certifica Safari/VoiceOver ni la compatibilidad con CraftScript. Los campos especializados, selectores avanzados y la validación integral del formulario se abordan posteriormente.
