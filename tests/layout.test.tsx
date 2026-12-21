import {afterEach, describe, expect, it} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import {CraftContainer,CraftGrid,CraftGridItem,CraftStack,CraftSpacer,CraftDivider,CraftPanel,craftBreakpoints} from "@craftui/react";

afterEach(cleanup);
const variable = (el:HTMLElement,name:string,bp="base")=>el.style.getPropertyValue(`--craft-layout-${name}-${bp}`);

describe("Componentes públicos de layout",()=>{
  it("Container es fluido, centrado y hereda tamaños por breakpoint",()=>{
    render(<CraftContainer as="main" size={{base:"full",lg:"md"}} padding={{base:0,sm:3}} className="custom" aria-label="Contenido">Texto</CraftContainer>);
    const content=screen.getByRole("main",{name:"Contenido"});
    expect(content.classList.contains("custom")).toBe(true);
    expect(content.dataset.centered).toBe("true");
    expect(variable(content,"container-width","md")).toBe("none");
    expect(variable(content,"container-width","xl")).toBe("48rem");
    expect(variable(content,"container-padding")).toBe("0px");
    expect(variable(content,"container-padding","xl")).toBe("var(--craft-space-3)");
    expect(craftBreakpoints).toEqual({base:0,sm:640,md:768,lg:1024,xl:1280});
  });
  it("Grid separa gaps y limita span y posición a las pistas activas",()=>{
    render(<CraftGrid data-testid="grid" columns={{base:1,md:4}} gap={{base:2,md:4}} columnGap={{lg:6}}>
      <CraftGridItem data-testid="item" span={6} start={{base:3,md:2}} rowSpan={{md:2}}>A</CraftGridItem>
      <CraftGridItem data-testid="full" span="full">B</CraftGridItem>
    </CraftGrid>);
    const grid=screen.getByTestId("grid"), item=screen.getByTestId("item");
    expect(variable(grid,"grid-columns","md")).toBe("4");
    expect(variable(grid,"grid-row-gap","lg")).toBe("var(--craft-space-4)");
    expect(variable(grid,"grid-column-gap")).toBe("var(--craft-space-2)");
    expect(variable(grid,"grid-column-gap","md")).toBe("var(--craft-space-4)");
    expect(variable(grid,"grid-column-gap","lg")).toBe("var(--craft-space-6)");
    expect(variable(item,"grid-placement")).toBe("1 / span 1");
    expect(variable(item,"grid-placement","md")).toBe("2 / span 3");
    expect(variable(item,"grid-row-span","xl")).toBe("span 2");
    expect(variable(screen.getByTestId("full"),"grid-placement","xl")).toBe("1 / -1");
  });
  it("GridItem respeta la cuadrícula anidada más cercana",()=>{
    render(<CraftGrid columns={12}><CraftGridItem span={6}><CraftGrid columns={2}>
      <CraftGridItem data-testid="nested" span={9}>Anidado</CraftGridItem>
    </CraftGrid></CraftGridItem></CraftGrid>);
    expect(variable(screen.getByTestId("nested"),"grid-placement","xl")).toBe("auto / span 2");
  });
  it("Stack mantiene orden DOM y opciones responsive sin listeners de ventana",()=>{
    render(<CraftStack data-testid="stack" direction={{base:"column",md:"row"}} align={{md:"center"}} justify="between" wrap={{lg:true}} gap={{base:0,lg:4}}>
      <span>Primero</span><span>Segundo</span>
    </CraftStack>);
    const el=screen.getByTestId("stack");
    expect(el.textContent).toBe("PrimeroSegundo");
    expect(variable(el,"stack-direction")).toBe("column");
    expect(variable(el,"stack-direction","md")).toBe("row");
    expect(variable(el,"stack-align","sm")).toBe("stretch");
    expect(variable(el,"stack-align","xl")).toBe("center");
    expect(variable(el,"stack-wrap","md")).toBe("nowrap");
    expect(variable(el,"stack-wrap","xl")).toBe("wrap");
    expect(variable(el,"stack-gap","md")).toBe("0px");
  });
  it("Spacer no se expone a tecnologías asistivas y admite hueco o crecimiento",()=>{
    const {container}=render(<><CraftSpacer size={{base:2,md:8}} axis="both"/><CraftSpacer grow axis="inline"/></>);
    const [fixed,grow]=Array.from(container.querySelectorAll<HTMLElement>(".craft-spacer"));
    expect(fixed.getAttribute("aria-hidden")).toBe("true");
    expect(fixed.dataset.axis).toBe("both");
    expect(variable(fixed,"spacer-size","md")).toBe("var(--craft-space-8)");
    expect(grow.dataset.grow).toBe("true");
    expect(grow.tabIndex).toBe(-1);
  });
  it("Divider distingue la semántica y la orientación del uso decorativo",()=>{
    const {container}=render(<><CraftDivider/><CraftDivider orientation="vertical" spacing={2}/><CraftDivider decorative/></>);
    const [horizontal,vertical]=screen.getAllByRole("separator");
    expect(horizontal.getAttribute("aria-orientation")).toBe("horizontal");
    expect(vertical.getAttribute("aria-orientation")).toBe("vertical");
    expect(variable(vertical,"divider-space")).toBe("var(--craft-space-2)");
    expect(container.querySelectorAll(".craft-divider")).toHaveLength(3);
  });
  it("Panel tiene encabezado real, regiones opcionales y nombres únicos",()=>{
    render(<><CraftPanel as="section" heading="Ficha" headingLevel={3} description="Detalles" actions={<button>Editar</button>} footer="Pie" variant="soft">Cuerpo</CraftPanel>
      <CraftPanel as="section" heading="Otra ficha">Otro</CraftPanel><CraftPanel heading="Sólo visual">Contenido</CraftPanel></>);
    const region=screen.getByRole("region",{name:"Ficha"});
    expect(region.dataset.variant).toBe("soft");
    expect(screen.getByRole("heading",{name:"Ficha",level:3}).id).toBe(region.getAttribute("aria-labelledby"));
    expect(screen.getByRole("button",{name:"Editar"})).toBeTruthy();
    expect(region.textContent).toContain("CuerpoPie");
    expect(screen.getByRole("region",{name:"Otra ficha"}).getAttribute("aria-labelledby")).not.toBe(region.getAttribute("aria-labelledby"));
    expect(screen.queryByRole("region",{name:"Sólo visual"})).toBeNull();
  });
});
