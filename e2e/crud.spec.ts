import {test,expect} from "@playwright/test";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
test.use({baseURL:"http://127.0.0.1:4174"});

test("navegación independiente: teclado, detalle, edición, historial y rutas inválidas",async({page})=>{
  await page.goto("/");
  const heading=page.getByRole("heading",{level:1});
  await expect(heading).toHaveText("Inicio");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button",{name:"Saltar al contenido principal"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(heading).toBeFocused();
  const nav=page.getByRole("navigation",{name:"Navegación principal"});
  await nav.getByRole("link",{name:"Clientes",exact:true}).click();
  await expect(heading).toHaveText("Clientes");
  await expect(heading).toBeFocused();
  await expect(page).toHaveTitle("Clientes · CraftUI");
  await expect(nav.getByRole("link",{name:"Clientes",exact:true})).toHaveAttribute("aria-current","page");
  await page.getByRole("button",{name:"Acciones de c001",exact:true}).click();
  await page.getByRole("menuitem",{name:"Ver detalle"}).click();
  await expect(heading).toHaveText("Detalle del cliente");
  await expect(page.getByText("ana@example.test")).toBeVisible();
  await page.getByRole("link",{name:"Editar",exact:true}).click();
  await expect(heading).toHaveText("Editar cliente");
  await expect(page.getByRole("textbox",{name:"Nombre",exact:true})).toHaveValue("Ana García");
  await page.getByRole("textbox",{name:"Nombre",exact:true}).fill("Borrador");
  await page.goBack();
  await expect(heading).toHaveText("Detalle del cliente");
  await expect(heading).toBeFocused();
  await page.goForward();
  await expect(heading).toHaveText("Editar cliente");
  await expect(page.getByRole("textbox",{name:"Nombre",exact:true})).toHaveValue("Ana García");
  await nav.getByRole("link",{name:"Nuevo cliente"}).click();
  await expect(heading).toHaveText("Nuevo cliente");
  await expect(page.getByRole("textbox",{name:"Nombre",exact:true})).toHaveValue("");
  await page.goto("/#/clientes/no-existe");
  await expect(heading).toHaveText("Cliente no encontrado");
  await page.goto("/#/clientes/%ZZ");
  await expect(heading).toHaveText("Página no encontrada");
  await page.getByRole("link",{name:"Volver al listado"}).click();
  await expect(heading).toHaveText("Clientes");
});

test("tema e idioma persistentes, adaptación y auditoría de la nueva aplicación",async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto("/#/clientes/nuevo");
  await page.getByRole("combobox",{name:"Tema",exact:true}).selectOption("dark");
  await page.getByRole("combobox",{name:"Idioma",exact:true}).selectOption("en-US");
  await expect(page.getByRole("heading",{level:1})).toHaveText("New customer");
  await expect(page.locator("html")).toHaveAttribute("lang","en-US");
  await expect(page.locator("html")).toHaveAttribute("data-craft-theme","dark");
  await page.getByRole("textbox",{name:"Name",exact:true}).fill("Draft");
  await page.getByRole("combobox",{name:"Language",exact:true}).selectOption("ca-ES");
  await expect(page.getByRole("textbox",{name:"Nom",exact:true})).toHaveValue("Draft");
  await page.reload();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Nou client");
  await expect(page.locator("html")).toHaveAttribute("data-craft-theme","dark");
  await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
  for(const route of ["Nou client","Clients"]){
    await page.getByRole("navigation",{name:"Navegació principal"}).getByRole("link",{name:route,exact:true}).click();
    await expect(page.getByRole("heading",{level:1})).toHaveText(route);
    if(route==="Clients")await expect(page.getByText("Ana García")).toBeVisible();
    const report=await page.evaluate(async()=>{
      const axe=(window as unknown as {axe:{run:(options:unknown)=>Promise<{violations:unknown[]}>}}).axe;
      return (await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations;
    });
    expect(report).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test("lectura HTTP real: páginas, filtros, orden, error y reintento",async({page})=>{
  const first=page.waitForResponse(r=>r.url().includes("/api/customers?")&&r.status()===200);
  await page.goto("/#/clientes");
  expect((await first).request().method()).toBe("GET");
  const grid=page.getByRole("grid",{name:"Clientes"});
  await expect(grid.getByText("Ana García")).toBeVisible();
  await expect(page.getByText("1–5 de 12 registros")).toBeVisible();
  await page.getByRole("button",{name:"Siguiente",exact:true}).click();
  await expect(grid.getByText("Álvaro López")).toBeVisible();
  await expect(grid.getByText("Ana García")).toHaveCount(0);
  await page.getByRole("columnheader",{name:"Nombre"}).click();
  await expect(grid.getByText("Álvaro López")).toBeVisible();
  await expect(page.getByText("1–5 de 12 registros")).toBeVisible();
  await page.getByRole("button",{name:"Todos Estado"}).click();
  await page.getByRole("option",{name:"Inactivo",exact:true}).click();
  await expect(page.getByText("1–4 de 4 registros")).toBeVisible();
  const search=page.getByRole("searchbox",{name:"Buscar registros"});
  await search.fill("Sin resultados");
  await expect(page.getByText("No hay registros que coincidan con los filtros.")).toBeVisible();
  await search.fill("");
  await expect(page.getByText("1–4 de 4 registros")).toBeVisible();
  const failure=page.waitForResponse(r=>r.url().includes("/api/customers?")&&r.status()===500);
  await page.getByRole("button",{name:"Simular error HTTP"}).click();
  await failure;
  await expect(page.getByRole("alert")).toHaveText("No se han podido cargar los datos.");
  await page.getByRole("button",{name:"Reintentar"}).click();
  await expect(page.getByText("1–4 de 4 registros")).toBeVisible();
  // Simulate a change in total between reads (mutations are not available in H.2).
  // The next page is out of range; the application must request page one again.
  await page.getByRole("button",{name:"Limpiar filtro: Estado"}).click();
  await expect(page.getByText("1–5 de 12 registros")).toBeVisible();
  await page.route(/\/api\/customers\?/,async route=>{
    const params=new URL(route.request().url()).searchParams;
    if(params.get("page")==="2"){
      await route.fulfill({status:200,json:{rows:[],totalItems:3}});
    }else await route.continue();
  });
  const corrected=page.waitForRequest(r=>r.url().includes("/api/customers?")&&new URL(r.url()).searchParams.get("page")==="1");
  await page.getByRole("button",{name:"Siguiente",exact:true}).click();
  await corrected;
  await expect(page.getByText("1–5 de 12 registros")).toBeVisible();
});
test("no muestra una respuesta obsoleta al cambiar búsqueda o abandonar detalle",async({page})=>{
  await page.goto("/#/clientes");
  const search=page.getByRole("searchbox",{name:"Buscar registros"});
  await search.fill("ana");
  await search.fill("Bruno");
  await expect(page.getByRole("grid").getByText("Bruno Costa")).toBeVisible();
  await expect(page.getByText("Ana García")).toHaveCount(0);
  // Start a real detail request; navigate away before the server latency has elapsed.
  await page.getByRole("button",{name:"Acciones de c002"}).click();
  const request=page.waitForRequest(r=>r.url().endsWith("/api/customers/c002"));
  await page.getByRole("menuitem",{name:"Ver detalle"}).click();
  await request;
  await page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Nuevo cliente"}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Nuevo cliente");
  await expect(page.getByRole("textbox",{name:"Nombre",exact:true})).toHaveValue("");
});

test("alta y edición reales: validación, conflicto, error recuperable, bloqueo y refresco",async({page})=>{
  await page.goto("/#/clientes/nuevo");
  let writes=0;
  page.on("request",r=>{if(["POST","PUT"].includes(r.method())&&r.url().includes("/api/customers"))writes++;});
  const name=page.getByRole("textbox",{name:"Nombre",exact:true});
  const email=page.getByRole("textbox",{name:"Correo electrónico",exact:true});
  const save=page.getByRole("button",{name:"Guardar",exact:true});
  await save.click();
  expect(writes).toBe(0);
  await expect(page.getByText("Introduce una fecha válida.")).toBeVisible();
  await name.fill("Cliente H3");
  await email.fill("ana@example.test");
  await page.getByRole("button",{name:"Abrir calendario Fecha de alta",exact:true}).click();
  await page.getByRole("grid").getByRole("button",{name:/, 15 de /}).click();
  await expect(page.locator(".craft-calendar-popover")).toHaveCount(0);
  const conflict=page.waitForResponse(r=>r.request().method()==="POST"&&r.status()===409,{timeout:6000});
  await save.click();await conflict;
  await expect(page.getByText("Ya existe un cliente con ese correo.")).toBeVisible();
  await expect(name).toHaveValue("Cliente H3");
  await email.fill("h3@example.test");
  const simulate=page.getByRole("checkbox",{name:"Simular error HTTP al guardar"});
  await simulate.focus();await page.keyboard.press("Space");await expect(simulate).toBeChecked();
  const failed=page.waitForResponse(r=>r.request().method()==="POST"&&r.status()===500,{timeout:6000});
  await save.click();await failed;
  await expect(page.getByText("No se ha podido confirmar el guardado.")).toBeVisible();
  await expect(email).toHaveValue("h3@example.test");
  // Submit twice in the same event turn, even before React renders pending.
  const posted=page.waitForResponse(r=>r.request().method()==="POST"&&r.status()===201,{timeout:6000});
  await page.getByRole("form",{name:"Nuevo cliente"}).evaluate(form=>{
    (form as HTMLFormElement).requestSubmit();(form as HTMLFormElement).requestSubmit();
  });
  const result=await (await posted).json();
  await expect(page.getByText("Cliente creado correctamente.")).toBeVisible();
  await expect(page.getByText("1–5 de 13 registros")).toBeVisible();
  expect(writes).toBe(3);
  const search=page.getByRole("searchbox",{name:"Buscar registros"});
  await search.fill("Cliente H3");
  await expect(page.getByRole("grid").getByText("Cliente H3")).toBeVisible();
  await page.getByRole("button",{name:"Acciones de "+result.id}).click();
  await page.getByRole("menuitem",{name:"Editar"}).click();
  await expect(name).toHaveValue("Cliente H3");
  await name.fill("Cliente actualizado H3");
  let failRefresh=true;
  await page.route(/\/api\/customers\?/,async route=>{
    if(failRefresh){failRefresh=false;await route.fulfill({status:500,json:{code:"demo_failure"}});}
    else await route.continue();
  });
  const updated=page.waitForResponse(r=>r.request().method()==="PUT"&&r.status()===200,{timeout:6000});
  await save.click();await updated;
  await expect(page.getByText("Cliente modificado correctamente.")).toBeVisible();
  await expect(page.getByText("No se han podido cargar los datos.")).toBeVisible();
  await page.getByRole("button",{name:"Reintentar"}).click();
  await expect(page.getByText("1–5 de 13 registros")).toBeVisible();
  await search.fill("Cliente actualizado H3");
  await expect(page.getByRole("grid").getByText("Cliente actualizado H3")).toBeVisible();
  expect(writes).toBe(4);
  // Cancel a later draft; no PUT and the server record stays unchanged.
  await page.getByRole("button",{name:"Acciones de "+result.id}).click();
  await page.getByRole("menuitem",{name:"Editar"}).click();
  await expect(name).toHaveValue("Cliente actualizado H3");
  await name.fill("No guardar");
  await page.getByRole("button",{name:"Cancelar",exact:true}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Clientes");
  expect(writes).toBe(4);
  // A pending write survives navigation and must not redirect the new page.
  await page.getByRole("searchbox",{name:"Buscar registros"}).fill("Cliente actualizado H3");
  await page.getByRole("button",{name:"Acciones de "+result.id}).click();
  await page.getByRole("menuitem",{name:"Editar"}).click();
  await expect(name).toHaveValue("Cliente actualizado H3");
  await name.fill("Guardado al navegar H3");
  let release:()=>void=()=>{};
  const held=new Promise<void>(resolve=>{release=resolve;});
  await page.route("**/api/customers/"+result.id,async route=>{
    if(route.request().method()!=="PUT"){await route.continue();return;}
    const response=await route.fetch();
    await held;
    await route.fulfill({response});
  });
  const put=page.waitForRequest(r=>r.method()==="PUT");
  try{
    await save.click();await put;
    await expect(page.getByText("Hay un guardado en curso. No se cancelará al navegar.")).toBeVisible();
    await page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Inicio",exact:true}).click();
    await expect(page.getByRole("heading",{level:1})).toHaveText("Inicio");
  }finally{release();}
  await expect(page.getByText("Cliente modificado correctamente.")).toBeVisible();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Inicio");
  expect(writes).toBe(5);
  await page.goto("/#/clientes/"+result.id);
  await expect(page.getByRole("heading",{name:"Guardado al navegar H3"})).toBeVisible();
});

test("baja confirmada: cancelación, error, selección y corrección de página sin perder filtros",async({page,request})=>{
  // Six isolated fictional records make the last filtered page exactly one row,
  // regardless of the mutations performed by previous tests.
  const ids:string[]=[];
  for(let i=1;i<=6;i++){
    const response=await request.post("http://127.0.0.1:4174/api/customers",{data:{
      name:"Baja H4 "+i,email:"baja-h4-"+i+"@example.test",status:"inactive",registrationDate:"2026-12-01",creditLimit:null}});
    expect(response.status()).toBe(201);ids.push((await response.json()).id);
  }
  await page.goto("/#/clientes");
  let deletes=0;
  page.on("request",r=>{if(r.method()==="DELETE")deletes++;});
  const search=page.getByRole("searchbox",{name:"Buscar registros"});
  await search.fill("Baja H4");
  await page.getByRole("button",{name:"Todos Estado"}).click();
  await page.getByRole("option",{name:"Inactivo",exact:true}).click();
  await page.getByRole("columnheader",{name:"Nombre"}).click();
  await expect(page.getByText("1–5 de 6 registros")).toBeVisible();
  const row1=page.getByRole("row").filter({hasText:"Baja H4 1"});
  const check1=row1.getByRole("checkbox");
  await check1.focus();await page.keyboard.press("Space");await expect(check1).toBeChecked();
  await page.getByRole("button",{name:"Siguiente",exact:true}).click();
  await expect(page.getByText("6–6 de 6 registros")).toBeVisible();
  const row6=page.getByRole("row").filter({hasText:"Baja H4 6"});
  const check6=row6.getByRole("checkbox");
  await check6.focus();await page.keyboard.press("Space");await expect(check6).toBeChecked();
  await expect(page.getByText("2 seleccionados", {exact:true})).toBeVisible();
  async function open(){
    await page.getByRole("button",{name:"Acciones de "+ids[5],exact:true}).click();
    await page.getByRole("menuitem",{name:"Eliminar",exact:true}).click();
  }
  const dialog=page.getByRole("alertdialog",{name:"Eliminar cliente"});
  await open();await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button",{name:"Cancelar"})).toBeFocused();
  await expect(dialog.getByText("Baja H4 6")).toBeVisible();
  await dialog.getByRole("button",{name:"Cancelar"}).click();
  await expect(dialog).toHaveCount(0);expect(deletes).toBe(0);
  await open();
  const simulate=dialog.getByRole("checkbox",{name:"Simular error HTTP al eliminar"});
  await simulate.focus();await page.keyboard.press("Space");await expect(simulate).toBeChecked();
  const confirm=dialog.getByRole("button",{name:"Eliminar",exact:true});
  const failure=page.waitForResponse(r=>r.request().method()==="DELETE"&&r.status()===500,{timeout:6000});
  await confirm.click();await failure;
  await expect(dialog.getByText("Error HTTP simulado. No se ha eliminado el cliente.")).toBeVisible();
  expect(deletes).toBe(1);await expect(simulate).not.toBeChecked();
  // Delay the real response to verify pending cannot be dismissed or repeated.
  let release:()=>void=()=>{};
  const held=new Promise<void>(resolve=>{release=resolve;});
  await page.route("**/api/customers/"+ids[5],async route=>{
    if(route.request().method()!=="DELETE"){await route.continue();return;}
    const response=await route.fetch();await held;await route.fulfill({response});
  });
  const corrected=page.waitForRequest(r=>r.method()==="GET"&&r.url().includes("/api/customers?")&&
    new URL(r.url()).searchParams.get("page")==="1"&&new URL(r.url()).searchParams.get("search")==="Baja H4",{timeout:6000});
  try{
    await confirm.click();
    await expect(dialog.getByRole("button",{name:"Cancelar"})).toBeDisabled();
    await page.keyboard.press("Escape");await expect(dialog).toBeVisible();
    expect(deletes).toBe(2);
  }finally{release();}
  await corrected;
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText("Cliente eliminado correctamente.")).toBeVisible();
  await expect(page.getByText("1–5 de 5 registros")).toBeVisible();
  await expect(search).toHaveValue("Baja H4");
  await expect(page.getByRole("button",{name:"Inactivo Estado"})).toBeVisible();
  await expect(page.getByRole("columnheader",{name:"Nombre"})).toHaveAttribute("aria-sort","ascending");
  await expect(page.getByText("1 seleccionado",{exact:true})).toBeVisible();
  await expect(check1).toBeChecked();
  expect((await request.get("http://127.0.0.1:4174/api/customers/"+ids[5])).status()).toBe(404);
  // Delete from detail; failed refresh must not cause another DELETE.
  await page.getByRole("button",{name:"Acciones de "+ids[0],exact:true}).click();
  await page.getByRole("menuitem",{name:"Ver detalle"}).click();
  await expect(page.getByRole("heading",{name:"Baja H4 1"})).toBeVisible();
  await page.getByRole("button",{name:"Eliminar",exact:true}).click();
  await expect(dialog).toBeVisible();
  let failRefresh=true;
  await page.route(/\/api\/customers\?/,async route=>{
    if(failRefresh){failRefresh=false;await route.fulfill({status:500,json:{code:"demo_failure"}});}
    else await route.continue();
  });
  await dialog.getByRole("button",{name:"Eliminar",exact:true}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Clientes");
  await expect(page.getByText("Cliente eliminado correctamente.")).toBeVisible();
  await expect(page.getByText("No se han podido cargar los datos.")).toBeVisible();
  await page.getByRole("button",{name:"Reintentar"}).click();
  await expect(page.getByRole("grid").getByText("Ana García")).toBeVisible();
  expect(deletes).toBe(3);
  await page.goto("/#/clientes/"+ids[0]);
  await expect(page.getByRole("heading",{level:1})).toHaveText("Cliente no encontrado");
});

test("baja concurrente o respuesta perdida: información honesta y diálogo accesible en móvil",async({page,request})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto("/#/clientes/c003");
  await page.getByRole("combobox",{name:"Tema",exact:true}).selectOption("dark");
  await expect(page.getByRole("heading",{name:"Laura Martín"})).toBeVisible();
  await page.getByRole("button",{name:"Eliminar",exact:true}).click();
  const dialog=page.getByRole("alertdialog",{name:"Eliminar cliente"});
  await expect(dialog.getByRole("button",{name:"Cancelar"})).toBeFocused();
  await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
  const report=await page.evaluate(async()=>{
    const axe=(window as unknown as {axe:{run:(options:unknown)=>Promise<{violations:unknown[]}>}}).axe;
    return (await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations;
  });
  expect(report).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  // Another client removes the record after the dialog opens.
  expect((await request.delete("http://127.0.0.1:4174/api/customers/c003")).status()).toBe(204);
  await dialog.getByRole("button",{name:"Eliminar",exact:true}).click();
  await expect(page.getByText("El cliente ya no existe. Se ha actualizado la consulta.")).toBeVisible();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Clientes");
  await page.goto("/#/clientes/c004");
  await expect(page.getByRole("heading",{name:"David Ruiz"})).toBeVisible();
  let deletes=0;
  await page.route("**/api/customers/c004",async route=>{
    if(route.request().method()!=="DELETE"){await route.continue();return;}
    deletes++;
    const response=await route.fetch();
    expect(response.status()).toBe(204);
    await route.abort("failed"); // The server performed it, but the client did not receive confirmation.
  });
  await page.getByRole("button",{name:"Eliminar",exact:true}).click();
  await dialog.getByRole("button",{name:"Eliminar",exact:true}).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText("No se ha podido confirmar la eliminación.")).toBeVisible();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Cliente no encontrado");
  expect(deletes).toBe(1);
});
