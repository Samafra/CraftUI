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
    const report=await page.evaluate(async()=>{
      const axe=(window as unknown as {axe:{run:(options:unknown)=>Promise<{violations:unknown[]}>}}).axe;
      return (await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations;
    });
    expect(report).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
