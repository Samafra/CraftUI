import {afterEach, describe, expect, it} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import {craftTokens, craftDarkTokens, craftIconSizes} from "@craftui/tokens";
import type {CraftTokenMap, CraftTokenName} from "@craftui/tokens";
import {applyCraftTheme, craftLightTheme, craftDarkTheme, isCraftThemeMode} from "@craftui/theme";
import {CraftIcon, craftIconNames} from "@craftui/icons";

afterEach(()=>{cleanup(); document.documentElement.removeAttribute("data-craft-theme");});

function luminance(hex:string) {
  const values = hex.slice(1).match(/.{2}/g)!.map(x=>parseInt(x,16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return values[0]*.2126 + values[1]*.7152 + values[2]*.0722;
}
function contrast(a:string,b:string) {
  const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x);
  return (hi+.05)/(lo+.05);
}
const pairs: [CraftTokenName,CraftTokenName,number][] = [
  ["--craft-color-ink","--craft-color-page",4.5],
  ["--craft-color-ink","--craft-color-surface",4.5],
  ["--craft-color-muted","--craft-color-surface",4.5],
  ["--craft-color-muted","--craft-color-page",4.5],
  ["--craft-color-muted","--craft-color-soft",4.5],
  ["--craft-color-accent","--craft-color-surface",4.5],
  ["--craft-color-on-primary","--craft-color-primary",4.5],
  ["--craft-color-on-primary","--craft-color-primary-hover",4.5],
  ["--craft-color-on-danger","--craft-color-danger",4.5],
  ["--craft-color-on-danger","--craft-color-danger-hover",4.5],
  ["--craft-color-error","--craft-color-surface",4.5],
  ["--craft-color-disabled-ink","--craft-color-disabled-bg",4.5],
  ["--craft-color-ink","--craft-color-selected",4.5],
  ["--craft-color-ink","--craft-color-soft",4.5],
  ["--craft-color-success","--craft-color-success-bg",4.5],
  ["--craft-color-warning","--craft-color-warning-bg",4.5],
  ["--craft-color-info","--craft-color-info-bg",4.5],
  ["--craft-color-sidebar-muted","--craft-color-sidebar",4.5],
  ["--craft-color-sidebar-ink","--craft-color-sidebar-hover",4.5],
  ["--craft-color-line","--craft-color-surface",3],
  ["--craft-color-focus","--craft-color-surface",3],
  ["--craft-color-focus","--craft-color-page",3],
];
describe("Sistema de diseño",()=>{
  it("mantiene los contratos y la paridad de tokens",()=>{
    expect(craftLightTheme).toEqual(craftTokens);
    expect(craftDarkTheme).toEqual(craftDarkTokens);
    expect(Object.keys(craftDarkTokens).sort()).toEqual(Object.keys(craftTokens).sort());
    expect(craftDarkTokens["--craft-font-family"]).toBe(craftTokens["--craft-font-family"]);
  });
  it.each([["claro",craftTokens],["oscuro",craftDarkTokens]] as [string,CraftTokenMap][])("cumple los contrastes definidos en tema %s",(_name,tokens)=>{
    for (const [fg,bg,min] of pairs)
      expect(contrast(tokens[fg],tokens[bg]),`${fg} / ${bg}`).toBeGreaterThanOrEqual(min);
  });
  it("aplica las tres preferencias sin cambiar estilos del anfitrión",()=>{
    for(const mode of ["light","dark","system"] as const) {
      expect(isCraftThemeMode(mode)).toBe(true);
      applyCraftTheme(mode);
      expect(document.documentElement.getAttribute("data-craft-theme")).toBe(mode);
    }
    expect(isCraftThemeMode("unknown")).toBe(false);
    expect(document.documentElement.style.length).toBe(0);
  });
  it("registra iconos únicos, tamaños y semántica accesible",()=>{
    expect(new Set(craftIconNames).size).toBe(craftIconNames.length);
    const {container}=render(<><CraftIcon name="moon" size="large" label="Oscuro"/><CraftIcon name="add" size={18}/></>);
    expect(screen.getByRole("img",{name:"Oscuro"}).getAttribute("width")).toBe(String(craftIconSizes.large));
    expect(container.querySelector('svg[aria-hidden="true"]')?.getAttribute("width")).toBe("18");
  });
});
