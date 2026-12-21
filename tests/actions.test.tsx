import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {createRef} from "react";
import {CraftButton,CraftIconButton,CraftButtonGroup,CraftDropdownMenu,CraftSplitButton} from "@craftui/react";
afterEach(cleanup);

it("amplía Button sin cambiar su semántica y expone el ref",()=>{
  const ref=createRef<HTMLButtonElement>();
  render(<CraftButton ref={ref} variant="outline" startIcon="add" endIcon="arrow-right" fullWidth>Crear</CraftButton>);
  const button=screen.getByRole("button",{name:"Crear"});
  expect(ref.current).toBe(button);
  expect(button.className).toContain("craft-button-outline");
  expect(button.className).toContain("craft-button-full");
  expect(button.querySelectorAll("svg[aria-hidden=true]")).toHaveLength(2);
});
it("hereda las opciones del grupo y permite sobrescribir la variante",()=>{
  render(<CraftButtonGroup label="Acciones" variant="secondary" size="small" connected>
    <CraftButton>Uno</CraftButton><CraftIconButton icon="delete" label="Dos" variant="danger"/>
  </CraftButtonGroup>);
  expect(screen.getByRole("group",{name:"Acciones"}).getAttribute("data-connected")).toBe("true");
  expect(screen.getByRole("button",{name:"Uno"}).className).toContain("cu-bg-surface");
  expect(screen.getByRole("button",{name:"Uno"}).className).toContain("craft-button-small");
  expect(screen.getByRole("button",{name:"Dos"}).className).toContain("craft-action-icon-small");
  expect(screen.getByRole("button",{name:"Dos"}).className).toContain("cu-bg-danger");
});
it("un grupo deshabilitado impide acciones incluso en grupos anidados",async()=>{
  const press=vi.fn();
  render(<CraftButtonGroup label="Exterior" disabled><CraftButtonGroup label="Interior" disabled={false}>
    <CraftButton disabled={false} onPress={press}>Uno</CraftButton><CraftIconButton icon="add" label="Dos" onPress={press}/>
  </CraftButtonGroup></CraftButtonGroup>);
  for(const name of ["Uno","Dos"]) {
    const button=screen.getByRole("button",{name});
    expect(button.hasAttribute("disabled")).toBe(true);
    await userEvent.click(button);
  }
  expect(press).not.toHaveBeenCalled();
});
it("un botón de icono tiene nombre accesible y no actúa en carga",async()=>{
  const press=vi.fn();
  const {rerender}=render(<CraftIconButton icon="edit" label="Editar" onPress={press}/>);
  await userEvent.click(screen.getByRole("button",{name:"Editar"}));
  expect(press).toHaveBeenCalledTimes(1);
  rerender(<CraftIconButton icon="edit" label="Editar" loading onPress={press}/>);
  const button=screen.getByRole("button",{name:"Editar: Procesando…"});
  expect(button.getAttribute("aria-disabled")).toBe("true");
  await userEvent.click(button);
  expect(press).toHaveBeenCalledTimes(1);
});
it("deshabilita los menús sin acciones disponibles",()=>{
  const action=vi.fn();
  render(<><CraftDropdownMenu label="Vacío" items={[]} onAction={action}/>
  <CraftDropdownMenu label="Inactivo" items={[{kind:"separator",id:"s"},{id:"x",label:"X",disabled:true}]} onAction={action}/></>);
  expect(screen.getByRole("button",{name:"Vacío"}).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("button",{name:"Inactivo"}).hasAttribute("disabled")).toBe(true);
});
it("SplitButton separa la desactivación de cada acción y bloquea ambas en carga",async()=>{
  const press=vi.fn(),action=vi.fn(),items=[{id:"draft",label:"Borrador"}];
  const {rerender}=render(<CraftSplitButton label="Guardar" items={items} onPress={press} onAction={action} menuDisabled/>);
  await userEvent.click(screen.getByRole("button",{name:"Guardar"}));
  expect(press).toHaveBeenCalledTimes(1);
  expect(action).not.toHaveBeenCalled();
  expect(screen.getByRole("button",{name:"Guardar: más opciones"}).hasAttribute("disabled")).toBe(true);
  rerender(<CraftSplitButton label="Guardar" items={items} onPress={press} onAction={action} primaryDisabled/>);
  expect(screen.getByRole("button",{name:"Guardar"}).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("button",{name:"Guardar: más opciones"}).hasAttribute("disabled")).toBe(false);
  rerender(<CraftSplitButton label="Guardar" items={items} onPress={press} onAction={action} loading/>);
  expect(screen.getByRole("button",{name:"Procesando…"}).getAttribute("aria-disabled")).toBe("true");
  expect(screen.getByRole("button",{name:"Guardar: más opciones"}).hasAttribute("disabled")).toBe(true);
});
