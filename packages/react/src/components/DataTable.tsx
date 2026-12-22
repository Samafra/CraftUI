import { useEffect, useState } from "react";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "react-aria-components";
import type { SortDescriptor } from "react-aria-components";
import type { ReactNode } from "react";
import {CraftPagination} from "./Pagination.js";
import {paginationState,positiveInteger} from "./paginationParts.js";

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
  const [page, setPage] = useState(1);
  const size = positiveInteger(pageSize,3);
  const {current:activePage} = paginationState(rows.length,size,page);
  // Keep the stored page valid when a changed data set shrinks.
  useEffect(()=>{if(page!==activePage) setPage(activePage);},[page,activePage]);
  // Sorting must never mutate props; derive the visible page from the full list.
  const sorted = [...rows];
  const compare = columns.find((col) => col.id === sort?.column)?.compare;
  if (compare) sorted.sort((a, b) => compare(a, b) * (sort?.direction === "descending" ? -1 : 1));
  const visible = sorted.slice((activePage - 1) * size, activePage * size);

  return (
    <div className="craft-table-wrapper">
      <div className="craft-table-scroll">
        <Table aria-label={label} className="craft-table" sortDescriptor={sort}
          onSortChange={(descriptor) => { setSort(descriptor); setPage(1); }}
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
      <CraftPagination label={"Paginación de "+label} totalItems={rows.length} page={activePage}
        pageSize={size} onPageChange={setPage} variant="compact"/>
    </div>
  );
}
