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
