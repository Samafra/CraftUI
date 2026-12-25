import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdirSync,readFileSync,rmSync,writeFileSync,mkdtempSync} from "node:fs";
import {resolve,join} from "node:path";
import {compilerCheckout} from "./craftscript-path.mjs";

const checkout=compilerCheckout();
const {createCompatibleCompiler}=await import(checkout.module("index.js"));
const compiler=createCompatibleCompiler();
const root=resolve("examples/craftscript-probe");
const entry=join(root,"src/main.csc");
const project=compiler.compileProject(entry);
assert.equal(project.modules.size,2);
const main=project.modules.get(entry);
assert.ok(main.code.includes("createElement(CraftDataTable,"));
assert.ok(main.code.includes('from "@craftui/react"'));
assert.ok(!main.code.includes("import type"));
assert.ok(main.map.sourcesContent[0].includes("CraftColumn<Customer>"));
assert.ok(main.requests.some(r=>r.specifier==="./customers.csc"&&r.target!==null));
assert.ok(main.requests.some(r=>r.specifier==="@craftui/react"&&r.target===null));
assert.ok(project.modules.get(join(root,"src/customers.csc")).code.includes("await fetch"));
const semantic=compiler.resolveProject(entry);
assert.equal(semantic.diagnostics.length,0);
assert.ok(semantic.modules.find(m=>m.filePath===entry).requests.some(r=>r.specifier==="@craftui/react"&&r.target===null));
assert.equal(compiler.checkTypesProject(entry).diagnostics.length,0);
console.log("CSC: 2 módulos propios compilados, tipos borrados, mapa y enlaces comprobados.");

const jsx=join(root,"cases/jsx.csc");
assert.throws(()=>compiler.compileProject(jsx),/Expresión regular sin cerrar/);
const cli=spawnSync(process.execPath,[join(checkout.directory,"build/cli.js"),"check",join(root,"cases/jsx.tsx")],{encoding:"utf8"});
assert.equal(cli.status,1);
assert.match(cli.stderr,/\.csc o \.mjs/);
const bad=join(root,"cases/invalid-prop.csc");
assert.ok(compiler.compileProject(bad).modules.size===1);
assert.equal(compiler.checkTypesProject(bad).diagnostics.length,0);
const virtual=join(root,"cases/local-error.csc");
assert.ok(compiler.checkTypesProject(virtual,new Map([[virtual,'const n:number = "wrong";']])).diagnostics
  .some(d=>d.code==="COMPATIBLE_TYPE_NOT_ASSIGNABLE"));
console.log("Límites confirmados: JSX rechazado, TSX no admitido por CLI, prop externa incorrecta no detectada por checker CSC.");

// The same CSC source is copied solely for noEmit structural verification
// against the real public .d.ts. Vite never consumes these mirrors.
const ignored=join(root,"dist");
mkdirSync(ignored,{recursive:true});
const temp=mkdtempSync(join(ignored,"typing-"));
function tsc(files){
  return spawnSync(process.execPath,[resolve("node_modules/typescript/bin/tsc"),
    "--noEmit","--strict","--skipLibCheck","--target","ES2022","--module","ESNext","--moduleResolution","Bundler",
    "--allowImportingTsExtensions",...files],{encoding:"utf8"});
}
try{
  for(const name of ["main","customers"]){
    const original=readFileSync(join(root,"src",name+".csc"),"utf8");
    // Only the known local module specifier changes in the mirror.
    writeFileSync(join(temp,name+".ts"),original.replaceAll('"./customers.csc"','"./customers.ts"'));
  }
  writeFileSync(join(temp,"invalid-prop.ts"),readFileSync(bad,"utf8"));
  const valid=tsc([join(temp,"main.ts"),join(temp,"customers.ts")]);
  assert.equal(valid.status,0,valid.stdout+valid.stderr);
  const invalid=tsc([join(temp,"invalid-prop.ts")]);
  assert.equal(invalid.status,2,invalid.stdout+invalid.stderr);
  assert.match(invalid.stdout,/does-not-exist/);
  console.log("Contratos externos: tsc --noEmit acepta el consumidor y rechaza la prop incorrecta.");
}finally{rmSync(temp,{recursive:true,force:true});}
const vite=spawnSync(process.execPath,[resolve("node_modules/vite/bin/vite.js"),"build","--config",join(root,"vite.config.mjs")],
  {stdio:"inherit"});
assert.equal(vite.status,0);
console.log("I.1: Vite empaquetó el consumidor CSC con el plugin original del compilador "+checkout.commit+".");
