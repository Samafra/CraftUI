import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftProvider,CraftDatePicker,CraftDateRangePicker,CraftTimeField} from "@craftui/react";
import type {CraftDateRange} from "@craftui/react";
afterEach(cleanup);

function formData(){return new FormData(screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement);}
it("fecha ISO bisiesta, ayuda, error y FormData sin conversión horaria",()=>{
  render(<CraftProvider><form aria-label="Ficha"><CraftDatePicker label="Fecha" name="date" value="2024-02-29"
    onChange={()=>{}} required description="Selecciona fecha" error="Fecha inválida"/></form></CraftProvider>);
  expect(formData().get("date")).toBe("2024-02-29");
  expect(screen.getByText("Fecha inválida")).toBeTruthy();
  expect(screen.getByText("Selecciona fecha")).toBeTruthy();
  expect(screen.getByText("Fecha").closest(".craft-field")?.hasAttribute("data-invalid")).toBe(true);
});
it("fecha de solo lectura y rango deshabilitado: no pueden abrir calendario; solo lectura se envía",()=>{
  render(<form aria-label="Ficha"><CraftDatePicker label="Fecha" name="date" value="2024-02-29" onChange={()=>{}} readOnly/>
    <CraftDateRangePicker label="Intervalo" name="range" value={{start:"2024-02-28",end:"2024-03-01"}} onChange={()=>{}} disabled/></form>);
  for(const button of screen.getAllByRole("button")) expect(button.hasAttribute("disabled")).toBe(true);
  expect(formData().get("date")).toBe("2024-02-29");
  expect(formData().has("range.start")).toBe(false);
  expect(formData().has("range.end")).toBe(false);
});
it("rango transmite ambos extremos y permite nombres de formulario explícitos",()=>{
  const value=Object.freeze({start:"2024-12-31",end:"2025-01-02"});
  render(<form aria-label="Ficha"><CraftDateRangePicker label="Periodo" name="period" startName="from" endName="to"
    value={value} onChange={()=>{}} readOnly/></form>);
  expect(formData().get("from")).toBe(value.start);
  expect(formData().get("to")).toBe(value.end);
  expect(formData().has("period.start")).toBe(false);
});
it("hora transmite HH:mm:ss, conserva segundos y omite datos deshabilitados",()=>{
  render(<CraftProvider><form aria-label="Ficha"><CraftTimeField label="Hora" name="time" value="09:30:15"
    granularity="second" hourCycle={12} onChange={()=>{}} readOnly/>
    <CraftTimeField label="Otra" name="other" value="12:30:00" onChange={()=>{}} disabled/></form></CraftProvider>);
  expect(formData().get("time")).toBe("09:30:15");
  expect(formData().has("other")).toBe(false);
});
it("hora se edita por segmentos y emite valor ISO sin mutar el exterior",async()=>{
  const change=vi.fn();
  function Example(){
    const [value,setValue]=useState<string|null>("09:30:00");
    return <CraftProvider><CraftTimeField label="Hora" value={value} hourCycle={24} onChange={v=>{change(v);setValue(v);}}/></CraftProvider>;
  }
  render(<Example/>);
  const hour=screen.getByRole("spinbutton",{name:/^hora,/i});
  await userEvent.click(hour);
  await userEvent.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith("10:30:00");
});
it("rango vacío no inventa fechas ni emite un cambio al montar",()=>{
  const onChange=vi.fn<(v:CraftDateRange|null)=>void>();
  render(<form aria-label="Ficha"><CraftDateRangePicker label="Periodo" name="period" value={null} onChange={onChange}
    required placeholderValue="2024-02-29"/></form>);
  expect(formData().get("period.start")).toBe("");
  expect(formData().get("period.end")).toBe("");
  expect(onChange).not.toHaveBeenCalled();
});
