import {useCraftI18n} from "../i18n.js";
import {ProgressBar} from "react-aria-components";
import {cva} from "class-variance-authority";

interface LoadingBase {id?:string;className?:string;}
export interface CraftSpinnerProps extends LoadingBase {
  label:string;
  size?:"small"|"medium"|"large";
  showLabel?:boolean;
}
const spinnerStyle=cva("craft-spinner-ring",{variants:{size:{small:"craft-spinner-small",medium:"craft-spinner-medium",large:"craft-spinner-large"}},defaultVariants:{size:"medium"}});
export function CraftSpinner({label,size,showLabel=true,id,className}:CraftSpinnerProps) {
  return <span id={id} role="status" className={"craft-spinner"+(className?" "+className:"")}>
    <span aria-hidden="true" className={spinnerStyle({size})}/>
    <span className={showLabel?undefined:"craft-nav-sr-only"}>{label}</span>
  </span>;
}

export interface CraftProgressProps extends LoadingBase {
  label:string;
  /** Omit the value for indeterminate progress. */
  value?:number;
  min?:number;
  max?:number;
  showValue?:boolean;
}
export function CraftProgress({label,value,min=0,max=100,showValue=true,id,className}:CraftProgressProps) {
  const {t}=useCraftI18n();
  // Avoid invalid, degenerate or overflowing ranges before passing the values to React Aria.
  const valid=Number.isFinite(min)&&Number.isFinite(max)&&max>min&&Number.isFinite(max-min);
  const low=valid?min:0,high=valid?max:100;
  const indeterminate=value===undefined||!Number.isFinite(value);
  const current=indeterminate?undefined:Math.min(high,Math.max(low,value!));
  return <ProgressBar id={id} aria-label={label} minValue={low} maxValue={high} value={current}
    isIndeterminate={indeterminate} className={"craft-progress"+(className?" "+className:"")}>
    {({percentage,valueText})=><>
      <div className="craft-progress-heading"><span>{label}</span>{showValue&&<span>{indeterminate?t("inProgress"):valueText}</span>}</div>
      <div className="craft-progress-track" aria-hidden="true">
        <div className="craft-progress-fill" style={indeterminate?undefined:{inlineSize:(percentage??0)+"%"}}/>
      </div>
    </>}
  </ProgressBar>;
}

export interface CraftSkeletonProps extends LoadingBase {
  shape?:"text"|"block"|"circle";
  /** CSS dimensions, using a number for pixels or a CSS length. */
  width?:number|string;
  height?:number|string;
  lines?:number;
  animated?:boolean;
}
/** Purely decorative; put aria-busy on the consumer's region and provide a loading label. */
export function CraftSkeleton({shape="text",width,height,lines=1,animated=true,id,className}:CraftSkeletonProps) {
  const count=shape==="text"&&Number.isFinite(lines)?Math.min(20,Math.max(1,Math.floor(lines))):1;
  return <div id={id} aria-hidden="true" data-shape={shape} data-animated={animated?"true":undefined}
    className={"craft-skeleton"+(className?" "+className:"")} style={{inlineSize:width??(shape==="circle"?height??"3rem":undefined)}}>
    {Array.from({length:count},(_,i)=><span key={i} className="craft-skeleton-part"
      style={shape==="circle"?{aspectRatio:"1"}:{blockSize:height}}/>)}
  </div>;
}
