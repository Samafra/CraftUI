import {test,expect} from "@playwright/test";
import type {Page} from "@playwright/test";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const tags=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"];
async function installAxe(page:Page){
  await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
}
async function audit(page:Page,scenario:string){
  const violations=await page.evaluate(async tags=>{
    const axe=(window as unknown as {axe:{run:(options:unknown)=>Promise<{violations:{id:string;nodes:{target:unknown;failureSummary:string}[]}[]}>}}).axe;
    const report=await axe.run({runOnly:{type:"tag",values:tags}});
    return report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
  },tags);
  expect(violations,scenario).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),scenario+" sin desbordamiento de página").toBe(true);
}
async function openCatalog(page:Page){
  await page.goto("/");
  // Wait for the asynchronous example so scans include the populated grid.
  await expect(page.locator("#tabla-remota").getByRole("grid").getByText("Álvaro Ruiz")).toBeVisible();
  await installAxe(page);
}
for(const theme of ["light","dark"] as const){
  test(`auditoría WCAG A/AA hasta 2.2 en cuatro anchos: ${theme}`,async({page})=>{
    test.setTimeout(60_000);
    await openCatalog(page);
    await page.getByLabel("Tema",{exact:true}).selectOption(theme);
    for(const width of [320,390,768,1280]){
      await test.step(`${theme}, ${width}px`,async()=>{
        await page.setViewportSize({width,height:800});
        await audit(page,`${theme}/${width}`);
        const fields=page.getByRole("spinbutton",{name:/^(hora|minuto), Hora de entrega$/i});
        await expect(fields).toHaveCount(2);
        for(const field of await fields.all()){
          const size=await field.boundingBox();
          expect(size?.width??0).toBeGreaterThanOrEqual(24);
          expect(size?.height??0).toBeGreaterThanOrEqual(24);
        }
      });
    }
  });
}
test("salto al contenido, foco de sección, orden y ubicación histórica",async({page})=>{
  await page.goto("/");
  const nav=page.getByRole("navigation",{name:"Secciones",exact:true});
  const skip=page.getByRole("link",{name:"Saltar al contenido principal"});
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#inicio")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Tema",{exact:true})).toBeFocused();
  const links=await nav.getByRole("link").evaluateAll(items=>items.map(a=>a.getAttribute("href")));
  const sections=await page.locator("main > section[id]").evaluateAll(items=>items.map(s=>"#"+s.id));
  expect(links).toEqual(["#inicio",...sections]);
  const remote=nav.getByRole("link",{name:"Tabla remota",exact:true});
  await remote.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tabla-remota")).toBeFocused();
  await expect(remote).toHaveAttribute("aria-current","location");
  await expect(nav.getByRole("link",{name:"Introducción"})).not.toHaveAttribute("aria-current","location");
  await page.goBack();
  await expect(nav.getByRole("link",{name:"Introducción"})).toHaveAttribute("aria-current","location");
});
test("auditoría de estados abiertos, validación y error remoto a 320px",async({page})=>{
  test.setTimeout(90_000);
  await page.setViewportSize({width:320,height:640});
  await openCatalog(page);
  await page.getByLabel("Tema",{exact:true}).selectOption("dark");
  for(const [name,selector] of [
    ["Abrir diálogo",".craft-modal"],["Abrir calendario Fecha de alta",".craft-calendar-popover"],
    ["Particular Tipo de cliente",".craft-selector-popover"],["Acciones de cliente",".craft-action-popover"],
    ["Abrir panel lateral",".craft-drawer"],
  ]){
    await test.step(name,async()=>{
      await page.getByRole("button",{name,exact:true}).click();
      const overlay=page.locator(selector);
      await expect(overlay).toBeVisible();
      const bounds=await overlay.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(-1);
      expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(321);
      expect(bounds!.y).toBeGreaterThanOrEqual(-1);
      expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(641);
      await audit(page,name);
      await page.keyboard.press("Escape");
      await expect(overlay).toHaveCount(0);
    });
  }
  await page.getByRole("button",{name:"Revisar datos"}).click();
  await expect(page.getByText("Introduce un nombre.")).toBeVisible();
  await audit(page,"validación formulario");
  await page.getByRole("button",{name:"Simular error remoto"}).click();
  await expect(page.locator("#tabla-remota").getByRole("alert")).toBeVisible();
  await audit(page,"error remoto");
});
