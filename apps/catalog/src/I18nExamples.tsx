import {useState} from "react";
import {CraftProvider,useCraftI18n,CraftCurrencyField,CraftDatePicker,CraftPasswordField,CraftSelect,CraftPagination,CraftNumberField,CraftDialog,CraftButton} from "@craftui/react";

const examples={
  "es-ES":{amount:"Importe de prueba",quantity:"Cantidad de prueba",date:"Fecha de prueba",password:"Contraseña de prueba",option:"Opción de prueba",dialog:"Diálogo de prueba",open:"Abrir demostración",body:"Los valores de negocio no cambian al cambiar el idioma.",choice:"Ejemplo"},
  "en-US":{amount:"Sample amount",quantity:"Sample quantity",date:"Sample date",password:"Sample password",option:"Sample option",dialog:"Sample dialog",open:"Open demonstration",body:"Business values do not change when the language changes.",choice:"Example"},
  "ca-ES":{amount:"Import de prova",quantity:"Quantitat de prova",date:"Data de prova",password:"Contrasenya de prova",option:"Opció de prova",dialog:"Diàleg de prova",open:"Obrir demostració",body:"Els valors de negoci no canvien quan es canvia l'idioma.",choice:"Exemple"},
} as const;
type ExampleLocale=keyof typeof examples;
function LocalizedControls({locale}:{locale:ExampleLocale}){
  const copy=examples[locale];
  const {formatCurrency,formatDate}=useCraftI18n();
  const [amount,setAmount]=useState<number|null>(1234.56);
  const [quantity,setQuantity]=useState<number|null>(1234.5);
  const [date,setDate]=useState<string|null>("2026-12-21");
  const [password,setPassword]=useState("");
  const [option,setOption]=useState<string|null>(null);
  const [page,setPage]=useState(1);
  const [dialog,setDialog]=useState(false);
  return <div lang={locale} className="demo-form">
    <CraftCurrencyField label={copy.amount} value={amount} onChange={setAmount}/>
    <CraftNumberField label={copy.quantity} value={quantity} onChange={setQuantity} step={0.1} formatOptions={{minimumFractionDigits:1,maximumFractionDigits:1}}/>
    <CraftDatePicker label={copy.date} value={date} onChange={setDate}/>
    <CraftPasswordField label={copy.password} value={password} onChange={setPassword}/>
    <CraftSelect label={copy.option} options={[{id:"example",label:copy.choice}]} value={option} onChange={setOption} clearable/>
    <p>{amount===null?"—":formatCurrency(amount,"EUR")} · {date?formatDate(date,{dateStyle:"long"}):"—"}</p>
    <p><code>{JSON.stringify({amount,quantity,date,option})}</code></p>
    <CraftPagination totalItems={1234} page={page} pageSize={10} onPageChange={setPage} variant="compact"/>
    <div><CraftButton onPress={()=>setDialog(true)}>{copy.open}</CraftButton></div>
    <CraftDialog open={dialog} onOpenChange={setDialog} title={copy.dialog} showCloseButton onConfirm={()=>{}}>
      <p>{copy.body}</p>
    </CraftDialog>
  </div>;
}
export function I18nExamples(){
  const [locale,setLocale]=useState<ExampleLocale>("es-ES");
  const [activated,setActivated]=useState(false);
  return <section id="internacionalizacion" tabIndex={-1} className="demo-card">
    <h2>Internacionalización</h2>
    <p>Cambia la región de esta muestra sin reiniciar su estado. Los demás ejemplos permanecen en español.</p>
    <details onToggle={event=>{if(event.currentTarget.open)setActivated(true);}}>

      <summary>Probar idiomas y formatos</summary>
      <div className="theme-picker">
        <label htmlFor="demo-locale">Idioma de la muestra</label>
        <select id="demo-locale" value={locale} onChange={event=>setLocale(event.target.value as ExampleLocale)}>
          <option value="es-ES">Español (España)</option>
          <option value="ca-ES">Català (Espanya)</option>
          <option value="en-US">English (US)</option>
        </select>
      </div>
      {activated&&<CraftProvider locale={locale}><LocalizedControls locale={locale}/></CraftProvider>}
    </details>
  </section>;
}
