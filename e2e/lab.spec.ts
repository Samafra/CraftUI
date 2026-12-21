import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

test.beforeEach(async ({page}) => { await page.goto("/"); });

test("botones, validación y diálogo", async ({page}) => {
  await page.getByRole("button", {name:"Acción principal"}).click();
  await expect(page.getByText("Acción principal ejecutada.")).toBeVisible();
  await expect(page.getByRole("button", {name:"Deshabilitado"})).toBeDisabled();
  await page.getByRole("button", {name:"Revisar datos"}).click();
  await expect(page.getByText("Introduce un nombre.")).toBeVisible();
  await page.getByRole("textbox", {name:"Nombre completo"}).fill("María");
  await page.getByRole("button", {name:"Revisar datos"}).click();
  const dialog = page.getByRole("dialog", {name:"Confirmar registro"});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("María")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", {name:"Revisar datos"}).click();
  await dialog.getByRole("button", {name:"Confirmar"}).click();
  await expect(page.getByText("Confirmación registrada. No se han enviado datos a un servicio.")).toBeVisible();
});

test("selección accesible, calendario y tabla", async ({page}) => {
  const selector = page.getByRole("button", {name:/Tipo de cliente/});
  await selector.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", {name:"Empresa"}).click();
  await expect(selector).toContainText("Empresa");
  await page.getByRole("button", {name:"Abrir calendario"}).click();
  await expect(page.getByRole("grid", {name:/diciembre/i})).toBeVisible();
  await page.getByRole("button", {name:"Mes siguiente"}).click();
  await expect(page.getByRole("grid", {name:/enero/i})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("grid", {name:/enero/i})).toHaveCount(0);

  const table = page.getByRole("grid", {name:"Clientes"}).or(page.getByRole("table", {name:"Clientes"}));
  await expect(table).toBeVisible();
  await page.getByRole("button", {name:"Siguiente"}).click();
  await expect(table.getByText("David Ruiz")).toBeVisible();
  await page.getByRole("columnheader", {name:/Cliente/}).click();
  await expect(table.getByText("Ana García")).toBeVisible();
  await expect(table.getByText("Bruno Costa")).toBeVisible();
  await table.getByText("Bruno Costa").click();
  await expect(page.getByText("Seleccionado: Bruno Costa")).toBeVisible();
});

test("sin infracciones axe WCAG A/AA detectables en la pantalla inicial", async ({page}) => {
  await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: {run: (options: unknown) => Promise<{violations: {id:string;nodes:{target:unknown}[]}[]}>} }).axe;
    const report = await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return report.violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>n.target)}));
  });
  expect(violations).toEqual([]);
});

test("la pantalla se adapta a un ancho móvil sin desbordamiento de página", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await expect(page.getByRole("heading",{name:"Biblioteca empresarial"})).toBeVisible();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});
