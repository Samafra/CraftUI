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
  await page.getByRole("button", {name:"Abrir calendario Fecha de alta",exact:true}).click();
  await expect(page.getByRole("grid", {name:/diciembre/i})).toBeVisible();
  await page.getByRole("button", {name:"Mes siguiente"}).click();
  await expect(page.getByRole("grid", {name:/enero/i})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("grid", {name:/enero/i})).toHaveCount(0);

  const table = page.getByRole("grid", {name:"Clientes"}).or(page.getByRole("table", {name:"Clientes"}));
  await expect(table).toBeVisible();
  await page.getByRole("navigation",{name:"Paginación de Clientes"}).getByRole("button",{name:"Siguiente",exact:true}).click();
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

test("tema oscuro persistente, contraste, formulario y overlays", async ({page}) => {
  const chooser=page.getByLabel("Tema",{exact:true});
  await chooser.selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-craft-theme","dark");
  await expect(page.getByRole("button",{name:"Acción principal"})).toHaveCSS("background-color","rgb(128, 208, 195)");
  await expect(page.getByRole("button",{name:"Acción principal"})).toHaveCSS("color","rgb(16, 45, 43)");
  await expect(page.getByRole("button",{name:"Deshabilitado"})).toHaveCSS("color","rgb(180, 198, 193)");
  await expect(page.getByRole("textbox",{name:"Nombre completo"})).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.reload();
  await expect(chooser).toHaveValue("dark");

  await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: {run: (options: unknown) => Promise<{violations: {id:string;nodes:{target:unknown}[]}[]}>} }).axe;
    const report = await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
  });
  expect(violations).toEqual([]);

  await page.getByRole("button",{name:/Tipo de cliente/}).click();
  await expect(page.locator(".craft-popover")).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.getByRole("option",{name:"Empresa"}).click();
  await page.getByRole("button",{name:"Abrir calendario Fecha de alta",exact:true}).click();
  await expect(page.locator(".craft-calendar-popover")).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Revisar datos"}).click();
  await expect(page.getByText("Introduce un nombre.")).toBeVisible();
  await page.getByRole("textbox",{name:"Nombre completo"}).fill("María");
  await page.getByRole("button",{name:"Revisar datos"}).click();
  await expect(page.locator(".craft-modal")).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.keyboard.press("Escape");
  await page.getByText("Ana García",{exact:true}).click();
  await expect(page.getByText("Seleccionado: Ana García")).toBeVisible();
  await expect(page.locator(".craft-row[data-selected]")).toHaveCSS("background-color","rgb(52, 87, 78)");
  await chooser.selectOption("light");
  await expect(page.getByRole("textbox",{name:"Nombre completo"})).toHaveCSS("background-color","rgb(255, 255, 255)");
  await expect(page.getByRole("textbox",{name:"Nombre completo"})).toHaveValue("María");
});

test("tema Sistema sigue el navegador sin sobrescribir preferencias explícitas",async ({page})=>{
  const chooser=page.getByLabel("Tema",{exact:true});
  await chooser.selectOption("system");
  await page.emulateMedia({colorScheme:"dark"});
  await expect(page.locator(".demo-card").first()).toHaveCSS("background-color","rgb(32, 49, 46)");
  await chooser.selectOption("light");
  await expect(page.locator(".demo-card").first()).toHaveCSS("background-color","rgb(255, 255, 255)");
  await chooser.selectOption("system");
  await page.emulateMedia({colorScheme:"light"});
  await expect(page.locator(".demo-card").first()).toHaveCSS("background-color","rgb(255, 255, 255)");
});

test("layout responsive: columnas, spans y Stack sin desbordamiento en los tres anchos",async ({page})=>{
  const grid=page.locator("#layout-grid"), item=page.locator("#layout-wide-item"), stack=page.locator("#layout-responsive-stack");
  for (const [width,tracks,direction,span] of [[1440,12,"row","auto / span 8"],[900,2,"row","1 / -1"],[390,1,"column","1 / -1"]] as const) {
    await page.setViewportSize({width,height:900});
    await expect.poll(async()=>await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(tracks);
    await expect(item).toHaveCSS("grid-column",span);
    await expect(stack).toHaveCSS("flex-direction",direction);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.getByRole("button",{name:"Ver detalle"}).click();
  await expect(page.getByText("Se muestran las operaciones disponibles en el ejemplo.")).toBeVisible();
  await page.getByRole("button",{name:"Ocultar"}).click();
  await expect(page.getByText("Se muestran las operaciones disponibles en el ejemplo.")).toHaveCount(0);
});

test("Panel y separadores conservan tokens en ambos temas",async ({page})=>{
  const panel=page.getByRole("region",{name:"Distribución adaptable"});
  const chooser=page.getByLabel("Tema",{exact:true});
  await chooser.selectOption("light");
  await expect(panel.locator(".craft-panel[data-variant=soft]").first()).toHaveCSS("background-color","rgb(233, 242, 237)");
  await expect(panel.locator(".craft-divider").first()).toHaveCSS("background-color","rgb(121, 142, 135)");
  await chooser.selectOption("dark");
  await expect(panel.locator(".craft-panel[data-variant=soft]").first()).toHaveCSS("background-color","rgb(45, 69, 64)");
  await expect(panel.locator(".craft-divider").first()).toHaveCSS("background-color","rgb(120, 146, 139)");
});

test("menú de acciones: teclado, opción deshabilitada, Escape y restauración del foco",async({page})=>{
  const trigger=page.getByRole("button",{name:"Acciones de cliente"});
  await expect(trigger).toHaveAttribute("aria-haspopup",/^(menu|true)$/);
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  const menu=page.getByRole("menu",{name:"Acciones de cliente"});
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem",{name:"Consultar"})).toBeFocused();
  await expect(menu.getByRole("menuitem",{name:"Duplicar no disponible"})).toBeDisabled();
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitem",{name:"Exportar"})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await menu.getByRole("menuitem",{name:"Exportar"}).click();
  await expect(page.getByText("Acción del menú: exportar")).toBeVisible();
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("SplitButton, grupo e iconos: acciones independientes y menú oscuro",async({page})=>{
  await page.getByRole("button",{name:"Crear registro de ejemplo"}).click();
  await expect(page.getByText("Crear registro.",{exact:true})).toBeVisible();
  await page.getByRole("group",{name:"Vista de clientes"}).getByRole("button",{name:"Vista detalle"}).click();
  await expect(page.getByText("Vista detalle.",{exact:true})).toBeVisible();
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.getByRole("button",{name:"Guardar registro",exact:true}).click();
  await expect(page.getByText("Registro guardado (demostración).")).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.getByRole("button",{name:"Más opciones de guardado"}).click();
  await expect(page.locator(".craft-action-popover")).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.getByRole("menuitem",{name:"Guardar borrador"}).click();
  await expect(page.getByText("Opción de guardado: borrador")).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"Acciones de cliente"}).click();
  await expect(page.getByRole("menuitem",{name:"Eliminar registro de ejemplo"})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
  const violations=await page.evaluate(async()=>{
    const axe=(window as unknown as {axe:{run:(options:unknown)=>Promise<{violations:{id:string}[]}>}}).axe;
    return (await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>v.id);
  });
  expect(violations).toEqual([]);
});

test("formulario básico: validación nativa, valores localizados y envío de datos",async({page})=>{
  const email=page.getByRole("textbox",{name:"Correo de contacto"});
  const qty=page.getByRole("textbox",{name:"Unidades",exact:true}).or(page.getByRole("spinbutton",{name:"Unidades",exact:true}));
  const save=page.getByRole("button",{name:"Guardar preferencias"});
  await save.click();
  await expect(email).toBeFocused();
  await expect(page.getByText("Preferencias guardadas (demostración):",{exact:false})).toHaveCount(0);
  await email.fill("ana@example.com");
  await page.getByRole("textbox",{name:"Observaciones"}).fill("Primera línea\nSegunda línea");
  await expect(page.getByRole("textbox",{name:"Código de cliente"})).toHaveJSProperty("readOnly",true);
  await qty.fill("12");
  await qty.press("Tab");
  await expect(qty).toHaveValue("10");
  await expect(page.getByRole("button",{name:"Aumentar Unidades"})).toBeDisabled();
  await page.getByRole("button",{name:"Reducir Unidades"}).click();
  await expect(qty).toHaveValue("9,5");
  await qty.fill("3,5");
  await qty.press("Tab");
  await expect(qty).toHaveValue("3,5");
  const consent=page.getByRole("checkbox",{name:"Acepto las preferencias de contacto"});
  await save.click();
  await expect(consent).toBeFocused();
  await expect(consent).toHaveAttribute("aria-invalid","true");
  await consent.press("Space");
  await expect(consent).toBeChecked();
  await save.click();
  await expect(page.getByText("Preferencias guardadas (demostración): ana@example.com · Unidades: 3.5 · email · Consentimiento: sí · Avisos: sí")).toBeVisible();
});

test("selección por teclado: radio, checkbox y switch, tema oscuro y móvil",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  const radio=page.getByRole("radio",{name:"Correo electrónico",exact:true});
  const phone=page.getByRole("radio",{name:"Teléfono",exact:true});
  await radio.focus();
  await page.keyboard.press("ArrowDown");
  await expect(phone).toBeChecked();
  await expect(page.getByRole("radio",{name:"Correo postal"})).toBeDisabled();
  await page.keyboard.press("ArrowDown");
  await expect(radio).toBeChecked();
  const consent=page.getByRole("checkbox",{name:"Acepto las preferencias de contacto"});
  await consent.focus();
  await page.keyboard.press("Space");
  await expect(consent).toBeChecked();
  const alerts=page.getByRole("switch",{name:"Recibir avisos"});
  await expect(alerts).toBeChecked();
  await alerts.focus();
  await page.keyboard.press("Space");
  await expect(alerts).not.toBeChecked();
  const partial=page.getByRole("checkbox",{name:"Preferencias heredadas"});
  await expect(partial).toBeDisabled();
  await expect(partial).toHaveJSProperty("indeterminate",true);
  await expect(page.getByRole("textbox",{name:"Observaciones"})).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("campos especializados: importe localizado y contraseña con visibilidad reversible",async({page})=>{
  const amount=page.getByRole("textbox",{name:"Importe en euros"});
  await expect(amount).toHaveValue(new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",useGrouping:true}).format(1234.56));
  await amount.fill("25,40");
  await amount.press("Tab");
  await expect(amount).toHaveValue(new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",useGrouping:true}).format(25.4));
  await expect(page.getByRole("textbox",{name:"Importe en yenes"})).toHaveJSProperty("readOnly",true);
  const password=page.getByLabel("Contraseña de ejemplo",{exact:true});
  await expect(password).toHaveAttribute("type","password");
  await password.fill("valor-ficticio");
  await page.getByRole("button",{name:"Mostrar contraseña"}).click();
  await expect(password).toHaveAttribute("type","text");
  await expect(password).toHaveValue("valor-ficticio");
  await page.getByRole("button",{name:"Ocultar contraseña"}).press("Space");
  await expect(password).toHaveAttribute("type","password");
  await expect(password).toHaveValue("valor-ficticio");
});

test("búsqueda de productos con Enter, Escape, botón de limpieza y tema oscuro",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  const search=page.getByRole("searchbox",{name:"Buscar productos"});
  const results=page.locator(".search-example-results");
  await expect(results.getByRole("status")).toHaveText("4 coincidencias.");
  await search.fill("cuaderno");
  await expect(results.getByRole("status")).toHaveText("1 coincidencia.");
  await search.press("Enter");
  await expect(results.getByRole("status")).toHaveText("Búsqueda confirmada. 1 coincidencia.");
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await expect(results.getByRole("status")).toHaveText("4 coincidencias.");
  await search.fill("zzz");
  await expect(results.getByRole("status")).toHaveText("0 coincidencias.");
  await page.getByRole("button",{name:"Limpiar búsqueda"}).click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("select avanzado, combobox filtrable y multiselect envían identificadores",async({page})=>{
  const priority=page.getByRole("button",{name:/Prioridad/});
  await page.getByRole("button",{name:"Guardar selección"}).click();
  await expect(priority).toBeFocused();
  await expect(page.getByText("Selección guardada (demostración):",{exact:false})).toHaveCount(0);
  await priority.click();
  const list=page.getByRole("listbox");
  await expect(list.getByRole("option",{name:"En pausa"})).toBeDisabled();
  await list.getByRole("option",{name:"Urgente"}).click();
  await expect(priority).toContainText("Urgente");
  await page.getByRole("button",{name:"Limpiar selección",exact:true}).click();
  await expect(priority).toContainText("Seleccionar");
  await expect(priority).toBeFocused();
  await priority.press("Enter");
  await list.getByRole("option",{name:"Normal",exact:true}).click();

  const city=page.getByRole("combobox",{name:"Ciudad de entrega"});
  await city.fill("malaga");
  await expect(list.getByRole("option",{name:"Málaga"})).toBeVisible();
  await expect(list.getByRole("option",{name:"Barcelona"})).toHaveCount(0);
  await city.press("ArrowDown");
  await city.press("Enter");
  await expect(city).toHaveValue("Málaga");
  await city.fill("zzzzz");
  await expect(page.getByText("No hay coincidencias",{exact:true})).toBeVisible();
  await city.press("Escape");
  await expect(city).toHaveValue("Málaga");

  const teams=page.getByRole("button",{name:/Equipos responsables/});
  await teams.click();
  await expect(list).toHaveAttribute("aria-multiselectable","true");
  await expect(list.getByRole("option",{name:"Ventas"})).toHaveAttribute("aria-selected","true");
  await list.getByRole("option",{name:"Soporte"}).click();
  await expect(list).toBeVisible();
  await expect(list.getByRole("option",{name:"Soporte"})).toHaveAttribute("aria-selected","true");
  await expect(list.getByRole("option",{name:"Auditoría"})).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(teams).toContainText("Soporte");
  await page.getByRole("button",{name:"Guardar selección"}).click();
  await expect(page.getByText("Selección guardada (demostración): normal · mal · sales, support")).toBeVisible();
  await page.getByRole("button",{name:"Limpiar selección múltiple"}).click();
  await expect(teams).toContainText("Seleccionar opciones");
  await page.getByRole("button",{name:"Guardar selección"}).click();
  await expect(teams).toBeFocused();
});
test("selectores avanzados mantienen teclado, tema oscuro y ancho móvil",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const teams=page.getByRole("button",{name:/Equipos responsables/});
  await teams.focus();
  await page.keyboard.press("ArrowDown");
  const list=page.getByRole("listbox");
  await expect(list).toBeVisible();
  await expect(page.locator(".craft-selector-popover")).toHaveCSS("background-color","rgb(32, 49, 46)");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(list.getByRole("option",{name:"Soporte"})).toHaveAttribute("aria-selected","true");
  await page.keyboard.press("Escape");
  await expect(teams).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("fechas y horas: obligatoriedad, límites, calendario de intervalo y FormData ISO",async({page})=>{
  const date=page.getByRole("button",{name:"Calendario de entrega Fecha de entrega",exact:true});
  const save=page.getByRole("button",{name:"Guardar reserva"});
  await save.click();
  await expect(page.getByText("Reserva de ejemplo:",{exact:false})).toHaveCount(0);
  await date.click();
  const calendar=page.getByRole("grid",{name:/diciembre/i});
  await expect(calendar).toBeVisible();
  const holiday=calendar.getByRole("button",{name:/25 de diciembre/i});
  await expect(holiday).toHaveAttribute("aria-disabled","true");
  await calendar.getByRole("button",{name:/22 de diciembre/i}).click();
  await expect(calendar).toHaveCount(0);
  const range=page.getByRole("button",{name:"Abrir calendario de intervalo Periodo de reserva",exact:true});
  await range.click();
  const rangeGrid=page.getByRole("grid",{name:/diciembre/i});
  await rangeGrid.getByRole("button",{name:/23 de diciembre/i}).click();
  await page.getByRole("button",{name:"Mes siguiente"}).click();
  await page.getByRole("grid",{name:/enero/i}).getByRole("button",{name:/\b2 de enero/i}).click();
  await expect(page.locator(".craft-calendar-popover")).toHaveCount(0);
  const hour=page.getByRole("spinbutton",{name:"hora, Hora de entrega",exact:true});
  await hour.focus();
  await hour.press("End");
  await save.click();
  await expect(page.getByText("Reserva de ejemplo:",{exact:false})).toHaveCount(0);
  await expect(hour).toHaveAttribute("aria-invalid","true");
  // Use keyboard digits to enter a valid hour after exercising an out-of-range value.
  await hour.press("1");
  await hour.press("0");
  await save.click();
  await expect(page.getByText("Reserva de ejemplo: 2026-12-22 · 2026-12-23 → 2027-01-02 · 10:30:00")).toBeVisible();
});

test("calendario oscuro a ancho móvil, Escape y foco restaurado",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const range=page.getByRole("button",{name:"Abrir calendario de intervalo Periodo de reserva",exact:true});
  await range.click();
  const popup=page.locator(".craft-calendar-popover");
  await expect(popup).toBeVisible();
  await expect(popup).toHaveCSS("background-color","rgb(32, 49, 46)");
  const rect=await popup.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x+rect!.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(range).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("formulario complejo: sliders, validación cruzada, archivos reales y reset",async({page})=>{
  const form=page.getByRole("form",{name:"Solicitud con adjuntos"});
  const submit=form.getByRole("button",{name:"Preparar solicitud"});
  const title=form.getByRole("textbox",{name:"Asunto"});
  const priority=form.getByRole("slider",{name:/^Prioridad de solicitud/});
  const maximum=form.getByRole("slider",{name:/Máximo/});
  const input=form.getByLabel("Adjuntos de solicitud");
  await submit.click();
  await expect(title).toHaveAttribute("aria-invalid","true");
  await expect(form.getByRole("status").filter({hasText:"Solicitud preparada"})).toHaveCount(0);
  await title.fill("Solicitud de prueba");
  await form.getByRole("checkbox",{name:"Confirmo los datos de solicitud"}).press("Space");
  await submit.click();
  await expect(input).toHaveAttribute("aria-invalid","true");
  await expect(form.getByRole("status").filter({hasText:"Solicitud preparada"})).toHaveCount(0);
  await input.setInputFiles([{name:"a.txt",mimeType:"text/plain",buffer:Buffer.from("uno")},{name:"b.pdf",mimeType:"application/pdf",buffer:Buffer.from("dos")}]);
  const files=await input.evaluate(element=>{
    const data=new FormData((element as HTMLInputElement).form!);
    return data.getAll("attachments").map(value=>typeof value==="string"?value:{name:value.name,size:value.size,type:value.type});
  });
  expect(files).toEqual([{name:"a.txt",size:3,type:"text/plain"},{name:"b.pdf",size:3,type:"application/pdf"}]);
  await priority.focus();
  await page.keyboard.press("End");
  await expect(priority).toHaveValue("100");
  await submit.click();
  const summary=form.getByRole("alert");
  await expect(summary).toContainText("La prioridad no puede superar");
  await expect(summary).toBeFocused();
  await maximum.focus();
  await page.keyboard.press("End");
  await expect(maximum).toHaveValue("100");
  await submit.click();
  await expect(form.getByRole("status").filter({hasText:"Solicitud preparada"})).toContainText("Prioridad 100 · Intervalo 20–100 · Archivos: a.txt, b.pdf");
  await form.getByRole("button",{name:"Restablecer solicitud"}).click();
  await expect(title).toHaveValue("");
  await expect(priority).toHaveValue("40");
  await expect(maximum).toHaveValue("80");
  await expect(input).toHaveValue("");
  await expect(form.getByRole("list",{name:"Archivos seleccionados"})).toHaveCount(0);
});

test("adjuntos inválidos, limpieza y slider con puntero en oscuro y móvil",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const form=page.getByRole("form",{name:"Solicitud con adjuntos"});
  const input=form.getByLabel("Adjuntos de solicitud");
  await input.setInputFiles({name:"no.exe",mimeType:"application/octet-stream",buffer:Buffer.from("no")});
  await expect(form.getByRole("alert")).toContainText("Tipo de archivo no permitido");
  await expect(input).toHaveValue("");
  expect(await input.evaluate(element=>(element as HTMLInputElement).validity.valid)).toBe(false);
  await form.getByRole("button",{name:"Quitar archivos"}).click();
  await expect(input).toBeFocused();
  await expect(form.getByRole("alert")).toHaveCount(0);
  await input.setInputFiles({name:"ok.txt",mimeType:"text/plain",buffer:Buffer.from("ok")});
  await expect(form.getByRole("list",{name:"Archivos seleccionados"})).toContainText("ok.txt");
  const track=form.locator(".craft-slider-track").first();
  await track.scrollIntoViewIfNeeded();
  const box=await track.boundingBox();
  await track.click({position:{x:box!.width*0.7,y:box!.height/2}});
  await expect(form.getByRole("slider",{name:/^Prioridad de solicitud/})).toHaveValue("70");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("enlaces y ruta de navegación reales, pestañas automáticas y persistencia de panel",async({page})=>{
  const section=page.locator("#navegacion");
  const link=section.getByRole("link",{name:"Ir a los clientes"});
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#datos$/);
  const external=section.getByRole("link",{name:/Repositorio CraftUI/});
  await expect(external).toHaveAttribute("target","_blank");
  await expect(external).toHaveAttribute("rel",/noopener/);
  const disabled=section.getByRole("link",{name:"Enlace deshabilitado"});
  await expect(disabled).toHaveAttribute("aria-disabled","true");
  expect(await disabled.evaluate(el=>el.tagName)).not.toBe("A");
  const route=section.getByRole("navigation",{name:"Ruta del expediente"});
  await expect(route.locator('[aria-current="page"]')).toHaveText("Expediente de cliente");
  await route.getByRole("link",{name:"Inicio"}).click();
  await expect(page).toHaveURL(/#inicio$/);
  const tabs=section.getByRole("tablist",{name:"Expediente"});
  const summary=tabs.getByRole("tab",{name:"Resumen"}),notes=tabs.getByRole("tab",{name:"Notas"});
  await expect(summary).toHaveAttribute("aria-selected","true");
  await expect(tabs.getByRole("tab",{name:"Archivado"})).toHaveAttribute("aria-disabled","true");
  await summary.focus();
  await page.keyboard.press("ArrowRight");
  await expect(notes).toBeFocused();
  await expect(notes).toHaveAttribute("aria-selected","true");
  const note=section.getByRole("textbox",{name:"Nota de navegación"});
  await note.fill("Conservar esta nota");
  await summary.click();
  await expect(note).toHaveCount(0);
  await notes.click();
  await expect(note).toHaveValue("Conservar esta nota");
});

test("pestañas verticales manuales y navegación en tema oscuro y móvil",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const section=page.locator("#navegacion");
  const tabs=section.getByRole("tablist",{name:"Configuración de ejemplo"});
  await expect(tabs).toHaveAttribute("aria-orientation","vertical");
  const general=tabs.getByRole("tab",{name:"General"}),permissions=tabs.getByRole("tab",{name:"Permisos"});
  await general.focus();
  await page.keyboard.press("ArrowDown");
  await expect(permissions).toBeFocused();
  await expect(general).toHaveAttribute("aria-selected","true");
  await expect(section.getByRole("tabpanel",{name:"Permisos"})).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(permissions).toHaveAttribute("aria-selected","true");
  const panel=section.getByRole("tabpanel",{name:"Permisos"});
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS("background-color","rgb(32, 49, 46)");
  const horizontal=section.getByRole("tablist",{name:"Expediente"});
  await horizontal.getByRole("tab",{name:"Resumen"}).focus();
  await page.keyboard.press("End");
  await expect(horizontal.getByRole("tab",{name:"Historial de movimientos"})).toHaveAttribute("aria-selected","true");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("menús sincronizan ruta e historial; grupos y barra lateral operables con teclado",async({page})=>{
  const section=page.locator("#menus");
  const bar=section.getByRole("navigation",{name:"Área de trabajo"});
  const sidebar=section.getByRole("complementary",{name:"Navegación lateral"});
  const nav=sidebar.getByRole("navigation",{name:"Navegación lateral"});
  const group=nav.getByRole("button",{name:"Gestión"});
  await expect(group).toHaveAttribute("aria-expanded","false");
  await bar.getByRole("link",{name:"Clientes"}).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#nav-clientes$/);
  await expect(group).toHaveAttribute("aria-expanded","true");
  await expect(nav.getByRole("link",{name:"Clientes"})).toHaveAttribute("aria-current","page");
  await nav.getByRole("link",{name:"Informes"}).click();
  await expect(page).toHaveURL(/#nav-informes$/);
  await expect(bar.getByRole("link",{name:"Informes"})).toHaveAttribute("aria-current","page");
  await page.goBack();
  await expect(bar.getByRole("link",{name:"Clientes"})).toHaveAttribute("aria-current","page");
  await group.focus();
  await page.keyboard.press("Space");
  await expect(nav.getByRole("link",{name:"Clientes"})).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(nav.getByRole("link",{name:"Clientes"})).toBeVisible();
  const disabled=nav.getByRole("link",{name:"Administración"});
  await expect(disabled).toHaveAttribute("aria-disabled","true");
  const toggle=sidebar.getByRole("button",{name:"Contraer menú"});
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(sidebar.getByRole("navigation")).toHaveCount(0);
  await expect(sidebar.getByRole("button",{name:"Expandir menú"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(nav.getByRole("link",{name:"Clientes"})).toHaveAttribute("aria-current","page");
});

test("menús adaptados a 390 px en tema oscuro",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const section=page.locator("#menus");
  const bar=section.getByRole("navigation",{name:"Área de trabajo"});
  await bar.getByRole("link",{name:"Informes"}).click();
  await expect(section.getByRole("status")).toContainText("Página activa: Informes");
  const menu=section.getByRole("navigation",{name:"Menú secundario"});
  await expect(menu.getByRole("link",{name:"Informes"})).toHaveAttribute("aria-current","page");
  await expect(section.getByRole("complementary")).toHaveCSS("background-color","rgb(32, 49, 46)");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("paginación numérica, salto por teclado y tamaño de página controlado",async({page})=>{
  const section=page.locator("#paginacion-pasos");
  const nav=section.getByRole("navigation",{name:"Paginación de expedientes"});
  const last=nav.getByRole("button",{name:"Página 25",exact:true});
  await last.focus();
  await page.keyboard.press("Enter");
  await expect(last).toHaveAttribute("aria-current","page");
  await expect(section.getByText("Expediente 123",{exact:true})).toBeVisible();
  await expect(nav.getByText("121–123 de 123 registros")).toBeVisible();
  await expect(nav.getByRole("button",{name:"Siguiente listado"})).toBeDisabled();
  await nav.getByRole("combobox",{name:"Registros por página"}).selectOption("10");
  await expect(nav.getByRole("button",{name:"Página 1",exact:true})).toHaveAttribute("aria-current","page");
  await expect(nav.getByText("1–10 de 123 registros")).toBeVisible();
  await nav.getByRole("button",{name:"Siguiente listado"}).click();
  await expect(nav.getByText("11–20 de 123 registros")).toBeVisible();
});
test("stepper con error, revisión, finalización y tema oscuro móvil",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const section=page.locator("#paginacion-pasos");
  const steps=section.getByRole("list",{name:"Pasos del alta"});
  const data=steps.getByRole("button",{name:/Datos/});
  const review=steps.getByRole("button",{name:/Revisión/});
  const confirm=steps.getByRole("button",{name:/Confirmación/});
  await expect(data).toHaveAttribute("aria-current","step");
  await expect(review).toBeDisabled();
  await section.getByRole("button",{name:"Simular error"}).click();
  await expect(data).toContainText("Actual · Error");
  await expect(section.getByRole("button",{name:"Paso siguiente"})).toBeDisabled();
  await section.getByRole("button",{name:"Corregir datos"}).click();
  await section.getByRole("button",{name:"Paso siguiente"}).click();
  await expect(review).toHaveAttribute("aria-current","step");
  await data.focus();
  await page.keyboard.press("Enter");
  await expect(data).toHaveAttribute("aria-current","step");
  await section.getByRole("button",{name:"Paso siguiente"}).click();
  await section.getByRole("button",{name:"Paso siguiente"}).click();
  await expect(confirm).toHaveAttribute("aria-current","step");
  await section.getByRole("button",{name:"Finalizar alta"}).click();
  await expect(section.getByRole("status")).toContainText("Solicitud finalizada.");
  await expect(confirm).toContainText("Completado");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("avisos, estado vacío y notificaciones: cierre con teclado, pausa y expiración",async({page})=>{
  const section=page.locator("#feedback");
  await section.getByRole("button",{name:"Cerrar aviso"}).click();
  await expect(section.getByText("Revisión pendiente",{exact:true})).toHaveCount(0);
  await section.getByRole("button",{name:"Mostrar aviso de revisión"}).click();
  await expect(section.getByText("Revisión pendiente",{exact:true})).toBeVisible();
  await section.getByRole("button",{name:"Crear expediente de ejemplo"}).click();
  await expect(section.getByText("Expediente creado",{exact:true})).toBeVisible();
  const trigger=section.getByRole("button",{name:"Mostrar notificación persistente"});
  await trigger.click();
  const region=section.getByRole("region",{name:"Notificaciones"});
  const dismiss=region.getByRole("button",{name:"Cerrar notificación: Cambios guardados"});
  await expect(region.getByRole("status")).toContainText("Cambios guardados");
  await page.keyboard.press("Tab");
  // The next button is the other notification trigger, then the close control.
  await page.keyboard.press("Tab");
  await expect(dismiss).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(region).toHaveCount(0);
  await expect(section.getByRole("button",{name:"Mostrar notificación temporal"})).toBeFocused();
  await page.clock.install();
  await section.getByRole("button",{name:"Mostrar notificación temporal"}).click();
  const item=region.getByRole("listitem");
  await item.hover();
  await page.clock.fastForward(6000);
  await expect(item).toBeVisible();
  await section.getByRole("heading",{name:"Feedback y estados visuales"}).hover();
  await page.clock.fastForward(6000);
  await expect(region).toHaveCount(0);
});

test("feedback en tema oscuro y móvil; progreso y movimiento reducido",async({page})=>{
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  await page.setViewportSize({width:390,height:844});
  const section=page.locator("#feedback");
  await expect(section.getByRole("progressbar",{name:"Sincronización sin duración conocida"}).locator(".craft-progress-fill")).toHaveCSS("animation-name","craft-feedback-progress");
  await page.emulateMedia({reducedMotion:"reduce"});
  const progress=section.getByRole("progressbar",{name:"Preparación del expediente"});
  await expect(progress).toHaveAttribute("aria-valuenow","35");
  await section.getByRole("button",{name:"Avanzar progreso"}).click();
  await expect(progress).toHaveAttribute("aria-valuenow","60");
  const indeterminate=section.getByRole("progressbar",{name:"Sincronización sin duración conocida"});
  expect(await indeterminate.getAttribute("aria-valuenow")).toBeNull();
  await expect(indeterminate.locator(".craft-progress-fill")).toHaveCSS("animation-name","none");
  expect(await indeterminate.locator(".craft-progress-fill").evaluate(fill=>fill.getBoundingClientRect().width/fill.parentElement!.getBoundingClientRect().width)).toBeLessThan(0.5);
  await expect(section.locator(".craft-spinner-ring")).toHaveCSS("animation-name","none");
  await expect(section.locator(".craft-skeleton-part").first()).toHaveCSS("animation-name","none");
  await section.getByRole("button",{name:"Mostrar notificación persistente"}).click();
  const region=section.getByRole("region",{name:"Notificaciones"});
  await expect(region).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await region.getByRole("button",{name:"Cerrar notificación: Cambios guardados"}).click();
  await expect(region).toHaveCount(0);
});
