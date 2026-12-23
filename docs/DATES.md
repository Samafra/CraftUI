# Fechas y horas (D.3)

Los tres componentes se importan de `@craftui/react`. CraftProvider determina el locale para mostrar y editar los segmentos; la API utiliza cadenas ISO independientes del idioma, sin zonas horarias ni conversiones a UTC. No se admiten objetos Date de JavaScript. Proporciona fechas y horas válidas, y límites ordenados. Los valores mal formados están fuera del contrato.

## Propiedades comunes

label, name, id, className, description, error, required, disabled y readOnly conservan el contrato de formularios. Los errores explícitos se muestran bajo el campo; React Aria gestiona la validación del formulario, incluidos los límites y los campos requeridos incompletos. El dato de solo lectura se incluye al enviar; un control deshabilitado no. Los segmentos se editan por teclado (flechas, números, Tab, Backspace/Delete); la aplicación recibe el valor completo o null, no el texto parcial.

## CraftDatePicker

Conserva value y onChange (string | null) de A.1. El formato es YYYY-MM-DD de calendario gregoriano, por ejemplo 2024-02-29. Opciones adicionales:

- minValue/maxValue: límites inclusivos de fechas.
- unavailableDates: lista de días ISO no disponibles.
- placeholderValue: fecha que orienta el calendario vacío, sin seleccionar.
- firstDayOfWeek: sun, mon, tue, wed, thu, fri o sat; si se omite, depende del locale.
- calendarLabel: nombre accesible del botón del calendario.

```tsx
const [date,setDate]=useState<string|null>(null);
<CraftDatePicker label="Fecha de entrega" name="delivery" value={date} onChange={setDate}
  minValue="2026-12-01" maxValue="2027-01-31" unavailableDates={["2026-12-25"]}
  required/>
```

El calendario permite navegar por meses, seleccionar una fecha con teclado/trackpad y cerrar con Escape. El formulario envía delivery como cadena ISO.

## CraftDateRangePicker

value es CraftDateRange | null, con start y end inclusivos en formato YYYY-MM-DD; onChange recibe un nuevo objeto o null. La selección de un intervalo en calendario requiere dos fechas; no se publica un objeto con un extremo indefinido. No se admiten intervalos discontinuos por defecto. Comparte las opciones de calendario anteriores.

```tsx
const [period,setPeriod]=useState<CraftDateRange|null>(null);
<CraftDateRangePicker label="Periodo" name="period" value={period} onChange={setPeriod}
  minValue="2026-12-01" maxValue="2027-01-31" required/>
```

FormData.get("period.start") y FormData.get("period.end") devuelven los extremos. Se pueden sustituir esos nombres con startName y endName. El calendario muestra un mes cada vez y permite avanzar para elegir un rango entre meses.

## CraftTimeField

La hora es una hora de reloj local, sin fecha ni zona horaria, con formato canónico HH:mm:ss (24 horas), o null. En granularity="minute" (predeterminado) usa segundos 00 en los valores y límites. En granularity="second" permite editar los segundos. hourCycle=12 o 24 controla solo la presentación; por omisión se usa el locale. minValue/maxValue son límites inclusivos del mismo día; no se contemplan intervalos nocturnos que cruzan medianoche.

```tsx
const [time,setTime]=useState<string|null>("09:30:00");
<CraftTimeField label="Hora" name="time" value={time} onChange={setTime}
  minValue="08:00:00" maxValue="18:00:00" hourCycle={24} required/>
```

El formulario envía time como HH:mm:ss. El servidor debe validar de nuevo las reglas de negocio. No se implementan reservas reales, fechas con hora y zona, recurrencias ni zonas horarias. G.2 localiza los textos auxiliares de la biblioteca ([internacionalización](I18N.md)).

## Catálogo

Formularios → Fechas y horas presenta una reserva ficticia con fecha de entrega, horario, rango y una hora de referencia de solo lectura. El resultado muestra los datos de FormData, sin llamar a un servicio.
