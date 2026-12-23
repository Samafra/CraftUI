import {useCraftI18n} from "../i18n.js";
import {useId} from "react";
import {Label,Slider,SliderFill,SliderOutput,SliderThumb,SliderTrack} from "react-aria-components";

interface CraftSliderBaseProps {
  label:string;
  name?:string;
  id?:string;
  className?:string;
  description?:string;
  /** Business error displayed and announced. Validate it in the parent form. */
  error?:string;
  disabled?:boolean;
  min?:number;
  max?:number;
  step?:number;
  formatOptions?:Intl.NumberFormatOptions;
}
export type CraftSliderRange=readonly [number,number];
export type CraftSliderProps=CraftSliderBaseProps & (
  {range?:false;value:number;onChange:(value:number)=>void;onChangeEnd?:(value:number)=>void} |
  {range:true;value:CraftSliderRange;onChange:(value:CraftSliderRange)=>void;onChangeEnd?:(value:CraftSliderRange)=>void;
    startLabel?:string;endLabel?:string;startName?:string;endName?:string}
);

/** A controlled, always-valued slider. React Aria owns the drag/keyboard semantics. */
export function CraftSlider(props:CraftSliderProps) {
  const {t}=useCraftI18n();
  const {min=0,max=100,step=1,disabled,label,id,className,description,error,name,formatOptions}=props;
  const helpId=useId(),errorId=useId();
  const describedBy=[description?helpId:undefined,error?errorId:undefined].filter(Boolean).join(" ")||undefined;
  const values=props.range?[...props.value]:[props.value];
  function change(values:number[],end:boolean) {
    if(props.range) {
      const pair:CraftSliderRange=[values[0],values[1]];
      if(end) props.onChangeEnd?.(pair); else props.onChange(pair);
    } else {
      if(end) props.onChangeEnd?.(values[0]); else props.onChange(values[0]);
    }
  }
  return <Slider<number[]> id={id} className={"craft-field craft-slider"+(className?" "+className:"")}
    minValue={min} maxValue={max} step={step} value={values} isDisabled={disabled}
    formatOptions={formatOptions} onChange={v=>change(v,false)} onChangeEnd={v=>change(v,true)}
    data-invalid={error?true:undefined}>
    <div className="craft-slider-heading"><Label className="craft-label">{label}</Label>
      <SliderOutput className="craft-slider-output">{({state})=>state.values.map((_,i)=>state.getThumbValueLabel(i)).join(" – ")}</SliderOutput>
    </div>
    <div className="craft-slider-inset">
      <SliderTrack className="craft-slider-track">
        <SliderFill offset={min} className="craft-slider-fill" style={{height:8,top:"50%",transform:"translateY(-50%)"}}/>
        <SliderThumb index={0} className="craft-slider-thumb" aria-describedby={describedBy} isInvalid={Boolean(error)}
          aria-label={props.range?props.startLabel??t("minimum"):undefined}
          name={props.range?props.startName??(name?name+".min":undefined):name}/>
        {props.range && <SliderThumb index={1} className="craft-slider-thumb"
          aria-label={props.endLabel??t("maximum")} aria-describedby={describedBy} isInvalid={Boolean(error)}
          name={props.endName??(name?name+".max":undefined)}/>}
      </SliderTrack>
    </div>
    {description && <span id={helpId} className="craft-description">{description}</span>}
    {error && <span id={errorId} className="craft-error">{error}</span>}
  </Slider>;
}
