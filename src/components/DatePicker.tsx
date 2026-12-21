import { Button, Calendar, CalendarCell, CalendarGrid, DateInput, DatePicker, DateSegment, Dialog, Group, Heading, Label, Popover } from "react-aria-components";
import { parseDate } from "@internationalized/date";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

export interface CraftDatePickerProps {
  label: string;
  /** Date without a time zone. Use ISO YYYY-MM-DD or null, never a JS Date. */
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

export function CraftDatePicker({ label, value, onChange, disabled }: CraftDatePickerProps) {
  return (
    <DatePicker className="craft-field" value={value ? parseDate(value) : null}
      onChange={(date) => onChange(date ? date.toString() : null)} isDisabled={disabled}>
      <Label className="craft-label">{label}</Label>
      <Group className="craft-control craft-date-group">
        <DateInput className="craft-date-input">{(segment) => <DateSegment segment={segment} className="craft-segment"/>}</DateInput>
        <Button className="craft-icon-button" aria-label="Abrir calendario"><CalendarDays size={18} aria-hidden="true"/></Button>
      </Group>
      <Popover className="craft-popover craft-calendar-popover">
        <Dialog className="craft-calendar-dialog">
          <Calendar>
            <header className="craft-calendar-header">
              <Button slot="previous" className="craft-icon-button" aria-label="Mes anterior"><ChevronLeft size={18} aria-hidden="true"/></Button>
              <Heading className="craft-calendar-title"/>
              <Button slot="next" className="craft-icon-button" aria-label="Mes siguiente"><ChevronRight size={18} aria-hidden="true"/></Button>
            </header>
            <CalendarGrid className="craft-calendar-grid">{(date) => <CalendarCell date={date} className="craft-calendar-cell"/>}</CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  );
}
