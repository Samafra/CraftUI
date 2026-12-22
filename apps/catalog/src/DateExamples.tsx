import {useState} from "react";
import {CraftButton,CraftDatePicker,CraftDateRangePicker,CraftTimeField} from "@craftui/react";
import type {CraftDateRange} from "@craftui/react";

export function DateExamples() {
  const [delivery,setDelivery]=useState<string|null>(null);
  const [period,setPeriod]=useState<CraftDateRange|null>(null);
  const [time,setTime]=useState<string|null>("09:30:00");
  const [message,setMessage]=useState("");
  return <div className="form-examples">
    <h3>Fechas y horas</h3>
    <form className="form-examples-grid" onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setMessage("Reserva de ejemplo: "+data.get("delivery")+" · "+data.get("period.start")+" → "+data.get("period.end")+" · "+data.get("time"));
    }}>
      <CraftDatePicker label="Fecha de entrega" name="delivery" value={delivery} onChange={setDelivery}
        required minValue="2026-12-01" maxValue="2027-01-31" placeholderValue="2026-12-22"
        unavailableDates={["2026-12-25","2027-01-01"]} calendarLabel="Calendario de entrega"
        description="Diciembre o enero, excepto festivos indicados."/>
      <CraftTimeField label="Hora de entrega" name="time" value={time} onChange={setTime}
        required minValue="08:00:00" maxValue="18:00:00" hourCycle={24} description="Entre las 08:00 y las 18:00."/>
      <CraftTimeField label="Hora de referencia" value="12:30:15" onChange={()=>{}} granularity="second" hourCycle={24} readOnly/>
      <div className="form-example-wide"><CraftDateRangePicker label="Periodo de reserva" name="period"
        value={period} onChange={setPeriod} required minValue="2026-12-01" maxValue="2027-01-31"
        placeholderValue="2026-12-22" description="Selecciona las fechas de inicio y fin."/></div>
      <div className="form-example-wide"><CraftButton type="submit">Guardar reserva</CraftButton></div>
      {message && <p className="feedback form-example-wide" role="status">{message}</p>}
    </form>
  </div>;
}
