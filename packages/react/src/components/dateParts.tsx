import {useCraftI18n} from "../i18n.js";
import {Button,Calendar,CalendarCell,CalendarGrid,DateInput,DateSegment,Dialog,Heading,Popover,RangeCalendar} from "react-aria-components";
import {parseDate} from "@internationalized/date";
import {CraftIcon} from "@craftui/icons";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftCalendarProps extends CraftFieldProps {
  /** Inclusive ISO Gregorian limits (YYYY-MM-DD). */
  minValue?:string;
  maxValue?:string;
  /** Initial calendar month when empty; does not select a date. */
  placeholderValue?:string;
  unavailableDates?:readonly string[];
  firstDayOfWeek?:"sun"|"mon"|"tue"|"wed"|"thu"|"fri"|"sat";
  calendarLabel?:string;
}
export function calendarProps({minValue,maxValue,placeholderValue,unavailableDates,firstDayOfWeek}:CraftCalendarProps) {
  const unavailable=new Set(unavailableDates);
  return {minValue:minValue?parseDate(minValue):undefined,maxValue:maxValue?parseDate(maxValue):undefined,
    placeholderValue:placeholderValue?parseDate(placeholderValue):undefined,
    firstDayOfWeek,isDateUnavailable:(date:{toString():string})=>unavailable.has(date.toString()),granularity:"day" as const};
}
export function DateSegments({slot,control=false}:{slot?:"start"|"end";control?:boolean}) {
  return <DateInput slot={slot} className={"craft-date-input"+(control?" craft-control":"")}>
    {segment=><DateSegment segment={segment} className="craft-segment"/>}
  </DateInput>;
}
export function CalendarTrigger({label:customLabel}:{label?:string}) {
  const {t}=useCraftI18n();
  const label=customLabel??t("calendarOpen");
  return <Button className="craft-icon-button" aria-label={label}><CraftIcon name="calendar" size={18}/></Button>;
}
function CalendarContent() {
  const {t}=useCraftI18n();
  return <>
    <header className="craft-calendar-header">
      <Button slot="previous" className="craft-icon-button" aria-label={t("previousMonth")}><CraftIcon name="chevron-left" size={18}/></Button>
      <Heading className="craft-calendar-title"/>
      <Button slot="next" className="craft-icon-button" aria-label={t("nextMonth")}><CraftIcon name="chevron-right" size={18}/></Button>
    </header>
    <CalendarGrid className="craft-calendar-grid">{date=><CalendarCell date={date} className="craft-calendar-cell"/>}</CalendarGrid>
  </>;
}
/** One calendar month at a time: fits narrow layouts and retains React Aria keyboard navigation. */
export function CalendarPopup({range=false}:{range?:boolean}) {
  const {locale}=useCraftI18n();
  return <Popover lang={locale} className="craft-popover craft-calendar-popover">
    <Dialog className="craft-calendar-dialog">
      {range?<RangeCalendar><CalendarContent/></RangeCalendar>:<Calendar><CalendarContent/></Calendar>}
    </Dialog>
  </Popover>;
}
