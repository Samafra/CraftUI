import {useState} from "react";
import {CraftCurrencyField,CraftPasswordField,CraftSearchField} from "@craftui/react";

const products=["Agenda","Bolígrafo","Carpeta","Cuaderno"];
export function SpecializedFormExamples() {
  const [amount,setAmount]=useState<number|null>(1234.56);
  const [password,setPassword]=useState("");
  const [query,setQuery]=useState("");
  const [confirmed,setConfirmed]=useState(false);
  const matches=products.filter(p=>p.toLocaleLowerCase("es").includes(query.trim().toLocaleLowerCase("es")));
  return <div className="form-examples">
    <h3>Campos especializados</h3>
    <div className="form-examples-grid">
      <CraftCurrencyField label="Importe en euros" currency="EUR" value={amount} onChange={setAmount} min={0} max={10000}
        description="Importe entre 0 y 10.000 EUR."/>
      <CraftCurrencyField label="Importe en yenes" currency="JPY" value={2500} onChange={()=>{}} readOnly
        description="Sin decimales; solo lectura."/>
      <CraftPasswordField label="Contraseña de ejemplo" value={password} onChange={setPassword}
        autoComplete="new-password" minLength={8} placeholder="Escribe un valor ficticio"
        description="Solo para demostrar el control de visibilidad."/>
      <div className="form-example-wide">
        <CraftSearchField label="Buscar productos" value={query} onChange={value=>{setQuery(value);setConfirmed(false);}}
          onSearch={()=>setConfirmed(true)} placeholder="Ej. cuaderno"/>
        <div className="search-example-results">
          <p role="status">{confirmed?"Búsqueda confirmada. ":""}{matches.length} coincidencia{matches.length===1?"":"s"}.</p>
          {matches.length>0 && <ul>{matches.map(product=><li key={product}>{product}</li>)}</ul>}
        </div>
      </div>
    </div>
  </div>;
}
