import { useState } from "react";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "react-aria-components";
import type { SortDescriptor } from "react-aria-components";
import type { ReactNode } from "react";
import { CraftButton } from "./Button.js";

export interface CraftColumn<T> {
  id: string;
  label: string;
  render: (row: T) => ReactNode;
  compare?: (left: T, right: T) => number;
}

export interface CraftDataTableProps<T extends { id: string }> {
  label: string;
  rows: readonly T[];
  columns: readonly CraftColumn<T>[];
  pageSize?: number;
  selectedId?: string | null;
  onSelectionChange?: (id: string | null) => void;
}

export function CraftDataTable<T extends { id: string }>({ label, rows, columns, pageSize = 3, selectedId = null, onSelectionChange }: CraftDataTableProps<T>) {
  const [sort, setSort] = useState<SortDescriptor>();
  const [page, setPage] = useState(0);
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 3;
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const activePage = Math.min(page, pageCount - 1);
  // Sorting must never mutate props; derive the visible page from the full list.
  const sorted = [...rows];
  const compare = columns.find((col) => col.id === sort?.column)?.compare;
  if (compare) sorted.sort((a, b) => compare(a, b) * (sort?.direction === "descending" ? -1 : 1));
  const visible = sorted.slice(activePage * size, (activePage + 1) * size);

  return (
    <div className="craft-table-wrapper">
      <div className="craft-table-scroll">
        <Table aria-label={label} className="craft-table" sortDescriptor={sort}
          onSortChange={(descriptor) => { setSort(descriptor); setPage(0); }}
          selectionMode={onSelectionChange ? "single" : "none"}
          selectedKeys={onSelectionChange ? (selectedId ? [selectedId] : []) : undefined}
          onSelectionChange={onSelectionChange ? (keys) => onSelectionChange(keys === "all" ? null : String([...keys][0] ?? "") || null) : undefined}>
          <TableHeader columns={columns}>
            {(col) => (
              <Column id={col.id} isRowHeader={col.id === columns[0]?.id} allowsSorting={Boolean(col.compare)} className="craft-column">
                {({sortDirection}) => <>{col.label}{sortDirection && <span aria-hidden="true"> {sortDirection === "ascending" ? "↑" : "↓"}</span>}</>}
              </Column>
            )}
          </TableHeader>
          <TableBody items={visible} renderEmptyState={() => "No hay registros."}>
            {(row) => <Row id={row.id} columns={columns} className="craft-row">{(col) => <Cell className="craft-cell">{col.render(row)}</Cell>}</Row>}
          </TableBody>
        </Table>
      </div>
      <div className="craft-pagination">
        <span aria-live="polite">{rows.length ? activePage * size + 1 : 0}–{Math.min((activePage + 1) * size, rows.length)} de {rows.length} registros</span>
        <div className="craft-pagination-actions">
          <CraftButton variant="secondary" size="small" disabled={activePage === 0} onPress={() => setPage(activePage - 1)}>Anterior</CraftButton>
          <span>Página {activePage + 1} de {pageCount}</span>
          <CraftButton variant="secondary" size="small" disabled={activePage >= pageCount - 1} onPress={() => setPage(activePage + 1)}>Siguiente</CraftButton>
        </div>
      </div>
    </div>
  );
}
