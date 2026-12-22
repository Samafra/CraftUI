import {DatePicker,Group} from "react-aria-components";
import {parseDate} from "@internationalized/date";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {CalendarPopup,CalendarTrigger,DateSegments,calendarProps} from "./dateParts.js";
import type {CraftCalendarProps} from "./dateParts.js";

export interface CraftDatePickerProps extends CraftCalendarProps {
  /** Date without a time zone. Use ISO YYYY-MM-DD or null, never a JS Date. */
  value:string|null;
  onChange:(value:string|null)=>void;
}

export function CraftDatePicker(props:CraftDatePickerProps) {
  return <DatePicker {...fieldProps(props)} {...calendarProps(props)}
    value={props.value?parseDate(props.value):null}
    onChange={date=>props.onChange(date?date.toString():null)}>
    <FieldLabel label={props.label} required={props.required}/>
    <Group className="craft-control craft-date-group">
      <DateSegments/>
      <CalendarTrigger label={props.calendarLabel}/>
    </Group>
    <CalendarPopup/>
    <FieldMessages description={props.description} error={props.error}/>
  </DatePicker>;
}
