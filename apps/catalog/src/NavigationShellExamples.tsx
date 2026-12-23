import {useEffect,useState} from "react";
import {CraftMenu,CraftSidebar,CraftNavigationBar} from "@craftui/react";
import type {CraftNavigationItem,CraftNavigationLinkItem} from "@craftui/react";

const links:readonly CraftNavigationLinkItem[]=[
  {id:"nav-resumen",label:"Resumen",href:"#nav-resumen",icon:"home"},
  {id:"nav-clientes",label:"Clientes",href:"#nav-clientes",icon:"layers"},
  {id:"nav-informes",label:"Informes",href:"#nav-informes",icon:"info"},
  {id:"nav-admin",label:"Administración",href:"#nav-admin",icon:"settings",disabled:true},
];
const menu:readonly CraftNavigationItem[]=[
  links[0],{kind:"group",id:"gestion",label:"Gestión",icon:"layers",children:links.slice(1,3)},links[3],
];
function selectedRoute(){
  const hash=typeof window==="undefined"?"":window.location.hash.slice(1);
  return links.some(link=>link.id===hash&&!link.disabled)?hash:"nav-resumen";
}
export function NavigationShellExamples(){
  const [currentId,setCurrentId]=useState(selectedRoute);
  useEffect(()=>{
    const update=()=>setCurrentId(selectedRoute());
    window.addEventListener("hashchange",update);
    update();
    return ()=>window.removeEventListener("hashchange",update);
  },[]);
  return <section id="menus" tabIndex={-1} className="demo-card">
    <h2>Menús y barras de navegación</h2>
    <p>Enlaces reales sincronizados con la ruta del navegador.</p>
    <div className="foundation-group">
      <h3>Barra horizontal</h3>
      <CraftNavigationBar label="Área de trabajo" items={links} currentId={currentId}/>
    </div>
    <div className="foundation-group">
      <h3>Barra lateral y páginas</h3>
      <div className="nav-shell-example">
        <CraftSidebar label="Navegación lateral" header="Gestión empresarial" footer="Área de demostración"
          collapsible items={menu} currentId={currentId}/>
        <div className="nav-shell-pages">
          <p role="status">Página activa: {links.find(link=>link.id===currentId)?.label}</p>
          {links.filter(link=>!link.disabled).map(link=><section className="nav-shell-page" key={link.id} id={link.id}>
            <h4>{link.label}</h4>
            {link.id===currentId&&<p>Contenido de la página de {link.label.toLowerCase()}.</p>}
          </section>)}
        </div>
      </div>
    </div>
    <div className="foundation-group">
      <h3>Menú vertical independiente</h3>
      <CraftMenu label="Menú secundario" items={menu} currentId={currentId}/>
    </div>
  </section>;
}
