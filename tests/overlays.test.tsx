import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftButton,CraftDialog,CraftConfirmDialog,CraftDrawer,CraftPopover,CraftTooltip} from "@craftui/react";
// jsdom does not expose CSS.escape; React Aria uses it for quoted data-key selectors.
// This test-only shim covers fixture keys; Chromium exercises the real browser API.
beforeEach(()=>{if(!globalThis.CSS?.escape) vi.stubGlobal("CSS",{escape:(value:string)=>value.replace(/[^a-zA-Z0-9_-]/gu,ch=>"\\"+ch.codePointAt(0)!.toString(16)+" ")});});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});

it("Dialog conserva confirmación y cierre por defecto y tamaño configurable",async()=>{
  const confirm=vi.fn();
  function Example(){
    const [open,setOpen]=useState(false);
    return <><CraftButton onPress={()=>setOpen(true)}>Abrir</CraftButton>
      <CraftDialog open={open} onOpenChange={setOpen} title="Detalle" size="lg" description="Descripción" onConfirm={confirm}>Contenido</CraftDialog></>;
  }
  const user=userEvent.setup();
  render(<Example/>);
  await user.click(screen.getByRole("button",{name:"Abrir"}));
  const dialog=screen.getByRole("dialog",{name:"Detalle"});
  expect(dialog.closest(".craft-modal")?.getAttribute("data-size")).toBe("lg");
  expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("Descripción");
  await user.click(within(dialog).getByRole("button",{name:"Confirmar"}));
  expect(confirm).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("Dialog mantiene abierto un proceso controlado y bloquea cierre mientras carga",async()=>{
  const change=vi.fn(),confirm=vi.fn();
  const user=userEvent.setup();
  const {rerender}=render(<CraftDialog open onOpenChange={change} title="Editar" onConfirm={confirm} closeOnConfirm={false} showCloseButton>Datos</CraftDialog>);
  await user.click(screen.getByRole("button",{name:"Confirmar"}));
  expect(confirm).toHaveBeenCalledOnce();
  expect(change).not.toHaveBeenCalled();
  rerender(<CraftDialog open onOpenChange={change} title="Editar" onConfirm={confirm} closeOnConfirm={false} showCloseButton confirmLoading>Datos</CraftDialog>);
  expect(screen.getByRole("button",{name:"Cancelar"}).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("button",{name:"Cerrar diálogo"}).hasAttribute("disabled")).toBe(true);
  await user.keyboard("{Escape}");
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toBeTruthy();
  rerender(<CraftDialog open onOpenChange={change} title="Editar" onConfirm={confirm} confirmDisabled>Datos</CraftDialog>);
  expect(screen.getByRole("button",{name:"Confirmar"}).hasAttribute("disabled")).toBe(true);
});
it("ConfirmDialog usa alertdialog, descripción y acción no destructiva inicial",async()=>{
  const changed=vi.fn(),confirm=vi.fn();
  render(<CraftConfirmDialog open onOpenChange={changed} title="Eliminar" description="Acción irreversible"
    onConfirm={confirm} confirmVariant="danger" confirmLabel="Eliminar definitivamente"/>);
  const dialog=screen.getByRole("alertdialog",{name:"Eliminar"});
  const cancel=within(dialog).getByRole("button",{name:"Cancelar"});
  expect(document.activeElement).toBe(cancel);
  expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("Acción irreversible");
  await userEvent.keyboard("{Enter}");
  expect(changed).toHaveBeenCalledWith(false);
  expect(confirm).not.toHaveBeenCalled();
});
it("Drawer comparte modal, posición y pie personalizado con función de cierre",async()=>{
  const change=vi.fn();
  const {rerender}=render(<CraftDrawer open onOpenChange={change} position="bottom" title="Panel" footer={close=><CraftButton onPress={close}>Listo</CraftButton>}>Contenido</CraftDrawer>);
  const dialog=screen.getByRole("dialog",{name:"Panel"});
  expect(dialog.closest(".craft-drawer")?.getAttribute("data-position")).toBe("bottom");
  expect(within(dialog).queryByRole("button",{name:"Cerrar"})).toBeNull();
  await userEvent.click(within(dialog).getByRole("button",{name:"Listo"}));
  expect(change).toHaveBeenCalledWith(false);
  rerender(<CraftDrawer open onOpenChange={change} position="start" title="Panel" footer={null}>Contenido</CraftDrawer>);
  expect(dialog.closest(".craft-drawer")?.getAttribute("data-position")).toBe("start");
  expect(within(dialog).queryByRole("button")).toBeNull();
});
it("Popover abre contenido interactivo y cierra por acción; deshabilitado impide apertura",async()=>{
  const user=userEvent.setup();
  const {rerender}=render(<CraftPopover label="Información" title="Detalle">{close=><CraftButton onPress={close}>Entendido</CraftButton>}</CraftPopover>);
  await user.click(screen.getByRole("button",{name:"Información"}));
  const detail=screen.getByRole("dialog",{name:"Detalle"});
  await user.click(within(detail).getByRole("button",{name:"Entendido"}));
  expect(screen.queryByRole("dialog")).toBeNull();
  const change=vi.fn();
  rerender(<CraftPopover open disabled onOpenChange={change} label="Información" title="Detalle">Contenido</CraftPopover>);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button",{name:"Información"}).hasAttribute("disabled")).toBe(true);
  expect(change).toHaveBeenCalledWith(false);
});
it("Tooltip vincula ayuda de texto a un botón enfocado sin convertirla en acción",async()=>{
  const user=userEvent.setup();
  render(<CraftTooltip content="Ayuda contextual" delay={0} closeDelay={0}><CraftButton>Ayuda</CraftButton></CraftTooltip>);
  await user.tab();
  const tip=await screen.findByRole("tooltip");
  expect(tip.textContent).toBe("Ayuda contextual");
  expect(screen.getByRole("button",{name:"Ayuda"}).getAttribute("aria-describedby")).toBe(tip.id);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).toBeNull();
});
