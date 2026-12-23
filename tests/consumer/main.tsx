import {createRoot} from "react-dom/client";
import {CraftList,CraftTree,CraftDialog,CraftConfirmDialog,CraftDrawer,CraftPopover,CraftTooltip,CraftAlert,CraftBadge,CraftEmptyState,CraftProgress,CraftSkeleton,CraftSpinner,CraftToast,CraftPagination,CraftStepper,CraftMenu,CraftSidebar,CraftNavigationBar,CraftLink,CraftBreadcrumb,CraftTabs,CraftSlider,CraftFileUpload,CraftForm,CraftDatePicker,CraftDateRangePicker,CraftTimeField,CraftSelect,CraftComboBox,CraftMultiSelect,CraftCurrencyField,CraftPasswordField,CraftSearchField,CraftTextField,CraftTextArea,CraftNumberField,CraftCheckbox,CraftRadioGroup,CraftSwitch,CraftButton, CraftIconButton, CraftButtonGroup, CraftDropdownMenu, CraftSplitButton, CraftProvider, CraftDataTable, CraftIcon, CraftContainer, CraftGrid, CraftGridItem, CraftStack, CraftSpacer, CraftDivider, CraftPanel} from "@craftui/react";
import type {CraftButtonProps, CraftColumn, CraftRemoteTableOptions, CraftCollectionItem, CraftTreeNode} from "@craftui/react";
import {craftTokens} from "@craftui/tokens";
import {craftLightTheme, craftDarkTheme, applyCraftTheme} from "@craftui/theme";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";

type Record = {id:string; name:string};
const cols: CraftColumn<Record>[] = [{id:"name",label:"Nombre",render:r=>r.name}];
const listItems:readonly CraftCollectionItem[]=[{id:"a",label:"Uno"}];
const treeItems:readonly CraftTreeNode[]=[{id:"r",label:"Raíz",children:[{id:"h",label:"Hoja"}]}];
const remote:CraftRemoteTableOptions={query:{page:2,pageSize:3,search:"",filters:{},sort:null},state:{status:"ready"},totalItems:8,onQueryChange:()=>{}};
const button: CraftButtonProps = {children:"Aceptar",variant:"primary"};
if(craftTokens["--craft-color-primary"] !== craftLightTheme["--craft-color-primary"]) throw new Error("Tokens y tema incoherentes");
if(craftDarkTheme["--craft-color-scheme"] !== "dark") throw new Error("Tema oscuro ausente");
applyCraftTheme("system");
createRoot(document.getElementById("root")!).render(
  <CraftProvider locale="es-ES">
    <h1>Aplicación independiente</h1>
    <CraftContainer size="md"><CraftGrid columns={{base:1,md:2}}><CraftGridItem span="full"><CraftPanel heading="Resumen"><CraftStack direction="row"><span>Datos</span><CraftSpacer grow axis="inline"/><CraftDivider orientation="vertical"/><span>OK</span></CraftStack></CraftPanel></CraftGridItem></CraftGrid></CraftContainer>
    <CraftButtonGroup label="Acciones"><CraftButton {...button}/><CraftIconButton label="Crear" icon="add"/><CraftDropdownMenu label="Menú" items={[{id:"x",label:"X"}]} onAction={()=>{}}/><CraftSplitButton label="Guardar" onPress={()=>{}} items={[{id:"draft",label:"Borrador"}]} onAction={()=>{}}/></CraftButtonGroup><CraftIcon name="check" label="Correcto"/>
    <CraftTextField label="Correo" type="email" value="" onChange={()=>{}}/>
    <CraftTextArea label="Notas" value="" onChange={()=>{}}/>
    <CraftNumberField label="Cantidad" value={null} onChange={()=>{}}/>
    <CraftCheckbox label="Aceptar" value={false} onChange={()=>{}}/>
    <CraftRadioGroup label="Canal" options={[{id:"email",label:"Correo"}]} value={null} onChange={()=>{}}/>
    <CraftSwitch label="Avisos" value onChange={()=>{}}/>
    <CraftCurrencyField label="Importe" currency="EUR" value={19.99} onChange={()=>{}}/>
    <CraftPasswordField label="Clave" value="" onChange={()=>{}}/>
    <CraftSearchField label="Buscar" value="" onChange={()=>{}}/>
    <CraftSelect label="Prioridad" options={[{id:"a",label:"Normal"}]} value={null} onChange={()=>{}}/>
    <CraftComboBox label="Ciudad" options={[{id:"b",label:"Barcelona"}]} value="b" onChange={()=>{}}/>
    <CraftMultiSelect label="Equipos" options={[{id:"c",label:"Ventas"}]} value={["c"]} onChange={()=>{}}/>
    <CraftDatePicker label="Fecha" value="2024-02-29" onChange={()=>{}}/>
    <CraftDateRangePicker label="Periodo" value={{start:"2024-02-29",end:"2024-03-01"}} onChange={()=>{}}/>
    <CraftTimeField label="Hora" value="09:30:00" onChange={()=>{}}/>
    <CraftForm label="Ficha" onSubmit={()=>{}}><CraftSlider label="Rango" range value={[20,80]} onChange={()=>{}}/><CraftFileUpload label="Adjuntos" name="files"/></CraftForm>
    <CraftLink href="#inicio">Inicio</CraftLink><CraftBreadcrumb items={[{id:"a",label:"Inicio",href:"/"},{id:"b",label:"Ficha"}]}/><CraftTabs label="Pestañas" items={[{id:"a",label:"Uno",panel:<p>Contenido</p>}]}/>
    <CraftMenu label="Menú" items={[{id:"a",label:"Inicio",href:"#inicio"}]}/><CraftSidebar label="Lateral" collapsible items={[{id:"g",kind:"group",label:"Grupo",children:[{id:"b",label:"Ficha",href:"#ficha"}]}]}/><CraftNavigationBar label="Barra" currentId="a" items={[{id:"a",label:"Inicio",href:"#inicio"}]}/>
    <CraftPagination totalItems={21} page={2} pageSize={10} onPageChange={()=>{}}/><CraftStepper label="Proceso" steps={[{id:"a",label:"Datos",status:"complete"},{id:"b",label:"Confirmar"}]} currentId="b"/>
    <CraftAlert title="Aviso" tone="warning"/><CraftBadge tone="success">Activo</CraftBadge><CraftEmptyState title="Sin datos"/><CraftProgress label="Carga" value={50}/><CraftSkeleton lines={2}/><CraftSpinner label="Cargando"/><CraftToast items={[]} onDismiss={()=>{}}/>
    <CraftDialog open={false} onOpenChange={()=>{}} title="Detalle">Contenido</CraftDialog><CraftConfirmDialog open={false} onOpenChange={()=>{}} title="Eliminar" description="Confirmación" onConfirm={()=>{}}/><CraftDrawer open={false} onOpenChange={()=>{}} title="Panel">Contenido</CraftDrawer><CraftPopover label="Información" title="Detalle">Contenido</CraftPopover><CraftTooltip content="Ayuda"><CraftButton>Ayuda</CraftButton></CraftTooltip>
    <CraftDataTable label="Avanzada" rows={[{id:"a",name:"Ana"}]} columns={[{id:"name",label:"Nombre",render:r=>r.name,searchText:r=>r.name}]} searchable selectionMode="multiple" selectedIds={["a"]} onSelectedIdsChange={()=>{}} rowActions={()=>[{id:"edit",label:"Editar"}]} onRowAction={()=>{}} filters={[{id:"name",label:"Nombre",options:[{id:"ana",label:"Ana"}],matches:(r,id)=>r.name.toLowerCase()===id}]}/>
    <CraftDataTable label="Remota" rows={[{id:"4",name:"Eva"}]} columns={cols} searchable remote={remote}/>
    <CraftList label="Lista" items={listItems} selectionMode="single"/>
    <CraftTree label="Árbol" items={treeItems} defaultExpandedIds={["r"]} selectionMode="multiple"/>
    <CraftDataTable label="Registros" rows={[{id:"1",name:"Ana"}]} columns={cols}/>
  </CraftProvider>
);
