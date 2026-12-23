import {isCustomerId} from "../domain/customer";
export type Route={kind:"home"|"customers"|"new"|"notFound"}|{kind:"detail"|"edit";id:string};
/** Hash routing needs no server fallback or router dependency. Match exactly,
 * reject malformed percent escapes and do not place decoded text into URLs. */
export function parseRoute(hash:string):Route {
  if(hash===""||hash==="#"||hash==="#/")return {kind:"home"};
  if(hash==="#/clientes")return {kind:"customers"};
  if(hash==="#/clientes/nuevo")return {kind:"new"};
  const match=/^#\/clientes\/([^/]+)(\/editar)?$/.exec(hash);
  if(match){
    try{
      const id=decodeURIComponent(match[1]);
      if(isCustomerId(id))return {kind:match[2]?"edit":"detail",id};
    }catch{ /* Invalid URI: show the not-found screen. */ }
  }
  return {kind:"notFound"};
}
export const paths={
  home:"#/",customers:"#/clientes",new:"#/clientes/nuevo",
  detail:(id:string)=>customerPath(id,false),
  edit:(id:string)=>customerPath(id,true)
};
function customerPath(id:string,edit:boolean):string {
  if(!isCustomerId(id))throw new TypeError("Invalid customer id");
  return "#/clientes/"+encodeURIComponent(id)+(edit?"/editar":"");
}
