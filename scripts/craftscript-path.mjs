import {execFileSync} from "node:child_process";
import {existsSync,readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

// The probe deliberately pins the audited compiler separately from npm workspaces.
export const auditedCommit="04dc12369789363144ef99078efdd674be78b2ac";
export const auditedVersion="1.2.0";
export function compilerCheckout(){
  const directory=resolve(process.env.CRAFTSCRIPT_DIR??"../craftscript");
  const git=(...args)=>execFileSync("git",["-C",directory,...args],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
  if(!existsSync(resolve(directory,"package.json")))throw new Error("Indica CRAFTSCRIPT_DIR con la ruta del clon de CraftScript.");
  const version=JSON.parse(readFileSync(resolve(directory,"package.json"),"utf8")).version;
  const commit=git("rev-parse","HEAD");
  if(commit!==auditedCommit||version!==auditedVersion)
    throw new Error("Compilador distinto de la referencia I.1: "+commit+" ("+version+"). Usa un checkout separado del commit "+auditedCommit+".");
  if(git("status","--porcelain"))throw new Error("El checkout de CraftScript contiene cambios. Usa una copia limpia, sin modificar tu proyecto.");
  for(const name of ["index.js","vite.js","cli.js"])if(!existsSync(resolve(directory,"build",name)))
    throw new Error("Compila primero CraftScript con npm ci && npm run build.");
  return {directory,version,commit,module:name=>pathToFileURL(resolve(directory,"build",name)).href};
}
