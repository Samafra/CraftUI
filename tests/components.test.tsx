import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { CraftButton, CraftTextField, CraftDataTable } from "../src/components";

afterEach(cleanup);

describe("API pública de CraftUI", () => {
  it("distingue las variantes de botón", () => {
    render(<CraftButton variant="danger">Eliminar</CraftButton>);
    expect(screen.getByRole("button", {name: "Eliminar"}).className).toContain("cu-bg-danger");
  });
  it("bloquea un botón que está procesando", () => {
    const onPress = vi.fn();
    render(<CraftButton loading type="submit" onPress={onPress}>Guardar</CraftButton>);
    const button = screen.getByRole("button", {name: "Procesando…"});
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("data-pending")).toBe(true);
    expect((button as HTMLButtonElement).type).toBe("button");
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });
  it("etiqueta el campo y emite el valor modificado", () => {
    const change = vi.fn();
    render(<CraftTextField label="Nombre" value="" onChange={change} />);
    fireEvent.change(screen.getByRole("textbox", {name:"Nombre"}), {target:{value:"Ana"}});
    expect(change).toHaveBeenCalledWith("Ana");
  });
  it("expone un error de campo", () => {
    render(<CraftTextField label="Nombre" value="" onChange={() => {}} error="Nombre obligatorio" />);
    expect(screen.getByRole("textbox", {name:"Nombre"}).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Nombre obligatorio")).toBeTruthy();
  });
  it("pagina la colección sin mutar el array original", () => {
    const rows = Object.freeze([{id:"a", name:"Ana"}, {id:"b", name:"Bruno"}]);
    render(<CraftDataTable label="Clientes" rows={rows} columns={[{id:"name",label:"Nombre",render:r=>r.name}]} pageSize={1}/>);
    expect(screen.getByText("Ana")).toBeTruthy();
    expect(screen.queryByText("Bruno")).toBeNull();
    expect(screen.getByText("1–1 de 2 registros")).toBeTruthy();
    expect(screen.getByRole("button", {name:"Anterior"}).hasAttribute("disabled")).toBe(true);
    expect(rows.map(r => r.id)).toEqual(["a","b"]);
  });
  it("muestra una lista vacía con paginación segura", () => {
    render(<CraftDataTable label="Clientes" rows={[]} columns={[{id:"name",label:"Nombre",render:()=>""}]} pageSize={0}/>);
    expect(screen.getByText("No hay registros.")).toBeTruthy();
    expect(screen.getByText("0–0 de 0 registros")).toBeTruthy();
    expect(screen.getByRole("button", {name:"Siguiente"}).hasAttribute("disabled")).toBe(true);
  });
});
