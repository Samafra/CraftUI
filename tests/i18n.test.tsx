import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftProvider,createCraftI18n,useCraftI18n,CraftPagination,CraftPasswordField,CraftFileUpload,CraftDataTable,CraftDatePicker,CraftButton,CraftSelect} from "@craftui/react";
import type {CraftColumn} from "@craftui/react";

afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it("resuelve idiomas regionales, fallback, interpolación y formatos ISO sin conversión monetaria",()=>{
  const es=createCraftI18n(),en=createCraftI18n("en-us"),ca=createCraftI18n("ca-ES");
  expect(en.locale).toBe("en-US");
  expect([es.t("cancel"),en.t("cancel"),ca.t("cancel")]).toEqual(["Cancelar","Cancel","Cancel·lar"]);
  expect(createCraftI18n("fr-FR").language).toBe("es");
  expect(createCraftI18n("invalid_locale").locale).toBe("es-ES");
  expect(en.t("itemActions",{label:"{label}"})).toBe("Actions for {label}");
  expect(en.formatNumber(1234.56)).toBe("1,234.56");
  expect(es.formatNumber(1234.56)).toBe(new Intl.NumberFormat("es-ES").format(1234.56));
  expect(en.formatCurrency(12.5,"USD")).toBe("$12.50");
  expect(en.formatDate("2026-12-21",{dateStyle:"short"})).toBe("12/21/26");
  expect(()=>en.formatDate("not-a-date")).toThrow();
});
it("aplica overrides parciales y props explícitas, sin contaminación entre providers",()=>{
  function Scope(){const {t}=useCraftI18n();return <span>{t("retry")}</span>;}
  const {rerender}=render(<><CraftProvider locale="en-US" messages={{retry:"Try once more",previous:"Back"}}>
    <Scope/><CraftPagination totalItems={21} page={2} pageSize={10} onPageChange={()=>{}} nextLabel="Custom next"/>
  </CraftProvider><CraftProvider locale="ca-ES"><Scope/></CraftProvider></>);
  expect(screen.getByText("Try once more")).toBeTruthy();
  expect(screen.getByText("Tornar a provar")).toBeTruthy();
  expect(screen.getByRole("button",{name:"Back"})).toBeTruthy();
  expect(screen.getByRole("button",{name:"Custom next"})).toBeTruthy();
  rerender(<CraftProvider locale="es-ES"><Scope/></CraftProvider>);
  expect(screen.getByText("Reintentar")).toBeTruthy();
});
it("actualiza las etiquetas y la caché de la tabla al cambiar locale, mantiene selección y datos",async()=>{
  if(!globalThis.CSS?.escape)vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});
  const rows=[{id:"a",name:"Ana"}],columns:CraftColumn<(typeof rows)[number]>[]=[{id:"name",label:"Name",render:r=>r.name,searchText:r=>r.name}];
  const view=(locale:string)=><CraftProvider locale={locale}><CraftDataTable label="Customers" rows={rows} columns={columns} selectionMode="multiple" searchable rowActions={()=>[{id:"edit",label:"Edit"}]} onRowAction={()=>{}}/></CraftProvider>;
  const {rerender}=render(view("es-ES"));
  await userEvent.click(screen.getByRole("checkbox",{name:"Seleccionar a Ana"}));
  rerender(view("en-US"));
  expect(screen.getByRole("checkbox",{name:"Select a Ana"}).getAttribute("aria-checked")).not.toBe("false");
  expect((screen.getByRole("checkbox",{name:"Select a Ana"}) as HTMLInputElement).checked).toBe(true);
  expect(screen.getByRole("checkbox",{name:"Select page"})).toBeTruthy();
  expect(screen.getByRole("button",{name:"Actions for a"})).toBeTruthy();
  expect(screen.getByRole("columnheader",{name:"Actions"})).toBeTruthy();
  expect(screen.getByRole("searchbox",{name:"Search records"})).toBeTruthy();
  expect(screen.getByText("1 selected")).toBeTruthy();
});
it("reformula errores de archivos ya rechazados en el idioma nuevo y conserva la validez nativa",async()=>{
  const view=(locale:string)=><CraftProvider locale={locale}><CraftFileUpload label="File" maxFileSize={1}/></CraftProvider>;
  const {rerender}=render(view("es-ES"));
  const file=screen.getByLabelText("File") as HTMLInputElement;
  await userEvent.upload(file,new File(["abc"],"sample.txt",{type:"text/plain"}));
  expect(screen.getByRole("alert").textContent).toBe("El archivo supera el tamaño máximo: sample.txt.");
  rerender(view("en-US"));
  expect(screen.getByRole("alert").textContent).toBe("File exceeds maximum size: sample.txt.");
  expect(file.validationMessage).toBe("File exceeds maximum size: sample.txt.");
  expect(file.files?.length).toBe(0);
  await userEvent.click(screen.getByRole("button",{name:"Remove files"}));
  expect(file.validationMessage).toBe("");
});
it("traduce etiquetas de controles y conserva el valor ISO al cambiar idioma",()=>{
  const change=vi.fn();
  const view=(locale:string)=><CraftProvider locale={locale}><CraftDatePicker label="Date" value="2026-12-21" onChange={change}/><CraftPasswordField label="Password" value="" onChange={()=>{}}/><CraftButton loading>Save</CraftButton><CraftSelect label="Choice" options={[]} value={null} onChange={()=>{}}/></CraftProvider>;
  const {rerender}=render(view("es-ES"));
  expect(screen.getByRole("button",{name:"Abrir calendario Date"})).toBeTruthy();
  rerender(view("en-US"));
  expect(screen.getByRole("button",{name:"Open calendar Date"})).toBeTruthy();
  expect(screen.getByRole("button",{name:"Show password"})).toBeTruthy();
  expect(screen.getByText("Processing…")).toBeTruthy();
  expect(screen.getByText("Select")).toBeTruthy();
  expect(change).not.toHaveBeenCalled();
});
