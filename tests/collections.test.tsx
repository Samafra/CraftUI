import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftList,CraftTree} from "@craftui/react";
import type {CraftCollectionItem,CraftTreeNode} from "@craftui/react";
beforeEach(()=>{if(!globalThis.CSS?.escape)vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
const items:readonly CraftCollectionItem[]=[{id:"a",label:"Ana",description:"Primera"},{id:"b",label:"Bea",disabled:true},{id:"c",label:"Carla"}];
const nodes:readonly CraftTreeNode[]=[{id:"root",label:"Raíz",children:[{id:"child",label:"Hija",children:[{id:"leaf",label:"Hoja"}]}]},
  {id:"other",label:"Otra"},{id:"locked",label:"Bloqueada",disabled:true,children:[{id:"secret",label:"Reservada"}]}];
const checkbox=(label:string)=>screen.getByRole("checkbox",{name:new RegExp("^Seleccionar "+label)});
it("lista múltiple normaliza ids, permite seleccionar habilitados y mantiene acciones independientes",async()=>{
  const user=userEvent.setup(),change=vi.fn(),action=vi.fn();
  render(<CraftList label="Lista" items={items} selectionMode="multiple" defaultSelectedIds={["a","a","b","absent"]}
    onSelectionChange={change} itemActions={()=>[{id:"edit",label:"Editar"}]} onItemAction={action}/>);
  expect((checkbox("Ana") as HTMLInputElement).checked).toBe(true);
  expect(checkbox("Bea").hasAttribute("disabled")).toBe(true);
  await user.click(checkbox("Carla"));
  expect(change).toHaveBeenLastCalledWith(["a","c"]);
  await user.click(screen.getByRole("button",{name:"Acciones de Ana"}));
  await user.click(screen.getByRole("menuitem",{name:"Editar"}));
  expect(action).toHaveBeenCalledWith("edit",items[0]);
  expect(change).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button",{name:"Acciones de Bea"}).hasAttribute("disabled")).toBe(true);
});
it("lista simple controlada no cambia hasta recibir props y elimina selección interna al desaparecer",async()=>{
  const change=vi.fn();
  const {rerender}=render(<CraftList label="Lista" items={items} selectionMode="single" selectedIds={["a","c"]} onSelectionChange={change}/>);
  const row=screen.getByRole("row",{name:/Carla/});
  await userEvent.click(row);
  expect(change).toHaveBeenLastCalledWith(["c"]);
  expect(row.getAttribute("aria-selected")).toBe("false");
  rerender(<CraftList label="Lista" items={items} selectionMode="single" selectedIds={["c"]} onSelectionChange={change}/>);
  expect(screen.getByRole("row",{name:/Carla/}).getAttribute("aria-selected")).toBe("true");
  rerender(<CraftList label="Lista" items={items.slice(0,2)} selectionMode="single" selectedIds={["c"]} onSelectionChange={change}/>);
  expect(screen.queryByRole("row",{name:/Carla/})).toBeNull();
  expect(change).toHaveBeenCalledTimes(1);
});
it("árbol conserva selección de descendientes contraídos, permite modificar visibles y recupera expansión",async()=>{
  const user=userEvent.setup(),change=vi.fn(),expand=vi.fn();
  render(<CraftTree label="Árbol" items={nodes} selectionMode="multiple" defaultExpandedIds={["root","child"]}
    defaultSelectedIds={["leaf"]} onSelectionChange={change} onExpandedChange={expand}/>);
  expect(screen.getByRole("treegrid",{name:"Árbol"})).toBeTruthy();
  expect((checkbox("Hoja") as HTMLInputElement).checked).toBe(true);
  await user.click(screen.getByRole("button",{name:/Contraer Raíz/}));
  expect(screen.queryByText("Hoja")).toBeNull();
  expect(change).not.toHaveBeenCalled();
  await user.click(checkbox("Otra"));
  expect(change).toHaveBeenLastCalledWith(["leaf","other"]);
  await user.click(screen.getByRole("button",{name:/Expandir Raíz/}));
  expect((checkbox("Hoja") as HTMLInputElement).checked).toBe(true);
  expect(expand).toHaveBeenLastCalledWith(expect.arrayContaining(["root","child"]));
  expect(screen.getByRole("row",{name:"Hoja"}).getAttribute("aria-level")).toBe("3");
});
it("árbol controlado solicita expansión, excluye ramas deshabilitadas y no inventa callbacks por cambios externos",async()=>{
  const expand=vi.fn(),select=vi.fn();
  const {rerender}=render(<CraftTree label="Árbol" items={nodes} selectionMode="multiple" expandedIds={["locked"]} selectedIds={["secret","other"]}
    onExpandedChange={expand} onSelectionChange={select}/>);
  expect(screen.queryByText("Reservada")).toBeNull();
  expect(checkbox("Bloqueada").hasAttribute("disabled")).toBe(true);
  await userEvent.click(screen.getByRole("button",{name:/Expandir Raíz/}));
  expect(expand).toHaveBeenLastCalledWith(["root"]);
  expect(screen.queryByText("Hija")).toBeNull();
  rerender(<CraftTree label="Árbol" items={nodes} selectionMode="multiple" expandedIds={["root"]} selectedIds={["child"]} onExpandedChange={expand} onSelectionChange={select}/>);
  expect((checkbox("Hija") as HTMLInputElement).checked).toBe(true);
  expect(select).not.toHaveBeenCalled();
});
it("árbol activa acciones de un nodo con el registro original y poda estado interno tras eliminar ramas",async()=>{
  const user=userEvent.setup(),action=vi.fn(),select=vi.fn();
  const props={label:"Árbol",selectionMode:"multiple" as const,defaultExpandedIds:["root","child"],defaultSelectedIds:["leaf"],
    onSelectionChange:select,itemActions:()=>[{id:"view",label:"Detalle"}],onItemAction:action};
  const {rerender}=render(<CraftTree {...props} items={nodes}/>);
  await user.click(screen.getByRole("button",{name:"Acciones de Hoja"}));
  await user.click(screen.getByRole("menuitem",{name:"Detalle"}));
  expect(action).toHaveBeenCalledWith("view",nodes[0].children![0].children![0]);
  expect(select).not.toHaveBeenCalled();
  rerender(<CraftTree {...props} items={nodes.slice(1)}/>);
  rerender(<CraftTree {...props} items={nodes}/>);
  expect(screen.queryByText("Hoja")).toBeNull();
  await user.click(screen.getByRole("button",{name:/Expandir Raíz/}));
  await user.click(screen.getByRole("button",{name:/Expandir Hija/}));
  expect((checkbox("Hoja") as HTMLInputElement).checked).toBe(false);
});
it("colecciones vacías, duplicados y ciclos quedan acotados; no se mutan los datos",()=>{
  const {rerender}=render(<CraftList label="Lista" items={[]} emptyLabel="Vacía"/>);
  expect(screen.getByText("Vacía")).toBeTruthy();
  rerender(<CraftList label="Lista" items={[...items,items[0]]}/>);
  expect(screen.getAllByRole("row")).toHaveLength(3);
  const loop:CraftTreeNode={id:"loop",label:"Ciclo"};
  loop.children=[loop];
  rerender(<CraftTree label="Árbol" items={[loop]} defaultExpandedIds={["loop"]}/>);
  expect(within(screen.getByRole("treegrid")).getAllByRole("row")).toHaveLength(1);
  expect(screen.queryByRole("button",{name:/Expandir Ciclo/})).toBeNull();
  expect(loop.children[0]).toBe(loop);
  rerender(<CraftTree label="Árbol" items={[]} emptyLabel="Sin nodos"/>);
  expect(screen.getByText("Sin nodos")).toBeTruthy();
});
