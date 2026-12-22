import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftProvider,CraftSelect,CraftComboBox,CraftMultiSelect} from "@craftui/react";
import type {CraftOption} from "@craftui/react";
afterEach(cleanup);

const options:readonly CraftOption[]=[
  {id:"a",label:"Ávila",description:"Provincia"},
  {id:"b",label:"Barcelona"},
  {id:"c",label:"Cádiz",disabled:true},
];
it("Select conserva API y añade etiqueta, ayuda, error, required y FormData",()=>{
  render(<form aria-label="Ficha"><CraftSelect label="Ciudad" name="city" options={options} value="a" onChange={()=>{}}
    required error="Error de ciudad" description="Elige ciudad"/></form>);
  const button=screen.getByRole("button",{name:/Ávila.*Ciudad/});
  expect(button.closest(".craft-field")?.hasAttribute("data-invalid")).toBe(true);
  expect(button.getAttribute("aria-describedby")).toBeTruthy();
  expect(screen.getByText("Error de ciudad")).toBeTruthy();
  expect(new FormData(screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement).get("city")).toBe("a");
});
it("Select limpia y devuelve el foco sin enviar el formulario",async()=>{
  const change=vi.fn(),submit=vi.fn();
  function Example(){
    const [value,setValue]=useState<string|null>("a");
    return <form onSubmit={e=>{e.preventDefault();submit();}}><CraftSelect label="Ciudad" options={options}
      value={value} onChange={v=>{change(v);setValue(v);}} clearable/></form>;
  }
  render(<Example/>);
  await userEvent.click(screen.getByRole("button",{name:"Limpiar selección"}));
  expect(change).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole("button",{name:/Seleccionar.*Ciudad/})).toBe(document.activeElement);
  expect(submit).not.toHaveBeenCalled();
});
it("Select y MultiSelect deshabilitados bloquean trigger y limpieza",()=>{
  render(<><CraftSelect label="Ciudad" options={options} value="a" onChange={()=>{}} disabled clearable/>
    <CraftMultiSelect label="Ciudades" options={options} value={["a"]} onChange={()=>{}} disabled/></>);
  for(const button of screen.getAllByRole("button")) expect(button.hasAttribute("disabled")).toBe(true);
});
it("MultiSelect serializa ids repetidos con el mismo name y no muta el array",async()=>{
  const initial=Object.freeze(["a","b"]);
  const change=vi.fn();
  render(<form aria-label="Ficha"><CraftMultiSelect label="Ciudades" name="cities" options={options}
    value={initial} onChange={change}/></form>);
  const form=screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement;
  expect(new FormData(form).getAll("cities")).toEqual(["a","b"]);
  await userEvent.click(screen.getByRole("button",{name:"Limpiar selección múltiple"}));
  expect(change).toHaveBeenCalledWith([]);
  expect(initial).toEqual(["a","b"]);
});
it("ComboBox envía id no etiqueta y soporta solo lectura",()=>{
  render(<form aria-label="Ficha"><CraftComboBox label="Ciudad" name="city" options={options}
    value="a" onChange={()=>{}} readOnly/></form>);
  const input=screen.getByRole("combobox",{name:"Ciudad"}) as HTMLInputElement;
  expect(input.value).toBe("Ávila");
  expect(input.readOnly).toBe(true);
  expect(new FormData(screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement).get("city")).toBe("a");
});
it("ComboBox muestra ayuda y error y bloquea controles deshabilitados",()=>{
  render(<CraftComboBox label="Ciudad" options={options} value={null} onChange={()=>{}} disabled
    description="Busca tu ciudad" error="Ciudad inválida"/>);
  const input=screen.getByRole("combobox",{name:"Ciudad"}) as HTMLInputElement;
  expect(input.disabled).toBe(true);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toBeTruthy();
  expect(screen.getByRole("button").hasAttribute("disabled")).toBe(true);
});
