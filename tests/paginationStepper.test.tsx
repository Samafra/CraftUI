import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftPagination,CraftStepper,CraftDataTable} from "@craftui/react";
import type {CraftStepItem} from "@craftui/react";
afterEach(cleanup);

it("Pagination representa rangos y ventana acotada, solicita cambios sin modificar el control",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftPagination totalItems={123} pageSize={5} page={12} onPageChange={changed}/>);
  expect(screen.getByText("56–60 de 123 registros")).toBeTruthy();
  expect(screen.getByRole("button",{name:"Página 12"}).getAttribute("aria-current")).toBe("page");
  expect(screen.queryByRole("button",{name:"Página 5"})).toBeNull();
  expect(screen.getAllByText("…")).toHaveLength(2);
  await userEvent.click(screen.getByRole("button",{name:"Página 25"}));
  expect(changed).toHaveBeenLastCalledWith(25);
  expect(screen.getByRole("button",{name:"Página 12"}).getAttribute("aria-current")).toBe("page");
  rerender(<CraftPagination totalItems={123} pageSize={5} page={25} onPageChange={changed}/>);
  expect(screen.getByText("121–123 de 123 registros")).toBeTruthy();
  expect(screen.getByRole("button",{name:"Siguiente"}).hasAttribute("disabled")).toBe(true);
  await userEvent.click(screen.getByRole("button",{name:"Página 25"}));
  expect(changed).toHaveBeenCalledTimes(1);
});
it("Pagination normaliza valores y limita colecciones grandes; vacío y deshabilitado no navegan",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftPagination totalItems={Number.MAX_SAFE_INTEGER} pageSize={1} page={Infinity} onPageChange={changed}/>);
  expect(screen.getAllByRole("button").length).toBeLessThan(12);
  expect(screen.getByRole("button",{name:"Página 1"}).getAttribute("aria-current")).toBe("page");
  rerender(<CraftPagination totalItems={-4} pageSize={NaN} page={-2} onPageChange={changed}/>);
  expect(screen.getByText("0–0 de 0 registros")).toBeTruthy();
  expect(screen.getAllByRole("button").every(button=>button.hasAttribute("disabled"))).toBe(true);
  rerender(<CraftPagination totalItems={11} pageSize={5} page={99} onPageChange={changed} disabled/>);
  expect(screen.getByText("11–11 de 11 registros")).toBeTruthy();
  expect(screen.getAllByRole("button").every(button=>button.hasAttribute("disabled"))).toBe(true);
  expect(changed).not.toHaveBeenCalled();
});
it("Pagination compacta y tamaño controlado, sin opciones repetidas ni inválidas",async()=>{
  const changed=vi.fn(),sizeChanged=vi.fn();
  render(<CraftPagination totalItems={40} pageSize={5} page={2} onPageChange={changed}
    variant="compact" pageSizeOptions={[0,10,10,20,NaN]} onPageSizeChange={sizeChanged}/>);
  expect(screen.getByText("Página 2 de 8")).toBeTruthy();
  const select=screen.getByRole("combobox",{name:"Registros por página"});
  expect(within(select).getAllByRole("option")).toHaveLength(3);
  await userEvent.selectOptions(select,"10");
  expect(sizeChanged).toHaveBeenCalledWith(10);
  expect(changed).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button",{name:"Anterior"}));
  expect(changed).toHaveBeenCalledWith(1);
});
const steps:readonly CraftStepItem[]=[
  {id:"a",label:"Datos",status:"complete"},
  {id:"b",label:"Revisión",status:"error",description:"Faltan datos"},
  {id:"c",label:"Confirmación"},
  {id:"d",label:"Archivo",disabled:true},
];
it("Stepper aplica la política anterior, estados y selección controlada",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftStepper label="Proceso" steps={steps} currentId="b" onStepChange={changed}/>);
  expect(screen.getByRole("list",{name:"Proceso"})).toBeTruthy();
  expect(screen.getByRole("button",{name:/Revisión/}).getAttribute("aria-current")).toBe("step");
  expect(screen.getByText("Actual · Error")).toBeTruthy();
  expect(screen.getByRole("button",{name:/Confirmación/}).hasAttribute("disabled")).toBe(true);
  await userEvent.click(screen.getByRole("button",{name:/Datos/}));
  expect(changed).toHaveBeenCalledWith("a");
  expect(screen.getByRole("button",{name:/Revisión/}).getAttribute("aria-current")).toBe("step");
  rerender(<CraftStepper label="Proceso" steps={steps} currentId="a" onStepChange={changed} navigation="all"/>);
  await userEvent.click(screen.getByRole("button",{name:/Confirmación/}));
  expect(changed).toHaveBeenLastCalledWith("c");
  expect(screen.getByRole("button",{name:/Archivo/}).hasAttribute("disabled")).toBe(true);
});
it("Stepper informativo, id inexistente y colección vacía",()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftStepper label="Proceso" steps={steps} currentId="b" navigation="none" orientation="vertical" onStepChange={changed}/>);
  const list=screen.getByRole("list",{name:"Proceso"});
  expect(list.getAttribute("data-orientation")).toBe("vertical");
  expect(list.querySelector('[aria-current="step"]')?.textContent).toContain("Revisión");
  expect(screen.queryByRole("button")).toBeNull();
  rerender(<CraftStepper label="Proceso" steps={steps} currentId="unknown" onStepChange={changed}/>);
  expect(list.querySelector("[aria-current]")).toBeNull();
  expect(screen.getAllByRole("button").every(b=>b.hasAttribute("disabled"))).toBe(true);
  rerender(<CraftStepper label="Proceso" steps={[]} currentId="unknown"/>);
  expect(screen.queryByRole("list")).toBeNull();
});
it("DataTable reutiliza Pagination compacta y conserva una página válida al reducir y ampliar registros",async()=>{
  const rows=Array.from({length:5},(_,i)=>({id:String(i),name:"Registro "+(i+1)}));
  const columns=[{id:"name",label:"Nombre",render:(row:typeof rows[number])=>row.name}];
  const {rerender}=render(<CraftDataTable label="Registros" rows={rows} columns={columns} pageSize={2}/>);
  await userEvent.click(screen.getByRole("button",{name:"Siguiente"}));
  await userEvent.click(screen.getByRole("button",{name:"Siguiente"}));
  expect(screen.getByText("Registro 5")).toBeTruthy();
  rerender(<CraftDataTable label="Registros" rows={rows.slice(0,2)} columns={columns} pageSize={2}/>);
  expect(screen.getByText("Página 1 de 1")).toBeTruthy();
  rerender(<CraftDataTable label="Registros" rows={rows} columns={columns} pageSize={2}/>);
  expect(screen.getByText("Página 1 de 3")).toBeTruthy();
  expect(screen.getByText("Registro 1")).toBeTruthy();
});
