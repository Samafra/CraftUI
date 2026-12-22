import {TimeField} from "react-aria-components";
import {parseTime} from "@internationalized/date";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {DateSegments} from "./dateParts.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftTimeFieldProps extends CraftFieldProps {
  /** Local wall-clock time HH:mm:ss, no date or time zone. For minute precision use seconds 00. */
  value:string|null;
  onChange:(value:string|null)=>void;
  minValue?:string;
  maxValue?:string;
  granularity?:"minute"|"second";
  /** Display only: output remains in 24-hour ISO format. */
  hourCycle?:12|24;
}
export function CraftTimeField(props:CraftTimeFieldProps) {
  const {value,onChange,minValue,maxValue,granularity="minute",hourCycle}=props;
  return <TimeField {...fieldProps(props)} value={value?parseTime(value):null}
    onChange={time=>onChange(time?time.toString():null)}
    minValue={minValue?parseTime(minValue):undefined} maxValue={maxValue?parseTime(maxValue):undefined}
    granularity={granularity} hourCycle={hourCycle}>
    <FieldLabel label={props.label} required={props.required}/>
    <DateSegments control/>
    <FieldMessages description={props.description} error={props.error}/>
  </TimeField>;
}
