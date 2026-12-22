import {afterEach,expect,it,vi} from "vitest";
import {act,cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftAlert,CraftBadge,CraftEmptyState,CraftProgress,CraftSkeleton,CraftSpinner,CraftToast} from "@craftui/react";
import type {CraftToastItem} from "@craftui/react";
afterEach(()=>{cleanup();vi.useRealTimers();});

it("Alert soporta anuncio explícito y cierre controlado; Badge mantiene texto e icono decorativo",async()=>{
  const dismiss=vi.fn();
  const {rerender}=render(<><CraftAlert title="Revisión" tone="warning" announce="assertive" onDismiss={dismiss}>Faltan datos</CraftAlert><CraftBadge tone="success" icon="check">Activo</CraftBadge></>);
  expect(screen.getByRole("alert").textContent).toContain("Faltan datos");
  expect(screen.getByText("Activo").closest(".craft-feedback-success")).toBeTruthy();
  expect(screen.queryByRole("img")).toBeNull();
  await userEvent.click(screen.getByRole("button",{name:"Cerrar aviso"}));
  expect(dismiss).toHaveBeenCalledOnce();
  expect(screen.getByText("Revisión")).toBeTruthy();
  rerender(<CraftAlert title="Información" announce="polite"/>);
  expect(screen.getByRole("status").textContent).toBe("Información");
  rerender(<CraftAlert title="Estático"/>);
  expect(screen.queryByRole("status")).toBeNull();
});

it("Spinner tiene texto accesible y Skeleton es decorativo y acotado",()=>{
  const {container}=render(<><CraftSpinner label="Cargando" showLabel={false} size="large"/><CraftSkeleton shape="text" lines={999}/><CraftSkeleton shape="circle" width={40}/></>);
  expect(screen.getByRole("status").textContent).toBe("Cargando");
  const skeleton=container.querySelector(".craft-skeleton[data-shape=text]")!;
  expect(skeleton.getAttribute("aria-hidden")).toBe("true");
  expect(skeleton.children).toHaveLength(20);
  expect(container.querySelector(".craft-skeleton[data-shape=circle]")?.children).toHaveLength(1);
});

it("Progress usa rango accesible, clampa valor y admite indeterminación y rango inválido",()=>{
  const {rerender}=render(<CraftProgress label="Carga" value={500} min={10} max={60}/>);
  const bar=screen.getByRole("progressbar",{name:"Carga"});
  expect(bar.getAttribute("aria-valuemin")).toBe("10");
  expect(bar.getAttribute("aria-valuemax")).toBe("60");
  expect(bar.getAttribute("aria-valuenow")).toBe("60");
  rerender(<CraftProgress label="Carga" value={25} min={5} max={5}/>);
  expect(bar.getAttribute("aria-valuenow")).toBe("25");
  expect(bar.getAttribute("aria-valuemax")).toBe("100");
  rerender(<CraftProgress label="Carga" value={NaN}/>);
  expect(bar.hasAttribute("aria-valuenow")).toBe(false);
  expect(screen.getByText("En curso")).toBeTruthy();
});

it("EmptyState compone una acción real sin estado de negocio propio",async()=>{
  const create=vi.fn();
  render(<CraftEmptyState title="Sin datos" description="Añade un expediente" action={<button onClick={create}>Crear</button>}/>);
  expect(screen.getByText("Sin datos")).toBeTruthy();
  await userEvent.click(screen.getByRole("button",{name:"Crear"}));
  expect(create).toHaveBeenCalledOnce();
});

it("Toast encola mensajes controlados, anuncia solo nuevos y restaura foco al cerrar",async()=>{
  function Example(){
    const [items,setItems]=useState<CraftToastItem[]>([]);
    return <><button onClick={()=>setItems([{id:"a",title:"Guardado"},{id:"b",title:"Urgente",announce:"assertive"}])}>Mostrar</button>
      <CraftToast items={items} onDismiss={id=>setItems(current=>current.filter(item=>item.id!==id))}/></>;
  }
  const user=userEvent.setup();
  render(<Example/>);
  const trigger=screen.getByRole("button",{name:"Mostrar"});
  await user.click(trigger);
  const region=screen.getByRole("region",{name:"Notificaciones"});
  expect(within(region).getByRole("status").textContent).toContain("Guardado");
  expect(within(region).getByRole("alert").textContent).toContain("Urgente");
  await user.tab();
  const first=within(region).getByRole("button",{name:"Cerrar notificación: Guardado"});
  expect(document.activeElement).toBe(first);
  await user.keyboard("{Enter}");
  const second=within(region).getByRole("button",{name:"Cerrar notificación: Urgente"});
  expect(document.activeElement).toBe(second);
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("region")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("Toast temporal aplica mínimo de 5 s, pausa con puntero/foco y conserva persistentes",()=>{
  vi.useFakeTimers();
  const dismiss=vi.fn();
  const items:CraftToastItem[]=[{id:"a",title:"Temporal",durationMs:100},{id:"b",title:"Persistente"}];
  const {container,unmount}=render(<CraftToast items={items} onDismiss={dismiss}/>);
  const item=container.querySelector('[data-toast-id="a"]')!;
  const tick=(ms:number)=>act(()=>{vi.advanceTimersByTime(ms);});
  tick(2000);
  // jsdom does not implement PointerEvent pointerType on all versions, so focus is the
  // deterministic unit path; Playwright checks actual hover behavior.
  const button=within(item as HTMLElement).getByRole("button");
  act(()=>{button.focus();});
  tick(10000);
  expect(dismiss).not.toHaveBeenCalled();
  act(()=>{button.blur();});
  tick(2999);
  expect(dismiss).not.toHaveBeenCalled();
  tick(1);
  expect(dismiss).toHaveBeenCalledExactlyOnceWith("a");
  tick(10000);
  expect(dismiss).toHaveBeenCalledTimes(1);
  unmount();
  tick(10000);
  expect(dismiss).toHaveBeenCalledTimes(1);
});
