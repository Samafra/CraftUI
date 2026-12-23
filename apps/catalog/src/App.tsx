import { useEffect, useState } from "react";
import {isCraftThemeMode} from "@craftui/theme";
import {readThemePreference, updateThemePreference} from "./themePreference";
import {I18nExamples} from "./I18nExamples";
import {Foundations} from "./Foundations";
import {NavigationExamples} from "./NavigationExamples";
import {NavigationShellExamples} from "./NavigationShellExamples";
import {PaginationStepperExamples} from "./PaginationStepperExamples";
import {FeedbackExamples} from "./FeedbackExamples";
import {OverlayExamples} from "./OverlayExamples";
import {DataTableExamples} from "./DataTableExamples";
import {RemoteTableExamples} from "./RemoteTableExamples";
import {CollectionExamples} from "./CollectionExamples";
import {SelectorExamples} from "./SelectorExamples";
import {DateExamples} from "./DateExamples";
import {ComplexFormExamples} from "./ComplexFormExamples";
import {SpecializedFormExamples} from "./SpecializedFormExamples";
import {FormExamples} from "./FormExamples";
import {ActionExamples} from "./ActionExamples";
import {LayoutExamples} from "./LayoutExamples";
import { CraftIcon } from "@craftui/icons";
import { CraftButton, CraftDataTable, CraftDatePicker, CraftDialog, CraftSelect, CraftTextField } from "@craftui/react";
import type { CraftColumn } from "@craftui/react";

type Customer = { id: string; name: string; email: string; active: boolean };
const customers: Customer[] = [
  { id: "1", name: "Ana García", email: "ana@example.com", active: true },
  { id: "2", name: "Carlos López", email: "carlos@example.com", active: true },
  { id: "3", name: "Laura Martín", email: "laura@example.com", active: false },
  { id: "4", name: "David Ruiz", email: "david@example.com", active: true },
  { id: "5", name: "Marta Vidal", email: "marta@example.com", active: true },
  { id: "6", name: "Bruno Costa", email: "bruno@example.com", active: false },
];
const columns: CraftColumn<Customer>[] = [
  { id: "name", label: "Cliente", render: (r) => <strong>{r.name}</strong>, compare: (a, b) => a.name.localeCompare(b.name, "es") },
  { id: "email", label: "Correo", render: (r) => r.email },
  { id: "active", label: "Estado", render: (r) => <span className={r.active ? "status active" : "status inactive"}>{r.active ? "Activo" : "Inactivo"}</span> },
];

// Keep the sidebar in the same order as the sections in the document.
const catalogSections=[
  {id:"inicio",label:"Introducción"},{id:"acciones",label:"Acciones"},{id:"formularios",label:"Formularios"},
  {id:"datos",label:"Datos"},{id:"tabla-avanzada",label:"Tabla avanzada"},{id:"tabla-remota",label:"Tabla remota"},
  {id:"colecciones",label:"Listas y árboles"},{id:"navegacion",label:"Navegación"},{id:"menus",label:"Menús y barras"},
  {id:"paginacion-pasos",label:"Paginación y pasos"},{id:"feedback",label:"Feedback y estados"},
  {id:"overlays",label:"Diálogos y paneles"},{id:"fundamentos",label:"Fundamentos"},{id:"layout",label:"Layout"},{id:"internacionalizacion",label:"Internacionalización"},
];
const currentHash=()=>window.location.hash.slice(1)||"inicio";
export function App() {
  const [theme, setTheme] = useState(readThemePreference);
  const [currentSection,setCurrentSection]=useState(currentHash);
  useEffect(()=>{
    const sync=()=>setCurrentSection(currentHash());
    window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  const [name, setName] = useState("");
  const [type, setType] = useState<string | null>("personal");
  const [date, setDate] = useState<string | null>("2026-12-21");
  const [showError, setShowError] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="lab">
      <a className="catalog-skip-link" href="#inicio">Saltar al contenido principal</a>
      <aside className="sidebar">
        <a className="brand" href="#inicio"><CraftIcon name="layers" size={25}/> CraftUI</a>
        <p className="sidebar-subtitle">Laboratorio de componentes</p>
        <nav aria-label="Secciones">
          {catalogSections.map(section=><a key={section.id} href={"#"+section.id}
            aria-current={currentSection===section.id?"location":undefined}>{section.label}</a>)}
        </nav>
        <div className="sidebar-footer">Fase G.2 · Catálogo</div>
      </aside>

      <main id="inicio" tabIndex={-1}>
        <header className="page-heading">
          <div><h1>Biblioteca empresarial</h1><p>Componentes React e identidad visual propia.</p></div>
          <div className="theme-picker">
            <label htmlFor="theme-mode">Tema</label>
            <select id="theme-mode" value={theme} onChange={event=>{
              const mode = event.target.value;
              if (isCraftThemeMode(mode)) { setTheme(mode); updateThemePreference(mode); }
            }}>
              <option value="system">Sistema</option><option value="light">Claro</option><option value="dark">Oscuro</option>
            </select>
          </div>
        </header>
        <div className="notice"><CraftIcon name="check-circle" size={20}/><div><strong>Controles y layout, una API coherente.</strong><p>Prueba los controles con el teclado o el trackpad.</p></div></div>

        <section id="acciones" tabIndex={-1} className="demo-card">
          <h2>Acciones y diálogos</h2>
          <p>Variantes, estados y confirmación de una acción.</p>
          <div className="button-row">
            <CraftButton onPress={() => setMessage("Acción principal ejecutada.")}>Acción principal <CraftIcon name="arrow-right" size={16}/></CraftButton>
            <CraftButton variant="secondary" onPress={() => setDialog(true)}>Abrir diálogo</CraftButton>
            <CraftButton variant="danger" onPress={() => setMessage("Acción de ejemplo ejecutada.")}>Eliminar</CraftButton>
            <CraftButton disabled>Deshabilitado</CraftButton>
            <CraftButton loading loadingLabel="Guardando…">Guardar</CraftButton>
          </div>
          <p className="feedback" aria-live="polite">{message}</p>
          <ActionExamples/>
        </section>

        <section id="formularios" tabIndex={-1} className="demo-card">
          <h2>Formulario de registro</h2>
          <p>Campos tipados, selección y fecha de alta.</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            setShowError(true);
            if (name.trim()) setDialog(true);
          }} noValidate className="demo-form">
            <CraftTextField label="Nombre completo" value={name} onChange={setName}
              required error={showError && !name.trim() ? "Introduce un nombre." : undefined}
              placeholder="Ej. Ana García" />
            <CraftSelect label="Tipo de cliente" options={[{id:"personal",label:"Particular"},{id:"business",label:"Empresa"}]}
              value={type} onChange={setType}/>
            <CraftDatePicker label="Fecha de alta" value={date} onChange={setDate}/>
            <div className="form-actions"><CraftButton type="submit">Revisar datos</CraftButton></div>
          </form>
          <FormExamples/>
          <SpecializedFormExamples/>
          <SelectorExamples/>
          <DateExamples/>
          <ComplexFormExamples/>
        </section>

        <section id="datos" tabIndex={-1} className="demo-card">
          <div className="section-heading"><div><h2>Clientes de ejemplo</h2><p>Organiza, selecciona y pagina registros.</p></div><span className="tag">{customers.length} registros</span></div>
          <CraftDataTable label="Clientes" rows={customers} columns={columns} selectedId={selectedId} onSelectionChange={setSelectedId}/>
          <p className="selection" aria-live="polite">{selectedId ? "Seleccionado: " + customers.find(c => c.id === selectedId)?.name : "Ningún cliente seleccionado"}</p>
        </section>
        <DataTableExamples/>
        <RemoteTableExamples/>
        <CollectionExamples/>
        <NavigationExamples/>
        <NavigationShellExamples/>
        <PaginationStepperExamples/>
        <FeedbackExamples/>
        <OverlayExamples/>
        <Foundations/>
        <LayoutExamples/>
        <I18nExamples/>
      </main>

      <CraftDialog open={dialog} onOpenChange={setDialog} title="Confirmar registro" confirmLabel="Confirmar"
        onConfirm={() => setMessage("Confirmación registrada. No se han enviado datos a un servicio.")}>
        <p>Revisa los datos antes de continuar.</p>
        <dl><dt>Nombre</dt><dd>{name || "Sin indicar"}</dd><dt>Tipo</dt><dd>{type === "business" ? "Empresa" : "Particular"}</dd><dt>Fecha</dt><dd>{date ?? "Sin indicar"}</dd></dl>
      </CraftDialog>
    </div>
  );
}
