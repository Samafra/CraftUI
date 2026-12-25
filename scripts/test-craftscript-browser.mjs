import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {resolve} from "node:path";
import {chromium,expect} from "@playwright/test";
import {compilerCheckout} from "./craftscript-path.mjs";

compilerCheckout();
const config=resolve("examples/craftscript-probe/vite.config.mjs");
const vite=resolve("node_modules/vite/bin/vite.js");
const origin="http://127.0.0.1:5175";
const browser=await chromium.launch(process.env.CRAFTUI_CHROMIUM?{executablePath:process.env.CRAFTUI_CHROMIUM}:{});
async function withServer(mode,run){
  const child=spawn(process.execPath,[vite,...(mode==="preview"?["preview"]:[]),"--config",config],{stdio:"inherit"});
  try{
    let ready=false;
    for(let i=0;i<100;i++){
      if(child.exitCode!==null)throw new Error("Vite terminó: "+child.exitCode);
      try{ready=(await fetch(origin)).ok;if(ready)break;}catch{/* Startup. */}
      await new Promise(resolve=>setTimeout(resolve,200));
    }
    assert.ok(ready,"Vite no arrancó");
    const page=await browser.newPage();
    try{await run(page);}finally{await page.close();}
  }finally{
    child.kill();
    await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)resolve();else child.once("exit",resolve);});
  }
}
try{
  for(const mode of ["dev","preview"]){
    await withServer(mode,async page=>{
      const errors=[];
      page.on("pageerror",error=>errors.push(error.message));
      const first=page.waitForResponse(r=>r.url().includes("/api/customers?")&&r.status()===200,{timeout:15000});
      await page.goto(origin);
      const response=await first;
      assert.equal((await response.json()).totalItems,12);
      const grid=page.getByRole("grid",{name:"Clientes"});
      await expect(grid.getByText("Ana García")).toBeVisible();
      await expect(page.getByText("12 clientes en el servicio")).toBeVisible();
      await page.getByRole("textbox",{name:"Filtrar filas cargadas"}).fill("bruno");
      await expect(grid.getByText("Bruno Costa")).toBeVisible();
      await expect(grid.getByText("Ana García")).toHaveCount(0);
      // A real button callback triggers another asynchronous request.
      const reload=page.waitForResponse(r=>r.url().includes("/api/customers?")&&r.status()===200);
      await page.getByRole("button",{name:"Recargar"}).click();await reload;
      await expect(grid.getByText("Bruno Costa")).toBeVisible();
      // One failure, then recover with the real local service.
      await page.route(/\/api\/customers\?/,route=>route.fulfill({status:500,json:{code:"demo_failure"}}),{times:1});
      await page.getByRole("button",{name:"Recargar"}).click();
      await expect(page.getByText("No se han podido cargar los clientes.")).toBeVisible();
      await page.getByRole("button",{name:"Recargar"}).click();
      await expect(grid.getByText("Bruno Costa")).toBeVisible();
      assert.deepEqual(errors,[]);
      console.log(mode+": CSC ejecutado en navegador, HTTP real, hooks, callbacks, filtro, error y recuperación correctos.");
    });
  }
}finally{await browser.close();}
