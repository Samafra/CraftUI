import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftDataTable} from "@craftui/react";
import type {CraftColumn,CraftTableFilter} from "@craftui/react";
beforeEach(()=>{if(!globalThis.CSS?.escape) vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
type RowData={id:string;name:string;amount:number;active:boolean};
const rows:readonly RowData[]=Object.freeze([
  {id:"a",name:"Álvaro Ruiz",amount:30,active:true},{id:"b",name:"Bea",amount:10,active:false},
  {id:"c",name:"Carla",amount:20,active:true},{id:"d",name:"Diego",amount:5,active:true},
]);
const columns:readonly CraftColumn<RowData>[]=[
  {id:"name",label:"Nombre",render:row=>row.name,searchText:row=>row.name,compare:(a,b)=>a.name.localeCompare(b.name)},
  {id:"amount",label:"Importe",render:row=>row.amount,compare:(a,b)=>a.amount-b.amount},
  {id:"active",label:"Estado",render:row=>row.active?"Activo":"Inactivo",searchText:row=>row.active?"Activo":"Inactivo"},
];
const filters:readonly CraftTableFilter<RowData>[]=[{id:"state",label:"Estado del registro",
  options:[{id:"yes",label:"Activos"},{id:"no",label:"Inactivos"}],matches:(row,id)=>row.active===(id==="yes")}];
it("filtra antes de paginar y ordena sin mutar, búsqueda insensible a tildes/caso",async()=>{
  const user=userEvent.setup();
  render(<CraftDataTable label="Registros" rows={rows} columns={columns} searchable pageSize={2}/>);
  await user.click(screen.getByRole("button",{name:"Siguiente"}));
  expect(screen.getByText("Diego")).toBeTruthy();
  await user.type(screen.getByRole("searchbox",{name:"Buscar registros"}),"ALVARO RUIZ");
  expect(screen.getByText("Álvaro Ruiz")).toBeTruthy();
  expect(screen.queryByText("Diego")).toBeNull();
  expect(screen.getByText("1–1 de 1 registros")).toBeTruthy();
  await user.click(screen.getByRole("button",{name:"Limpiar búsqueda"}));
  await user.click(screen.getByRole("columnheader",{name:"Importe"}));
  expect(screen.getByText("Diego")).toBeTruthy();
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(rows.map(row=>row.id)).toEqual(["a","b","c","d"]);
});
it("filtros y orden controlados se combinan con búsqueda y reinician página",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftDataTable label="Registros" rows={rows} columns={columns} filters={filters} filterValues={{state:"yes"}}
    searchValue="" searchable sort={{columnId:"amount",direction:"descending"}} onSortChange={changed} pageSize={1}/>);
  expect(screen.getByText("Álvaro Ruiz")).toBeTruthy();
  await userEvent.click(screen.getByRole("button",{name:"Siguiente"}));
  expect(screen.getByText("Carla")).toBeTruthy();
  rerender(<CraftDataTable label="Registros" rows={rows} columns={columns} filters={filters} filterValues={{state:"no"}}
    searchValue="" searchable sort={{columnId:"amount",direction:"descending"}} onSortChange={changed} pageSize={1}/>);
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(screen.getByText("Página 1 de 1")).toBeTruthy();
  await userEvent.click(screen.getByRole("columnheader",{name:"Importe"}));
  expect(changed).toHaveBeenCalledWith({columnId:"amount",direction:"ascending"});
  rerender(<CraftDataTable label="Registros" rows={rows} columns={columns} filters={filters} filterValues={{state:"no"}}
    searchValue="Carla" searchable/>);
  expect(screen.getByText("No hay registros que coincidan con los filtros.")).toBeTruthy();
});
it("selección múltiple por página conserva otras páginas, excluye filas no seleccionables y limpia globalmente",async()=>{
  const user=userEvent.setup();
  const changed=vi.fn();
  render(<CraftDataTable label="Registros" rows={rows} columns={columns} selectionMode="multiple"
    onSelectedIdsChange={changed} isRowSelectable={row=>row.active} pageSize={2}/>);
  const pageCheck=screen.getByRole("checkbox",{name:"Seleccionar página"});
  expect(screen.getByRole("checkbox",{name:/^Seleccionar b / }).hasAttribute("disabled")).toBe(true);
  await user.click(pageCheck);
  expect(changed).toHaveBeenLastCalledWith(["a"]);
  await user.click(screen.getByRole("button",{name:"Siguiente"}));
  await user.click(screen.getByRole("checkbox",{name:/^Seleccionar c / }));
  expect(changed).toHaveBeenLastCalledWith(["a","c"]);
  expect(screen.getByText("2 seleccionados")).toBeTruthy();
  await user.click(screen.getByRole("button",{name:"Anterior"}));
  expect((screen.getByRole("checkbox",{name:/^Seleccionar a / }) as HTMLInputElement).checked).toBe(true);
  await user.click(screen.getByRole("checkbox",{name:"Seleccionar página"}));
  expect(changed).toHaveBeenLastCalledWith(["c"]);
  await user.click(screen.getByRole("button",{name:"Limpiar selección de tabla"}));
  expect(changed).toHaveBeenLastCalledWith([]);
});
it("selección controlada conserva ids ocultos por filtro y no emite al cambiar los datos",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftDataTable label="Registros" rows={rows} columns={columns} selectionMode="multiple"
    selectedIds={["a","c"]} onSelectedIdsChange={changed} searchable searchValue="Diego"/>);
  expect(screen.getByText("2 seleccionados")).toBeTruthy();
  await userEvent.click(screen.getByRole("checkbox",{name:/^Seleccionar d / }));
  expect(changed).toHaveBeenCalledWith(["a","c","d"]);
  expect(screen.getByText("2 seleccionados")).toBeTruthy();
  rerender(<CraftDataTable label="Registros" rows={rows.slice(2)} columns={columns} selectionMode="multiple"
    selectedIds={["a","c"]} onSelectedIdsChange={changed}/>);
  expect(screen.getByText("1 seleccionado")).toBeTruthy();
  expect(changed).toHaveBeenCalledTimes(1);
});
it("acciones por fila notifican el registro sin modificar selección y se actualizan con nuevas props",async()=>{
  const action=vi.fn(),selected=vi.fn();
  const {rerender}=render(<CraftDataTable label="Registros" rows={rows} columns={columns} selectionMode="multiple"
    onSelectedIdsChange={selected} rowActions={()=>[{id:"edit",label:"Editar"}]} onRowAction={action}/>);
  const button=screen.getByRole("button",{name:"Acciones de a"});
  await userEvent.click(button);
  await userEvent.click(screen.getByRole("menuitem",{name:"Editar"}));
  expect(action).toHaveBeenCalledWith("edit",rows[0]);
  expect(selected).not.toHaveBeenCalled();
  rerender(<CraftDataTable label="Registros" rows={rows} columns={columns} selectionMode="multiple"
    rowActions={()=>[{id:"edit",label:"Editar",disabled:true}]} onRowAction={action}/>);
  expect(screen.getByRole("button",{name:"Acciones de a"}).hasAttribute("disabled")).toBe(true);
});
it("colecciones vacías, sin columnas y colisiones con columnas auxiliares",()=>{
  const {rerender}=render(<CraftDataTable label="Registros" rows={[]} columns={columns} selectionMode="multiple" emptyLabel="Vacío"/>);
  expect(screen.getByText("Vacío")).toBeTruthy();
  expect(screen.getByRole("checkbox",{name:"Seleccionar página"}).hasAttribute("disabled")).toBe(true);
  rerender(<CraftDataTable label="Registros" rows={rows} columns={[]} selectionMode="multiple"/>);
  expect(screen.getByText("No hay columnas configuradas.")).toBeTruthy();
  rerender(<CraftDataTable label="Registros" rows={rows} columns={[{id:"__craft_selection",label:"Identificador",render:row=>row.id}]} selectionMode="multiple"/>);
  expect(screen.getByRole("columnheader",{name:"Identificador"})).toBeTruthy();
  expect(screen.getByRole("checkbox",{name:/^Seleccionar a / })).toBeTruthy();
});
