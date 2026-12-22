import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftButton,CraftFileUpload,CraftForm,CraftSlider,CraftTextField} from "@craftui/react";
import type {CraftSliderRange} from "@craftui/react";
afterEach(cleanup);

function formData(){return new FormData(screen.getByRole("form",{name:"Ficha"}) as HTMLFormElement);}
function fileInput(){return screen.getByLabelText(/^Adjuntos/) as HTMLInputElement;}
const file=(name:string,contents="abc",type="text/plain")=>new File([contents],name,{type});

it("Slider conserva número y extremo por nombre, con rango inmutable y ayuda accesible",()=>{
  const range=Object.freeze([20,80]) as CraftSliderRange;
  render(<form aria-label="Ficha"><CraftSlider label="Prioridad" name="p" min={10} max={90} step={5} value={40} onChange={()=>{}} description="Ajusta prioridad"/>
    <CraftSlider range label="Intervalo" name="r" value={range} onChange={()=>{}} startLabel="Desde" endLabel="Hasta"/></form>);
  expect(formData().get("p")).toBe("40");
  expect(formData().get("r.min")).toBe("20");
  expect(formData().get("r.max")).toBe("80");
  expect(screen.getByRole("slider",{name:/Prioridad/}).getAttribute("aria-describedby")).toBeTruthy();
  expect(range).toEqual([20,80]);
});
it("Slider deshabilitado no entra en FormData; error se asocia a la entrada",()=>{
  render(<form aria-label="Ficha"><CraftSlider label="Prioridad" name="p" value={40} onChange={()=>{}} disabled error="Error de prioridad"/></form>);
  const slider=screen.getByRole("slider");
  expect((slider as HTMLInputElement).disabled).toBe(true);
  expect(slider.getAttribute("aria-invalid")).toBe("true");
  expect(formData().has("p")).toBe(false);
});
it("FileUpload conserva los archivos reales bajo una clave y limpiar devuelve el foco",async()=>{
  const change=vi.fn();
  render(<form aria-label="Ficha"><CraftFileUpload label="Adjuntos" name="docs" multiple accept=".txt,application/pdf" onChange={change}/></form>);
  const files=[file("nota.TXT"),file("informe.pdf","pdf","application/pdf")];
  const user=userEvent.setup();
  await user.upload(fileInput(),files);
  expect(change).toHaveBeenLastCalledWith(files);
  // jsdom/user-event mocks FileList; real multipart FormData is verified in Chromium.
  expect(Array.from(fileInput().files??[]).map(f=>f.name)).toEqual(["nota.TXT","informe.pdf"]);
  expect(screen.getByRole("list",{name:"Archivos seleccionados"})).toBeTruthy();
  await user.click(screen.getByRole("button",{name:"Quitar archivos"}));
  expect(fileInput().files?.length).toBe(0);
  expect(document.activeElement).toBe(fileInput());
  expect(change).toHaveBeenLastCalledWith([]);
});
it("FileUpload rechaza atómicamente tipo, tamaño individual y cantidad",async()=>{
  const user=userEvent.setup({applyAccept:false});
  const change=vi.fn();
  render(<CraftFileUpload label="Adjuntos" multiple accept=".txt" maxFiles={2} maxFileSize={3} onChange={change}/>);
  await user.upload(fileInput(),[file("ok.txt"),file("bad.exe")]);
  expect(screen.getByRole("alert").textContent).toContain("Tipo de archivo");
  expect(fileInput().files?.length).toBe(0);
  expect(fileInput().validity.valid).toBe(false);
  await user.upload(fileInput(),file("grande.txt","1234"));
  expect(screen.getByRole("alert").textContent).toContain("tamaño máximo");
  await user.upload(fileInput(),[file("a.txt"),file("b.txt"),file("c.txt")]);
  expect(screen.getByRole("alert").textContent).toContain("máximo 2");
  expect(change).toHaveBeenLastCalledWith([]);
  await user.upload(fileInput(),file("bien.txt"));
  expect(fileInput().validity.valid).toBe(true);
  expect(screen.queryByRole("alert")).toBeNull();
});
it("FileUpload límite total, requerido, reset nativo y deshabilitado",async()=>{
  const user=userEvent.setup(),change=vi.fn();
  render(<form aria-label="Ficha"><CraftFileUpload label="Adjuntos" name="docs" multiple required maxTotalSize={4} onChange={change}/>
    <CraftFileUpload label="Otro" name="other" disabled/><button type="reset">Reset</button></form>);
  expect(fileInput().validity.valueMissing).toBe(true);
  await user.upload(fileInput(),[file("a.txt"),file("b.txt")]);
  expect(screen.getByRole("alert").textContent).toContain("tamaño total");
  await user.upload(fileInput(),file("a.txt"));
  expect(fileInput().validity.customError).toBe(false);
  expect(fileInput().files?.length).toBe(1);
  expect(formData().has("other")).toBe(false);
  await user.click(screen.getByRole("button",{name:"Reset"}));
  await waitFor(()=>expect(screen.queryByRole("list",{name:"Archivos seleccionados"})).toBeNull());
  expect(fileInput().files?.length).toBe(0);
  expect(change).toHaveBeenLastCalledWith([]);
});
it("CraftForm aplica requisitos nativos antes de reglas cruzadas, enfoca resumen y permite corregir",async()=>{
  const validate=vi.fn((data:FormData)=>String(data.get("title")).trim().length<3?["Asunto demasiado corto"]:[]);
  const submit=vi.fn();
  function Example(){
    const [value,setValue]=useState("");
    return <CraftForm label="Ficha" validate={validate} onSubmit={submit}><CraftTextField label="Asunto" name="title" value={value}
      onChange={setValue} required/><CraftButton type="submit">Guardar</CraftButton></CraftForm>;
  }
  render(<Example/>);
  const user=userEvent.setup();
  const button=screen.getByRole("button",{name:"Guardar"}),input=screen.getByRole("textbox",{name:"Asunto"});
  await user.click(button);
  expect(validate).not.toHaveBeenCalled();
  await user.type(input,"ab");
  await user.click(button);
  expect(submit).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toContain("Asunto demasiado corto");
  expect(document.activeElement).toBe(screen.getByRole("alert"));
  await user.type(input,"c");
  await user.click(button);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0][0].get("title")).toBe("abc");
  expect(screen.queryByRole("alert")).toBeNull();
});
