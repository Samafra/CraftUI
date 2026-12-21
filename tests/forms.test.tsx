import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,fireEvent,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftProvider,CraftTextField,CraftTextArea,CraftNumberField,CraftCheckbox,CraftRadioGroup,CraftSwitch} from "@craftui/react";

afterEach(cleanup);

it("amplía TextField sin perder nombre, descripción, error ni atributos nativos",()=>{
  const change=vi.fn();
  render(<CraftTextField label="Correo" name="email" type="email" autoComplete="email" maxLength={40}
    value="mal" onChange={change} description="Dirección de contacto" error="Correo inválido" required readOnly/>);
  const input=screen.getByRole("textbox",{name:"Correo"}) as HTMLInputElement;
  expect(input.type).toBe("email");
  expect(input.name).toBe("email");
  expect(input.maxLength).toBe(40);
  expect(input.autocomplete).toBe("email");
  expect(input.readOnly).toBe(true);
  expect(input.required).toBe(true);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const described=input.getAttribute("aria-describedby")!.split(" ").map(id=>document.getElementById(id)?.textContent);
  expect(described).toContain("Dirección de contacto");
  expect(described).toContain("Correo inválido");
});
it("TextArea mantiene texto multilínea, longitud, filas, descripción y error",()=>{
  const change=vi.fn();
  render(<CraftTextArea label="Notas" value="" name="notes" onChange={change} rows={4} maxLength={50}
    description="Hasta 50" error="Introduce una nota" resize="none"/>);
  const input=screen.getByRole("textbox",{name:"Notas"}) as HTMLTextAreaElement;
  expect(input.rows).toBe(4);
  expect(input.maxLength).toBe(50);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.dataset.resize).toBe("none");
  fireEvent.change(input,{target:{value:"Línea 1\nLínea 2"}});
  expect(change).toHaveBeenCalledWith("Línea 1\nLínea 2");
});
it("NumberField presenta null como vacío y entrega números al confirmar",async()=>{
  const change=vi.fn();
  function Example(){
    const [value,setValue]=useState<number|null>(null);
    return <CraftProvider locale="es-ES"><CraftNumberField label="Cantidad" value={value}
      onChange={v=>{change(v);setValue(v);}} step={0.5} min={0} max={10} formatOptions={{maximumFractionDigits:1}}/></CraftProvider>;
  }
  render(<Example/>);
  const input=screen.getByLabelText("Cantidad",{selector:"input"}) as HTMLInputElement;
  expect(input.value).toBe("");
  await userEvent.type(input,"2,5");
  await userEvent.tab();
  expect(change).toHaveBeenLastCalledWith(2.5);
  expect(input.value).toBe("2,5");
  await userEvent.clear(input);
  await userEvent.tab();
  expect(change).toHaveBeenLastCalledWith(null);
});
it("Checkbox informa selección, estado mixto y descripción; no activa un disabled",async()=>{
  const change=vi.fn();
  const {rerender}=render(<CraftCheckbox label="Aceptar" value={false} onChange={change} indeterminate description="Opcional"/>);
  const input=screen.getByRole("checkbox",{name:"Aceptar"}) as HTMLInputElement;
  expect(input.indeterminate).toBe(true);
  expect(input.getAttribute("aria-describedby")).toBeTruthy();
  await userEvent.click(input);
  expect(change).toHaveBeenCalledWith(true);
  rerender(<CraftCheckbox label="Aceptar" value={true} onChange={change} disabled/>);
  expect(input.checked).toBe(true);
  expect(input.disabled).toBe(true);
  await userEvent.click(input);
  expect(change).toHaveBeenCalledTimes(1);
});
it("RadioGroup selecciona por id, omite deshabilitados y acepta ausencia de selección",async()=>{
  const change=vi.fn();
  function Example(){
    const [value,setValue]=useState<string|null>(null);
    return <CraftRadioGroup label="Canal" value={value} onChange={v=>{change(v);setValue(v);}}
      options={[{id:"a",label:"Uno"},{id:"b",label:"Dos",disabled:true},{id:"c",label:"Tres"}]}/>;
  }
  render(<Example/>);
  const group=screen.getByRole("radiogroup",{name:"Canal"});
  const one=within(group).getByRole("radio",{name:"Uno"}) as HTMLInputElement;
  expect(one.checked).toBe(false);
  await userEvent.click(one);
  expect(change).toHaveBeenLastCalledWith("a");
  await userEvent.keyboard("{ArrowDown}");
  expect(change).toHaveBeenLastCalledWith("c");
  expect((within(group).getByRole("radio",{name:"Tres"}) as HTMLInputElement).checked).toBe(true);
});
it("Switch expone rol y estado, y conserva la selección en solo lectura",async()=>{
  const change=vi.fn();
  const {rerender}=render(<CraftSwitch label="Avisos" value={false} onChange={change}/>);
  const input=screen.getByRole("switch",{name:"Avisos"}) as HTMLInputElement;
  await userEvent.click(input);
  expect(change).toHaveBeenCalledWith(true);
  rerender(<CraftSwitch label="Avisos" value onChange={change} readOnly/>);
  expect(input.checked).toBe(true);
  await userEvent.click(input);
  expect(change).toHaveBeenCalledTimes(1);
});
it("envío nativo serializa los controles y omite disabled y booleanos no seleccionados",()=>{
  render(<form aria-label="Ficha">
    <CraftTextField label="Nombre" name="name" value="Ana" onChange={()=>{}}/>
    <CraftTextArea label="Notas" name="notes" value="Nota" onChange={()=>{}}/>
    <CraftNumberField label="Cantidad" name="qty" step={0.5} value={2.5} onChange={()=>{}} hideSteppers/>
    <CraftCheckbox label="Aceptar" name="accepted" value onChange={()=>{}} submissionValue="yes"/>
    <CraftRadioGroup label="Canal" name="channel" value="email" options={[{id:"email",label:"Correo"}]} onChange={()=>{}}/>
    <CraftSwitch label="Avisos" name="alerts" value={false} onChange={()=>{}}/>
    <CraftTextField label="Excluido" name="excluded" value="secreto" onChange={()=>{}} disabled/>
  </form>);
  const form=screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement;
  expect(Object.fromEntries(new FormData(form))).toEqual({name:"Ana",notes:"Nota",qty:"2.5",accepted:"yes",channel:"email"});
});
it("NumberField de solo lectura y radio deshabilitado no modifican el valor",async()=>{
  const change=vi.fn();
  render(<><CraftNumberField label="Saldo" value={5} onChange={change} readOnly/>
    <CraftRadioGroup label="Canal" disabled value="a" onChange={change} options={[{id:"a",label:"Uno"},{id:"b",label:"Dos"}]}/></>);
  expect((screen.getByLabelText("Saldo",{selector:"input"}) as HTMLInputElement).readOnly).toBe(true);
  for(const button of screen.getAllByRole("button")) {
    expect(button.getAttribute("type")).toBe("button");
    expect(button.hasAttribute("disabled") || button.getAttribute("aria-disabled")==="true").toBe(true);
  }
  expect((screen.getByRole("radio",{name:"Dos"}) as HTMLInputElement).disabled).toBe(true);
  await userEvent.click(screen.getByRole("radio",{name:"Dos"}));
  expect(change).not.toHaveBeenCalled();
});
