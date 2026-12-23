import { mkdtemp, cp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import postcss from "postcss";

const root = fileURLToPath(new URL("../", import.meta.url));
const temp = await mkdtemp(join(tmpdir(), "craftui-consumer-"));
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, {cwd, stdio: "inherit"});
const node = process.execPath;
// Invoked through npm run; using the CLI JS also works on Windows.
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, "Ejecuta npm run test:consumer");
try {
  // Pack real published-format archives, not workspace symlinks or source aliases.
  const scopes = ["tokens","theme","icons","react"];
  const archives = scopes.map(name => {
    const json = execFileSync(node, [npmCli,"pack","--workspace",`@craftui/${name}`,"--pack-destination",temp,"--json","--ignore-scripts"], {cwd:root,encoding:"utf8"});
    const [pack] = JSON.parse(json);
    assert.ok(pack.files.every(f=>!f.path.startsWith("src/")), "No source files in tarball");
    assert.ok(pack.files.some(f=>f.path==="dist/index.d.ts"), "Declarations missing");
    return join(temp,pack.filename);
  });
  await cp(join(root,"tests/consumer"), temp, {recursive:true});
  await writeFile(join(temp,"package.json"), JSON.stringify({name:"craftui-independent-consumer",private:true,type:"module"}));
  run(node, [npmCli,"install","--prefer-offline","--ignore-scripts","--no-audit","--no-fund",...archives,"react@19.2.9","react-dom@19.2.9","@types/react@19.2.18","@types/react-dom@19.2.7"],temp);
  // A true external TypeScript consumer and production build; Vite is a tool, not a dependency of the library.
  run(node,[join(root,"node_modules/typescript/bin/tsc"),"-p","tsconfig.json"],temp);
  run(node,[join(root,"node_modules/vite/bin/vite.js"),"build","--target","safari15.6"],temp);
  // Validate Node ESM exports and that dependencies stay external to CraftUI.
  run(node,["--input-type=module","-e",`
    import assert from 'node:assert/strict';
    import {createElement} from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {createCraftI18n,CraftList,CraftTree,CraftDataTable,CraftDialog,CraftConfirmDialog,CraftDrawer,CraftPopover,CraftTooltip,CraftAlert,CraftBadge,CraftEmptyState,CraftProgress,CraftSkeleton,CraftSpinner,CraftToast,CraftPagination,CraftStepper,CraftMenu,CraftSidebar,CraftNavigationBar,CraftLink,CraftBreadcrumb,CraftTabs,CraftSlider,CraftFileUpload,CraftForm,CraftDatePicker,CraftDateRangePicker,CraftTimeField,CraftSelect,CraftComboBox,CraftMultiSelect,CraftCurrencyField,CraftPasswordField,CraftSearchField,CraftTextField,CraftTextArea,CraftNumberField,CraftCheckbox,CraftRadioGroup,CraftSwitch,CraftButton,CraftIconButton,CraftButtonGroup,CraftDropdownMenu,CraftSplitButton,CraftProvider,CraftIcon,CraftContainer,CraftGrid,CraftGridItem,CraftStack,CraftSpacer,CraftDivider,CraftPanel} from '@craftui/react';
    import {applyCraftTheme,craftDarkTheme} from '@craftui/theme';
    applyCraftTheme('system'); // SSR: no document must be safe.
    assert.equal(craftDarkTheme['--craft-color-scheme'],'dark');
    assert.match(renderToStaticMarkup(createElement(CraftProvider,null,createElement(CraftButton,null,'Aceptar'))),/Aceptar/);
    assert.equal(createCraftI18n('en-US').formatDate('2026-12-21',{dateStyle:'short'}),'12/21/26');
    assert.match(renderToStaticMarkup(createElement(CraftProvider,{locale:'en-US',messages:{previous:'Back'}},createElement(CraftPagination,{totalItems:20,page:2,pageSize:10,onPageChange:()=>{}}))),/Back/);
    const actions=renderToStaticMarkup(createElement(CraftButtonGroup,{label:'Acciones'},createElement(CraftIconButton,{icon:'add',label:'Crear'}),createElement(CraftDropdownMenu,{label:'Menú',items:[{id:'x',label:'X'}],onAction:()=>{}}),createElement(CraftSplitButton,{label:'Guardar',items:[{id:'x',label:'X'}],onPress:()=>{},onAction:()=>{}})));
    assert.match(actions,/aria-label="Crear"/);
    assert.match(actions,/aria-haspopup="(menu|true)"/);
    assert.match(actions,/role="group"/);
    const fields = renderToStaticMarkup(createElement(CraftProvider,null,createElement(CraftTextField,{label:"Correo",value:"",onChange:()=>{}}),createElement(CraftTextArea,{label:"Notas",value:"",onChange:()=>{}}),createElement(CraftNumberField,{label:"Cantidad",value:null,onChange:()=>{}}),createElement(CraftCheckbox,{label:"Aceptar",value:false,onChange:()=>{}}),createElement(CraftRadioGroup,{label:"Canal",value:null,options:[{id:"a",label:"Correo"}],onChange:()=>{}}),createElement(CraftSwitch,{label:"Avisos",value:true,onChange:()=>{}})));
    assert.match(fields,/<textarea/);
    assert.match(fields,/role="radiogroup"/);
    assert.match(fields,/role="switch"/);
    const specialized=renderToStaticMarkup(createElement(CraftProvider,{locale:"es-ES"},createElement(CraftCurrencyField,{label:"Importe",currency:"EUR",value:12.5,onChange:()=>{}}),createElement(CraftPasswordField,{label:"Clave",value:"",onChange:()=>{}}),createElement(CraftSearchField,{label:"Buscar",value:"",onChange:()=>{}})));
    assert.match(specialized,/type="password"/);
    assert.match(specialized,/type="search"/);
    assert.match(specialized,/€/);
    const selectors=renderToStaticMarkup(createElement(CraftProvider,{locale:"es-ES"},createElement(CraftSelect,{label:"Prioridad",options:[{id:"a",label:"Normal"}],value:null,onChange:()=>{}}),createElement(CraftComboBox,{label:"Ciudad",options:[{id:"b",label:"Barcelona"}],value:"b",onChange:()=>{}}),createElement(CraftMultiSelect,{label:"Equipos",options:[{id:"c",label:"Ventas"}],value:["c"],onChange:()=>{}})));
    assert.match(selectors,/role="combobox"/);
    assert.match(selectors,/aria-haspopup="listbox"/);
    const dates=renderToStaticMarkup(createElement(CraftProvider,{locale:"es-ES"},createElement(CraftDatePicker,{label:"Fecha",value:"2024-02-29",onChange:()=>{}}),createElement(CraftDateRangePicker,{label:"Periodo",value:{start:"2024-02-29",end:"2024-03-01"},onChange:()=>{}}),createElement(CraftTimeField,{label:"Hora",value:"09:30:00",onChange:()=>{}})));
    assert.match(dates,/2024-02-29/);
    assert.match(dates,/09:30:00/);
    const complex=renderToStaticMarkup(createElement(CraftForm,{label:"Ficha",onSubmit:()=>{}},createElement(CraftSlider,{label:"Rango",range:true,name:"range",value:[20,80],onChange:()=>{}}),createElement(CraftFileUpload,{label:"Adjuntos",name:"files"})));
    assert.match(complex,/type="range"/);
    assert.match(complex,/type="file"/);
    assert.match(complex,/<form/);
    const navigation=renderToStaticMarkup(createElement(CraftProvider,null,createElement(CraftLink,{href:"#inicio"},"Inicio"),createElement(CraftBreadcrumb,{items:[{id:"a",label:"Inicio",href:"/"},{id:"b",label:"Ficha"}]}),createElement(CraftTabs,{label:"Pestañas",items:[{id:"a",label:"Uno",panel:"Contenido"}]})));
    assert.match(navigation,/href="#inicio"/);
    assert.match(navigation,/aria-current="page"/);
    assert.match(navigation,/role="tablist"/);
    const links=[{id:"a",label:"Inicio",href:"#inicio"}];
    const shell=renderToStaticMarkup(createElement(CraftMenu,{label:"Menú",items:links,currentId:"a"}) );
    assert.match(shell,/<nav/);
    assert.match(shell,/aria-current="page"/);
    const sidebar=renderToStaticMarkup(createElement(CraftSidebar,{label:"Lateral",items:links,collapsible:true,defaultCollapsed:true}));
    assert.match(sidebar,/<aside/);
    assert.match(sidebar,/aria-expanded="false"/);
    assert.match(renderToStaticMarkup(createElement(CraftNavigationBar,{label:"Barra",items:links})),/href="#inicio"/);
    const pagination=renderToStaticMarkup(createElement(CraftPagination,{totalItems:21,page:2,pageSize:10,onPageChange:()=>{}}));
    assert.match(pagination,/11–20 de 21 registros/);
    assert.match(pagination,/aria-current="page"/);
    const stepper=renderToStaticMarkup(createElement(CraftStepper,{label:"Proceso",steps:[{id:"a",label:"Datos"},{id:"b",label:"Confirmar"}],currentId:"b"}));
    assert.match(stepper,/<ol/);
    assert.match(stepper,/aria-current="step"/);
    const feedback=renderToStaticMarkup(createElement(CraftAlert,{title:"Aviso",tone:"warning",announce:"assertive"}));
    assert.match(feedback,/role="alert"/);
    assert.match(renderToStaticMarkup(createElement(CraftBadge,{tone:"success"},"Activo")),/craft-feedback-success/);
    assert.match(renderToStaticMarkup(createElement(CraftSpinner,{label:"Cargando"})),/role="status"/);
    assert.match(renderToStaticMarkup(createElement(CraftProgress,{label:"Carga",value:50})),/aria-valuenow="50"/);
    assert.match(renderToStaticMarkup(createElement(CraftSkeleton,{lines:2})),/aria-hidden="true"/);
    assert.match(renderToStaticMarkup(createElement(CraftEmptyState,{title:"Sin datos"})),/Sin datos/);
    assert.match(renderToStaticMarkup(createElement(CraftToast,{items:[{id:"a",title:"Guardado"}],onDismiss:()=>{}})),/Cerrar notificación: Guardado/);
    const modal={open:false,onOpenChange:()=>{},title:"Detalle"};
    assert.doesNotMatch(renderToStaticMarkup(createElement(CraftDialog,modal,"Contenido")),/role="dialog"/);
    assert.doesNotMatch(renderToStaticMarkup(createElement(CraftConfirmDialog,{...modal,description:"Confirmar",onConfirm:()=>{}})),/role="alertdialog"/);
    assert.doesNotMatch(renderToStaticMarkup(createElement(CraftDrawer,{...modal,position:"end"},"Contenido")),/role="dialog"/);
    assert.match(renderToStaticMarkup(createElement(CraftPopover,{label:"Información",title:"Detalle"},"Contenido")),/Información/);
    assert.match(renderToStaticMarkup(createElement(CraftTooltip,{content:"Información"},createElement(CraftButton,null,"Ayuda"))),/Ayuda/);
    const table=renderToStaticMarkup(createElement(CraftDataTable,{label:"Avanzada",rows:[{id:"a",name:"Ana"}],columns:[{id:"name",label:"Nombre",render:r=>r.name,searchText:r=>r.name}],searchable:true,selectionMode:"multiple",selectedIds:["a"],rowActions:()=>[{id:"edit",label:"Editar"}],onRowAction:()=>{}}));
    assert.match(table,/Buscar registros/);
    assert.match(table,/1 seleccionado/);
    const remote=renderToStaticMarkup(createElement(CraftDataTable,{label:"Remota",rows:[],columns:[{id:"name",label:"Nombre",render:r=>r.name,sortable:true}],remote:{query:{page:2,pageSize:3,search:"",filters:{},sort:null},totalItems:8,state:{status:"loading"},onQueryChange:()=>{}}}));
    assert.match(remote,/Cargando registros/);
    assert.match(remote,/aria-busy="true"/);
    const list=renderToStaticMarkup(createElement(CraftList,{label:"Lista",items:[{id:"a",label:"Uno"}],selectionMode:"multiple",defaultSelectedIds:["a"]}));
    assert.match(list,/role="grid"/);
    assert.match(list,/Uno/);
    const tree=renderToStaticMarkup(createElement(CraftTree,{label:"Árbol",items:[{id:"r",label:"Raíz",children:[{id:"h",label:"Hoja"}]}],defaultExpandedIds:["r"]}));
    assert.match(tree,/role="treegrid"/);
    assert.match(tree,/Hoja/);
    const layout = renderToStaticMarkup(createElement(CraftContainer,null,createElement(CraftGrid,{columns:{base:1,md:2}},createElement(CraftGridItem,{span:"full"},createElement(CraftPanel,{as:"section",heading:"Ficha"},createElement(CraftStack,null,createElement(CraftSpacer),createElement(CraftDivider)))))));
    assert.match(layout,/craft-grid-item/);
    assert.match(layout,/aria-labelledby/);
    assert.match(layout,/role="separator"/);
    assert.match(renderToStaticMarkup(createElement(CraftIcon,{name:'check',label:'Correcto'})),/aria-label="Correcto"/);
  `],temp);
  // Styles shipped by the library must not contain resets or selectors on host elements.
  const css = await readFile(join(temp,"node_modules/@craftui/react/dist/styles.css"),"utf8");
  const parsed = postcss.parse(css);
  parsed.walkAtRules(/keyframes$/,rule=>assert.match(rule.params,/^craft-/));
  parsed.walkRules(rule => {
    if(rule.parent?.type==="atrule"&&/keyframes$/.test(rule.parent.name)) return;
    for(const selector of rule.selectors) assert.match(selector,/^\.(?:craft-|cu-|hover\\:cu-)/, `Global selector: ${selector}`);
  });
  assert.match(css,/\.cu-bg-primary\{/);
  const theme = postcss.parse(await readFile(join(temp,"node_modules/@craftui/theme/dist/styles.css"),"utf8"));
  theme.walkRules(rule=>assert.match(rule.selector,/^:root(?:\[data-craft-theme="(?:dark|system)"\])?$/));
  theme.walkDecls(decl=>assert.match(decl.prop,/^--craft-/));
  console.log("Consumidor independiente: paquetes, tipos, build, ESM y aislamiento CSS correctos.");
} finally {
  await rm(temp,{recursive:true,force:true});
}
