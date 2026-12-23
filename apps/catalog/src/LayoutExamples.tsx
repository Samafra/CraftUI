import {useState} from "react";
import {CraftButton, CraftContainer, CraftDivider, CraftGrid, CraftGridItem, CraftPanel, CraftSpacer, CraftStack} from "@craftui/react";
import {CraftIcon} from "@craftui/icons";

const summary = [
  {heading:"Registros",value:"128",detail:"Clientes de ejemplo",icon:"layers"},
  {heading:"Activos",value:"96",detail:"Estado operativo",icon:"check-circle"},
  {heading:"Pendientes",value:"12",detail:"Por revisar",icon:"warning"},
] as const;

/** The example itself uses public primitives, not CSS replicas of their layout. */
export function LayoutExamples() {
  const [detail,setDetail] = useState(false);
  return <section id="layout" tabIndex={-1} className="demo-card">
    <h2>Distribución y layout</h2>
    <p>Contenedores, cuadrículas, pilas, separadores y paneles adaptables al ancho de la pantalla.</p>
    <CraftContainer size="full" padding={0}>
      <CraftPanel as="section" heading="Distribución adaptable" headingLevel={3}
        description="Una columna en móvil, dos en tablet y doce pistas en escritorio." variant="outline" padding={{base:3,md:4}}>
        <CraftGrid id="layout-grid" columns={{base:1,sm:2,lg:12}} gap={{base:3,lg:4}}>
          {summary.map(item=><CraftGridItem key={item.heading} span={{base:1,lg:4}}>
            <CraftPanel heading={item.heading} headingLevel={4} variant="soft" padding={4} gap={2}>
              <CraftStack direction="row" align="center" justify="between">
                <strong className="layout-stat">{item.value}</strong>
                <CraftIcon name={item.icon} size="large"/>
              </CraftStack>
              <span className="layout-secondary">{item.detail}</span>
            </CraftPanel>
          </CraftGridItem>)}
          <CraftGridItem id="layout-wide-item" span={{base:"full",lg:8}}>
            <CraftPanel heading="Detalle de actividad" headingLevel={4} padding={4}
              actions={<CraftButton size="small" variant="secondary" onPress={()=>setDetail(value=>!value)}>{detail?"Ocultar":"Ver detalle"}</CraftButton>}
              footer={<span className="layout-secondary">Datos de demostración, sin conexión a servicios.</span>}>
              <CraftStack gap={2}>
                <span>Consulta de clientes</span>
                <CraftDivider decorative/>
                <span>Actualización de registros</span>
                {detail && <span className="layout-secondary">Se muestran las operaciones disponibles en el ejemplo.</span>}
              </CraftStack>
            </CraftPanel>
          </CraftGridItem>
          <CraftGridItem span={{base:"full",lg:4}}>
            <CraftPanel heading="Estado general" headingLevel={4} padding={4}>
              <CraftStack direction="row" align="center" gap={2}>
                <CraftIcon name="check-circle" size="small"/>
                <span>Disponible</span>
                <CraftSpacer grow axis="inline"/>
                <CraftDivider orientation="vertical" decorative/>
                <span className="layout-secondary">OK</span>
              </CraftStack>
              <CraftSpacer size={4}/>
              <CraftStack id="layout-responsive-stack" direction={{base:"column",md:"row"}} align={{base:"start",md:"center"}} gap={2}>
                <span>Canal</span><strong>Web</strong>
              </CraftStack>
            </CraftPanel>
          </CraftGridItem>
        </CraftGrid>
      </CraftPanel>
    </CraftContainer>
  </section>;
}
