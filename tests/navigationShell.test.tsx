import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {CraftMenu,CraftSidebar,CraftNavigationBar} from "@craftui/react";
import type {CraftNavigationItem,CraftNavigationLinkItem} from "@craftui/react";
afterEach(cleanup);
const links:readonly CraftNavigationLinkItem[]=[
  {id:"home",label:"Inicio",href:"#home",icon:"home"},
  {id:"clients",label:"Clientes",href:"#clients"},
  {id:"blocked",label:"Bloqueado",href:"#blocked",disabled:true},
  {id:"external",label:"Externo",href:"https://example.com",target:"_blank"},
];
const menu:readonly CraftNavigationItem[]=[
  links[0],{kind:"group",id:"management",label:"Gestión",children:links.slice(1,3)},links[3],
];
it("Menu usa enlaces nativos y sincroniza la página actual sin fingir selección",()=>{
  const {rerender}=render(<CraftMenu label="Menú" items={menu} currentId="clients"/>);
  const nav=screen.getByRole("navigation",{name:"Menú"});
  expect(within(nav).getByRole("link",{name:"Clientes"}).getAttribute("href")).toBe("#clients");
  expect(within(nav).getByRole("link",{name:"Clientes"}).getAttribute("aria-current")).toBe("page");
  expect(within(nav).getByRole("link",{name:"Bloqueado"}).tagName).not.toBe("A");
  rerender(<CraftMenu label="Menú" items={menu} currentId="home"/>);
  expect(within(nav).getByRole("link",{name:"Inicio"}).getAttribute("aria-current")).toBe("page");
  expect(within(nav).getByRole("link",{name:"Clientes"}).hasAttribute("aria-current")).toBe(false);
});
it("Menu revela la ruta activa y permite contraer grupos mediante teclado",async()=>{
  const user=userEvent.setup();
  const {rerender}=render(<CraftMenu label="Menú" items={menu} currentId="home"/>);
  const toggle=screen.getByRole("button",{name:"Gestión"});
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.getElementById(toggle.getAttribute("aria-controls")!)?.hidden).toBe(true);
  toggle.focus();
  await user.keyboard(" ");
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("link",{name:"Clientes"})).toBeNull();
  rerender(<CraftMenu label="Menú" items={menu} currentId="clients"/>);
  expect(screen.getByRole("link",{name:"Clientes"}).getAttribute("aria-current")).toBe("page");
});
it("Menu deshabilita grupos completos y no crea landmarks vacíos",()=>{
  const {rerender}=render(<CraftMenu label="Menú" items={[{kind:"group",id:"g",label:"Grupo",disabled:true,defaultExpanded:true,children:links}]} currentId="home"/>);
  expect(screen.getByRole("button",{name:"Grupo"}).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("link",{name:"Inicio"}).getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByRole("link",{name:"Inicio"}).hasAttribute("aria-current")).toBe(false);
  rerender(<CraftMenu label="Menú" items={[]}/>);
  expect(screen.queryByRole("navigation")).toBeNull();
});
it("Sidebar no tabula contenido oculto y conserva el foco del botón",async()=>{
  const user=userEvent.setup();
  const changed=vi.fn();
  render(<><CraftSidebar label="Lateral" items={menu} header="Cabecera" footer="Pie" collapsible onCollapsedChange={changed}/><button>Después</button></>);
  await user.click(screen.getByRole("button",{name:"Contraer menú"}));
  const toggle=screen.getByRole("button",{name:"Expandir menú"});
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(toggle);
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(document.getElementById(toggle.getAttribute("aria-controls")!)?.hidden).toBe(true);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button",{name:"Después"}));
  await user.click(toggle);
  expect(screen.getByRole("navigation",{name:"Lateral"})).toBeTruthy();
  expect(changed.mock.calls).toEqual([[true],[false]]);
});
it("Sidebar controlado solicita cambios sin alterar su estado por sí solo",async()=>{
  const changed=vi.fn();
  const {rerender}=render(<CraftSidebar label="Lateral" items={menu} collapsible collapsed onCollapsedChange={changed} expandLabel="Abrir"/>);
  await userEvent.click(screen.getByRole("button",{name:"Abrir"}));
  expect(changed).toHaveBeenCalledWith(false);
  expect(screen.queryByRole("navigation")).toBeNull();
  rerender(<CraftSidebar label="Lateral" items={menu} collapsible collapsed={false}/>);
  expect(screen.getByRole("navigation")).toBeTruthy();
  rerender(<CraftSidebar label="Lateral" items={menu} collapsed/>);
  expect(screen.queryByRole("button",{name:"Expandir menú"})).toBeNull();
  expect(screen.getByRole("navigation")).toBeTruthy();
});
it("NavigationBar conserva destinos, nueva pestaña segura y ruta actual",()=>{
  const {rerender}=render(<CraftNavigationBar label="Barra" items={links} currentId="home"/>);
  const nav=screen.getByRole("navigation",{name:"Barra"});
  expect(within(nav).getByRole("link",{name:"Inicio"}).getAttribute("aria-current")).toBe("page");
  const external=within(nav).getByRole("link",{name:/Externo/});
  expect(external.getAttribute("target")).toBe("_blank");
  expect(external.getAttribute("rel")).toBe("noopener noreferrer");
  rerender(<CraftNavigationBar label="Barra" items={links} currentId="unknown"/>);
  expect(nav.querySelector("[aria-current]")).toBeNull();
  rerender(<CraftNavigationBar label="Barra" items={[]}/>);
  expect(screen.queryByRole("navigation")).toBeNull();
});
