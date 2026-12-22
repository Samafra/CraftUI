import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftBreadcrumb,CraftLink,CraftTabs} from "@craftui/react";
import type {CraftTabItem} from "@craftui/react";
// jsdom does not expose CSS.escape; React Aria uses it for quoted data-key selectors.
// This test-only shim covers fixture keys; Chromium exercises the real browser API.
beforeEach(()=>{if(!globalThis.CSS?.escape) vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});

const items:readonly CraftTabItem[]=[
  {id:"a",label:"Uno",panel:<p>Panel uno</p>},
  {id:"b",label:"Dos",panel:<p>Panel dos</p>,disabled:true},
  {id:"c",label:"Tres",panel:<p>Panel tres</p>},
];
it("Link mantiene href, descarga, página actual y protege el nuevo contexto",()=>{
  render(<><CraftLink href="/clientes" current>Clientes</CraftLink>
    <CraftLink href="https://example.com" target="_blank" rel="external Opener">Externo</CraftLink>
    <CraftLink href="/manual.pdf" download="manual.pdf">Manual</CraftLink></>);
  const current=screen.getByRole("link",{name:"Clientes"});
  expect(current.tagName).toBe("A");
  expect(current.getAttribute("href")).toBe("/clientes");
  expect(current.getAttribute("aria-current")).toBe("page");
  const external=screen.getByRole("link",{name:/Externo.*abre en una pestaña nueva/});
  expect(external.getAttribute("target")).toBe("_blank");
  expect(external.getAttribute("rel")?.split(" ")).toEqual(["external","noopener","noreferrer"]);
  expect(screen.getByRole("link",{name:"Manual"}).getAttribute("download")).toBe("manual.pdf");
});
it("Link deshabilitado no es un ancla ni participa en Tab",async()=>{
  render(<><CraftLink href="#uno" disabled>Inactivo</CraftLink><CraftLink href="#dos">Activo</CraftLink></>);
  const disabled=screen.getByRole("link",{name:"Inactivo"});
  expect(disabled.tagName).not.toBe("A");
  expect(disabled.getAttribute("aria-disabled")).toBe("true");
  await userEvent.tab();
  expect(document.activeElement).toBe(screen.getByRole("link",{name:"Activo"}));
});
it("Breadcrumb representa jerarquía, ancestros navegables, último elemento actual y vacío",()=>{
  const {rerender}=render(<CraftBreadcrumb label="Ruta" items={[
    {id:"home",label:"Inicio",href:"/"},{id:"disabled",label:"Sin acceso",disabled:true,href:"/admin"},
    {id:"current",label:"Ficha",href:"/ficha"},
  ]}/>);
  const nav=screen.getByRole("navigation",{name:"Ruta"});
  expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
  expect(within(nav).getByRole("link",{name:"Inicio"}).getAttribute("href")).toBe("/");
  expect(within(nav).getByRole("link",{name:"Sin acceso"}).tagName).not.toBe("A");
  expect(within(nav).getByText("Ficha").closest("[aria-current]")?.getAttribute("aria-current")).toBe("page");
  expect(within(nav).queryByRole("link",{name:"Ficha"})).toBeNull();
  rerender(<CraftBreadcrumb items={[]}/>);
  expect(screen.queryByRole("navigation")).toBeNull();
});
it("Tabs controlado notifica id, omite deshabilitados y sincroniza selección/panel",async()=>{
  const changed=vi.fn();
  function Example(){
    const [active,setActive]=useState("a");
    return <CraftTabs label="Ficha" items={items} selectedId={active} onSelectionChange={id=>{changed(id);setActive(id);}}/>;
  }
  render(<Example/>);
  const a=screen.getByRole("tab",{name:"Uno"}),b=screen.getByRole("tab",{name:"Dos"}),c=screen.getByRole("tab",{name:"Tres"});
  expect(a.getAttribute("aria-selected")).toBe("true");
  expect(b.getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByRole("tabpanel",{name:"Uno"}).id).toBe(a.getAttribute("aria-controls"));
  await userEvent.click(c);
  expect(changed).toHaveBeenLastCalledWith("c");
  expect(c.getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tabpanel",{name:"Tres"}).textContent).toBe("Panel tres");
  expect(screen.queryByText("Panel uno")).toBeNull();
});
it("Tabs resuelve ids inválidos, colección reducida, vacío y todos deshabilitados sin callbacks espurios",()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftTabs label="Ficha" items={items} defaultSelectedId="b" onSelectionChange={changed}/>);
  expect(screen.getByRole("tab",{name:"Uno"}).getAttribute("aria-selected")).toBe("true");
  rerender(<CraftTabs label="Ficha" items={items.slice(1)} onSelectionChange={changed}/>);
  expect(screen.getByRole("tab",{name:"Tres"}).getAttribute("aria-selected")).toBe("true");
  rerender(<CraftTabs label="Ficha" items={[items[1]]} onSelectionChange={changed}/>);
  expect(screen.getByRole("tab",{name:"Dos"}).getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByRole("tabpanel",{name:"Dos"})).toBeTruthy();
  rerender(<CraftTabs label="Ficha" items={[]} emptyLabel="Vacío" onSelectionChange={changed}/>);
  expect(screen.getByRole("status").textContent).toBe("Vacío");
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(changed).not.toHaveBeenCalled();
});
it("Tabs conserva instancias si keepMounted y distingue el panel activo",async()=>{
  function Counter(){
    const [count,setCount]=useState(0);
    return <button onClick={()=>setCount(count+1)}>Contador {count}</button>;
  }
  render(<CraftTabs label="Ficha" keepMounted items={[{id:"a",label:"Uno",panel:<Counter/>},items[2]]}/>);
  const user=userEvent.setup();
  await user.click(screen.getByRole("button",{name:"Contador 0"}));
  await user.click(screen.getByRole("tab",{name:"Tres"}));
  expect(screen.getByText("Contador 1").closest(".craft-tab-panel")?.hasAttribute("data-inert")).toBe(true);
  await user.click(screen.getByRole("tab",{name:"Uno"}));
  expect(within(screen.getByRole("tabpanel",{name:"Uno"})).getByText("Contador 1")).toBeTruthy();
});
