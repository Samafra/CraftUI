import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftDataTable} from "@craftui/react";
import type {CraftColumn,CraftRemoteTableOptions,CraftRemoteTableQuery} from "@craftui/react";
import {fetchRemotePage} from "../apps/catalog/src/remoteTableService";
beforeEach(()=>{if(!globalThis.CSS?.escape)vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.useRealTimers();});
type Row={id:string;name:string;active:boolean};
const rows:readonly Row[]=[{id:"b",name:"Bea",active:false},{id:"a",name:"Ana",active:true}];
const columns:readonly CraftColumn<Row>[]=[{id:"name",label:"Nombre",render:r=>r.name,sortable:true}];
const query:CraftRemoteTableQuery={page:2,pageSize:2,search:"",filters:{},sort:null};
const options=(changes:Partial<CraftRemoteTableOptions>={}):CraftRemoteTableOptions=>({query,totalItems:9,state:{status:"ready"},onQueryChange:vi.fn(),...changes});
it("respeta exactamente la página y el orden del servidor sin buscar, filtrar ni ordenar localmente",()=>{
  const compare=vi.fn(()=>{throw Error("Comparación local");});
  const searchText=vi.fn(()=>{throw Error("Búsqueda local");});
  const matches=vi.fn(()=>{throw Error("Filtro local");});
  render(<CraftDataTable label="Remota" rows={rows} columns={[{...columns[0],compare,searchText}]}
    searchable filters={[{id:"local",label:"Local",options:[{id:"x",label:"X"}],matches}]}
    remote={options({query:{...query,search:"no coincide",filters:{state:"yes"},sort:{columnId:"name",direction:"ascending"}},
      filters:[{id:"state",label:"Estado remoto",options:[{id:"yes",label:"Activos"}]}]})}/>);
  expect(screen.getAllByRole("row").slice(1).map(row=>row.textContent)).toEqual(["Bea","Ana"]);
  expect(screen.getByText("3–4 de 9 registros")).toBeTruthy();
  expect(screen.getByRole("columnheader",{name:"Nombre"}).getAttribute("aria-sort")).toBe("ascending");
  expect(compare).not.toHaveBeenCalled();expect(searchText).not.toHaveBeenCalled();expect(matches).not.toHaveBeenCalled();
});
it("emite una sola consulta completa controlada por navegación, tamaño, búsqueda, filtro y orden",async()=>{
  const change=vi.fn();const user=userEvent.setup();
  const remote=options({onQueryChange:change,filters:[{id:"state",label:"Estado remoto",options:[{id:"yes",label:"Activos"}]}]});
  render(<CraftDataTable label="Remota" rows={rows} columns={columns} remote={remote} searchable pageSizeOptions={[2,4]} paginationVariant="numbered"/>);
  await user.click(screen.getByRole("button",{name:"Página 3"}));
  expect(change).toHaveBeenLastCalledWith({...query,page:3});
  await user.selectOptions(screen.getByRole("combobox",{name:"Registros por página"}),"4");
  expect(change).toHaveBeenLastCalledWith({...query,page:1,pageSize:4});
  await user.type(screen.getByRole("searchbox",{name:"Buscar registros"}),"x");
  expect(change).toHaveBeenLastCalledWith({...query,page:1,search:"x"});
  await user.click(screen.getByRole("button",{name:"Todos Estado remoto"}));
  await user.click(screen.getByRole("option",{name:"Activos"}));
  expect(change).toHaveBeenLastCalledWith({...query,page:1,filters:{state:"yes"}});
  await user.click(screen.getByRole("columnheader",{name:"Nombre"}));
  expect(change).toHaveBeenLastCalledWith({...query,page:1,sort:{columnId:"name",direction:"ascending"}});
  expect(change).toHaveBeenCalledTimes(5);
  expect(screen.getByRole("button",{name:"Página 2"}).getAttribute("aria-current")).toBe("page");
});
it("distingue carga, error con reintento, vacío filtrado y vacío sin filtros; no muestra filas antiguas",async()=>{
  const retry=vi.fn();
  const {rerender}=render(<CraftDataTable label="Remota" rows={rows} columns={columns} remote={options({state:{status:"loading"}})}/>);
  expect(screen.getByRole("status").textContent).toBe("Cargando registros…");
  expect(screen.getByRole("grid").closest("[aria-busy]")?.getAttribute("aria-busy")).toBe("true");
  expect(screen.queryByText("Ana")).toBeNull();
  expect(screen.getByRole("button",{name:"Siguiente"}).hasAttribute("disabled")).toBe(true);
  rerender(<CraftDataTable label="Remota" rows={rows} columns={columns} remote={options({state:{status:"error",message:"Error de red",onRetry:retry}})}/>);
  expect(screen.getByRole("alert").textContent).toBe("Error de red");
  expect(screen.queryByText("Ana")).toBeNull();
  await userEvent.click(screen.getByRole("button",{name:"Reintentar"}));
  expect(retry).toHaveBeenCalledTimes(1);
  rerender(<CraftDataTable label="Remota" rows={[]} columns={columns} searchable remote={options({totalItems:0,query:{...query,page:1,search:"x"}})}/>);
  expect(screen.getByText("No hay registros que coincidan con los filtros.")).toBeTruthy();
  rerender(<CraftDataTable label="Remota" rows={[]} columns={columns} remote={options({totalItems:0,query:{...query,page:1}})}/>);
  expect(screen.getByText("No hay registros.")).toBeTruthy();
});
it("selección remota conserva ids fuera de página y descarta bloqueados conocidos; acciones reciben fila real",async()=>{
  const change=vi.fn(),action=vi.fn(),user=userEvent.setup();
  const common={label:"Remota",columns,selectionMode:"multiple" as const,selectedIds:["off","b"],onSelectedIdsChange:change,
    isRowSelectable:(r:Row)=>r.active,rowActions:()=>[{id:"edit",label:"Editar"}],onRowAction:action};
  const {rerender}=render(<CraftDataTable {...common} rows={rows} remote={options()}/>);
  expect(screen.getByText("1 seleccionado")).toBeTruthy();
  expect(screen.getByRole("checkbox",{name:/^Seleccionar b /}).hasAttribute("disabled")).toBe(true);
  await user.click(screen.getByRole("checkbox",{name:"Seleccionar página"}));
  expect(change).toHaveBeenLastCalledWith(["off","a"]);
  await user.click(screen.getByRole("button",{name:"Acciones de a"}));
  await user.click(screen.getByRole("menuitem",{name:"Editar"}));
  expect(action).toHaveBeenCalledWith("edit",rows[1]);
  rerender(<CraftDataTable {...common} selectedIds={["off","a"]} rows={[]} remote={options({state:{status:"loading"}})}/>);
  expect(screen.getByText("2 seleccionados")).toBeTruthy();
  rerender(<CraftDataTable {...common} selectedIds={["off","a"]} rows={[{id:"off",name:"Otro",active:true}]} remote={options({query:{...query,page:3}})}/>);
  expect((screen.getByRole("checkbox",{name:/^Seleccionar off /}) as HTMLInputElement).checked).toBe(true);
  await user.click(screen.getByRole("button",{name:"Limpiar selección de tabla"}));
  expect(change).toHaveBeenLastCalledWith([]);
});
it("servicio simulado filtra y ordena antes de paginar y cancela peticiones obsoletas",async()=>{
  vi.useFakeTimers();
  const old=new AbortController();
  const obsolete=fetchRemotePage(query,old.signal);
  const rejected=expect(obsolete).rejects.toMatchObject({name:"AbortError"});
  old.abort();await rejected;
  const response=fetchRemotePage({...query,page:1,filters:{state:"closed"},sort:{columnId:"amount",direction:"ascending"}},new AbortController().signal);
  await vi.runAllTimersAsync();
  expect(await response).toMatchObject({totalItems:5,rows:[{id:"RM-010"},{id:"RM-012"}]});
  const failed=fetchRemotePage(query,new AbortController().signal,true);
  const failure=expect(failed).rejects.toThrow("No se pudo consultar");
  await vi.runAllTimersAsync();await failure;
});
