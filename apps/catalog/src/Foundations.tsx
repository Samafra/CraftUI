import {CraftIcon, craftIconNames} from "@craftui/icons";
import type {CraftColorTokenName} from "@craftui/tokens";

const colors: {name:string;token:CraftColorTokenName}[] = [
  {name:"Principal",token:"--craft-color-primary"}, {name:"Superficie",token:"--craft-color-surface"},
  {name:"Texto",token:"--craft-color-ink"}, {name:"Peligro",token:"--craft-color-danger"},
  {name:"Éxito",token:"--craft-color-success"}, {name:"Aviso",token:"--craft-color-warning"},
  {name:"Información",token:"--craft-color-info"}, {name:"Foco",token:"--craft-color-focus"},
];

export function Foundations() {
  return <section id="fundamentos" tabIndex={-1} className="demo-card">
    <h2>Fundamentos visuales</h2>
    <div className="foundation-group">
      <h3>Paleta semántica</h3>
      <div className="swatch-grid">{colors.map(({name,token})=>
        <div className="swatch-item" key={token}>
          <div className="swatch" style={{background:`var(${token})`}}/>
          <strong>{name}</strong><code>{token.replace("--craft-color-","")}</code>
        </div>)}</div>
    </div>
    <div className="foundation-grid">
      <div className="foundation-group">
        <h3>Tipografía</h3>
        <div className="type-sample type-xl">Encabezado</div>
        <div className="type-sample type-lg">Subtítulo</div>
        <div className="type-sample">Texto de lectura</div>
        <div className="type-sample type-sm">Texto auxiliar</div>
      </div>
      <div className="foundation-group">
        <h3>Espaciado</h3>
        <div className="spacing-list">{[1,2,3,4,6,8,12].map(n=><div key={n}><span style={{width:`var(--craft-space-${n})`}}/><code>{n*4} px</code></div>)}</div>
      </div>
    </div>
    <div className="foundation-group">
      <h3>Iconografía</h3>
      <div className="icon-grid">{craftIconNames.map(name=>
        <div className="icon-sample" key={name}><CraftIcon name={name} size="large"/><code>{name}</code></div>)}</div>
    </div>
  </section>;
}
