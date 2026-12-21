import {afterEach,expect,it,vi} from "vitest";
import {cleanup,render,screen,fireEvent} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {useState} from "react";
import {CraftProvider,CraftCurrencyField,CraftPasswordField,CraftSearchField,craftIconNames} from "@craftui/react";
afterEach(cleanup);

it("CurrencyField usa moneda y precisión de Intl sin cambiar el número enviado",()=>{
  render(<CraftProvider locale="es-ES"><form aria-label="Importes">
    <CraftCurrencyField label="Euros" name="eur" value={12.5} onChange={()=>{}}/>
    <CraftCurrencyField label="Yenes" name="jpy" currency="JPY" value={2500} onChange={()=>{}}/>
    <CraftCurrencyField label="Dinares" currency="KWD" name="kwd" value={1.234} onChange={()=>{}}/>
    <CraftCurrencyField label="Vacío" name="empty" value={null} onChange={()=>{}}/>
  </form></CraftProvider>);
  for(const [label,currency,value] of [["Euros","EUR",12.5],["Yenes","JPY",2500],["Dinares","KWD",1.234]] as const) {
    expect((screen.getByLabelText(label,{selector:"input"}) as HTMLInputElement).value)
      .toBe(new Intl.NumberFormat("es-ES",{style:"currency",currency,useGrouping:true}).format(value));
  }
  expect((screen.getByLabelText("Vacío",{selector:"input"}) as HTMLInputElement).value).toBe("");
  const data=new FormData(screen.getByRole("form",{name:"Importes"}) as HTMLFormElement);
  expect([data.get("eur"),data.get("jpy"),data.get("kwd")]).toEqual(["12.5","2500","1.234"]);
});
it("CurrencyField confirma decimales localizados y vacío; respeta límites",async()=>{
  const change=vi.fn();
  function Example(){
    const [value,setValue]=useState<number|null>(null);
    return <CraftProvider locale="es-ES"><CraftCurrencyField label="Precio" value={value}
      onChange={v=>{change(v);setValue(v);}} min={0} max={100}/></CraftProvider>;
  }
  render(<Example/>);
  const input=screen.getByLabelText("Precio",{selector:"input"}) as HTMLInputElement;
  await userEvent.type(input,"12,35");
  await userEvent.tab();
  expect(change).toHaveBeenLastCalledWith(12.35);
  await userEvent.clear(input);
  await userEvent.type(input,"120");
  await userEvent.tab();
  expect(change).toHaveBeenLastCalledWith(100);
  await userEvent.clear(input);
  await userEvent.tab();
  expect(change).toHaveBeenLastCalledWith(null);
});
it("PasswordField oculta por defecto y alterna sin cambiar valor ni enviar formulario",async()=>{
  const change=vi.fn(),submit=vi.fn();
  render(<form onSubmit={e=>{e.preventDefault();submit();}}><CraftPasswordField label="Clave" name="password" value="ficticia"
    onChange={change} minLength={8} autoComplete="new-password" description="Solo ejemplo"/></form>);
  const input=screen.getByLabelText("Clave") as HTMLInputElement;
  expect(input.type).toBe("password");
  expect(input.autocomplete).toBe("new-password");
  expect(input.minLength).toBe(8);
  await userEvent.click(screen.getByRole("button",{name:"Mostrar contraseña"}));
  expect(input.type).toBe("text");
  expect(input.value).toBe("ficticia");
  await userEvent.click(screen.getByRole("button",{name:"Ocultar contraseña"}));
  expect(input.type).toBe("password");
  expect(input.value).toBe("ficticia");
  expect(change).not.toHaveBeenCalled();
  expect(submit).not.toHaveBeenCalled();
  expect(craftIconNames).toContain("eye");
  expect(craftIconNames).toContain("eye-off");
});
it("PasswordField cambia al editar y vuelve a ocultarse si se deshabilita",async()=>{
  const change=vi.fn();
  const {rerender}=render(<CraftPasswordField label="Clave" value="ejemplo" onChange={change}/>);
  const input=screen.getByLabelText("Clave") as HTMLInputElement;
  fireEvent.change(input,{target:{value:"otro"}});
  expect(change).toHaveBeenCalledWith("otro");
  await userEvent.click(screen.getByRole("button",{name:"Mostrar contraseña"}));
  rerender(<CraftPasswordField label="Clave" value="ejemplo" onChange={change} readOnly/>);
  expect(input.type).toBe("password");
  expect(input.readOnly).toBe(true);
  expect(screen.getByRole("button",{name:"Mostrar contraseña"}).hasAttribute("disabled")).toBe(true);
  rerender(<CraftPasswordField label="Clave" value="ejemplo" onChange={change}/>);
  expect(input.type).toBe("password");
});
it("SearchField confirma Enter y limpia mediante botón o Escape",async()=>{
  const search=vi.fn(),clear=vi.fn();
  function Example(){
    const [value,setValue]=useState("");
    return <CraftSearchField label="Buscar" value={value} onChange={setValue} onSearch={search} onClear={clear}/>;
  }
  render(<Example/>);
  const input=screen.getByRole("searchbox",{name:"Buscar"}) as HTMLInputElement;
  expect(screen.queryByRole("button",{name:"Limpiar búsqueda"})).toBeNull();
  await userEvent.type(input,"cuaderno{Enter}");
  expect(search).toHaveBeenCalledWith("cuaderno");
  await userEvent.click(screen.getByRole("button",{name:"Limpiar búsqueda"}));
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  await userEvent.type(input,"agenda{Escape}");
  expect(input.value).toBe("");
  expect(clear).toHaveBeenCalledTimes(2);
});
it("SearchField de solo lectura y deshabilitado impide limpiar y editar",async()=>{
  const change=vi.fn(),clear=vi.fn(),search=vi.fn();
  const {rerender}=render(<CraftSearchField label="Buscar" value="fijo" onChange={change} onClear={clear} onSearch={search} readOnly/>);
  const input=screen.getByRole("searchbox",{name:"Buscar"}) as HTMLInputElement;
  expect(input.readOnly).toBe(true);
  await userEvent.click(input);
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button",{name:"Limpiar búsqueda"}));
  expect(clear).not.toHaveBeenCalled();
  expect(change).not.toHaveBeenCalled();
  rerender(<CraftSearchField label="Buscar" value="fijo" onChange={change} disabled/>);
  expect(input.disabled).toBe(true);
  expect(screen.getByRole("button",{name:"Limpiar búsqueda"}).hasAttribute("disabled")).toBe(true);
});
