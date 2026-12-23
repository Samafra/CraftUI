import {useEffect,useState} from "react";

export type RequestState<T>={status:"loading"}|{status:"ready";data:T}|{status:"error";error:unknown};
/** Request identity hides obsolete data immediately, before effect cleanup runs.
 * All loaders are module functions; callers supply a stable request object. */
export function useRequest<R,T>(request:R|null,load:(request:R,signal:AbortSignal)=>Promise<T>):RequestState<T>{
  const [result,setResult]=useState<{request:R;state:RequestState<T>}|null>(null);
  useEffect(()=>{
    if(request===null)return;
    const controller=new AbortController();
    load(request,controller.signal).then(data=>{
      if(!controller.signal.aborted)setResult({request,state:{status:"ready",data}});
    },error=>{
      if(!controller.signal.aborted)setResult({request,state:{status:"error",error}});
    });
    return ()=>controller.abort();
  },[request,load]);
  return request!==null&&result?.request===request?result.state:{status:"loading"};
}
