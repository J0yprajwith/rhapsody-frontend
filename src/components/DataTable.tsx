import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { plural } from "../lib/format";

export type Column<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Leave out for columns that make no sense to sort, such as buttons. */
  sortBy?: (row: Row) => string | number;
  numeric?: boolean;
};

type Props<Row> = {
  rows: Row[];
  columns: Column<Row>[];
  rowKey: (row: Row) => string;
  searchText: (row: Row) => string;
  noun: string;
  empty: string;
};

const PAGE_SIZE = 10;

const DataTable = <Row,>({ rows, columns, rowKey, searchText, noun, empty }: Props<Row>) => {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ column: number; down: boolean } | null>(null);
  const [page, setPage] = useState(0);

  const needle = query.trim().toLowerCase();
  const found = needle
    ? rows.filter((row) => searchText(row).toLowerCase().includes(needle))
    : rows;
  const sortBy = sort && columns[sort.column].sortBy;
  const sorted = sortBy
    ? [...found].sort((a, b) => {
        const [x, y] = [sortBy(a), sortBy(b)];
        const order = typeof x === "number" ? x - Number(y) : x.localeCompare(String(y));
        return sort.down ? -order : order;
      })
    : found;

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  return (
    <div className="data-table">
      <div className="table-tools">
        <label className="search-box">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            placeholder={`Search ${noun}s`}
            aria-label={`Search ${noun}s`}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
        <p role="status">{plural(sorted.length, noun)}</p>
      </div>

      {visible.length === 0 ? (
        <p className="table-empty">{needle ? `No ${noun} matches “${query}”.` : empty}</p>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map(({ header, sortBy: sortable, numeric }, index) => {
                const active = sort?.column === index;
                return (
                  <th
                    key={header}
                    scope="col"
                    className={numeric ? "is-numeric" : ""}
                    aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSort({ column: index, down: active ? !sort.down : Boolean(numeric) })
                        }
                      >
                        {header}
                        {active && (sort.down ? <ArrowDown /> : <ArrowUp />)}
                      </button>
                    ) : (
                      header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map(({ header, cell, numeric }) => (
                  <td key={header} data-label={header} className={numeric ? "is-numeric" : ""}>
                    {cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <nav className="pages" aria-label={`Pages of ${noun}s`}>
          <button
            type="button"
            className="button button-small"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft aria-hidden="true" /> Previous
          </button>
          <span>
            Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            className="button button-small"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Next <ChevronRight aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default DataTable;
