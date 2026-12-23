import {useCraftI18n} from "../i18n.js";
import {DateRangePicker,Group} from "react-aria-components";
import {parseDate} from "@internationalized/date";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {CalendarPopup,CalendarTrigger,DateSegments,calendarProps} from "./dateParts.js";
import type {CraftCalendarProps} from "./dateParts.js";

/** Both endpoints inclusive and represented in ISO YYYY-MM-DD. */
export interface CraftDateRange {start:string;end:string}
export interface CraftDateRangePickerProps extends CraftCalendarProps {
  value:CraftDateRange|null;
  onChange:(value:CraftDateRange|null)=>void;
  /** Override the default name.start and name.end form keys. */
  startName?:string;
  endName?:string;
}

export function CraftDateRangePicker(props:CraftDateRangePickerProps) {
  const {t}=useCraftI18n();
  const {name,...semantic}=fieldProps(props);
  const {value,onChange}=props;
  return <DateRangePicker {...semantic} {...calendarProps(props)}
    startName={props.startName??(name?name+".start":undefined)}
    endName={props.endName??(name?name+".end":undefined)}
    value={value?{start:parseDate(value.start),end:parseDate(value.end)}:null}
    onChange={range=>onChange(range?{start:range.start.toString(),end:range.end.toString()}:null)}>
    <FieldLabel label={props.label} required={props.required}/>
    <Group className="craft-control craft-date-group craft-date-range-group">
      <div className="craft-date-range-values">
        <DateSegments slot="start"/>
        <span aria-hidden="true">–</span>
        <DateSegments slot="end"/>
      </div>
      <CalendarTrigger label={props.calendarLabel??t("calendarRangeOpen")}/>
    </Group>
    <CalendarPopup range/>
    <FieldMessages description={props.description} error={props.error}/>
  </DateRangePicker>;
}
