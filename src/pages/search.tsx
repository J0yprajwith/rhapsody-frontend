import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import ProductCard from "../components/ProductCard";
import Sheet from "../components/Sheet";
import { CardSkeletons, EmptyState, ErrorState } from "../components/States";
import { useTitle } from "../hooks/useTitle";
import { money, plural, title } from "../lib/format";
import { useCategoriesQuery, useSearchProductsQuery } from "../redux/api";

const PRICES = [100, 250, 500, 1000];

type FilterProps = {
  open: boolean;
  onClose: () => void;
  max: string;
  inStock: boolean;
  onApply: (max: string, inStock: boolean) => void;
};

const Filters = ({ open, onClose, max, inStock, onApply }: FilterProps) => {
  const [draft, setDraft] = useState({ max, inStock });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <>
          <button
            type="button"
            className="button button-large"
            onClick={() => setDraft({ max: "", inStock: false })}
          >
            Clear
          </button>
          <button
            type="button"
            className="button button-primary button-large"
            onClick={() => onApply(draft.max, draft.inStock)}
          >
            Show products
          </button>
        </>
      }
    >
      <fieldset className="filter-group">
        <legend>Price</legend>
        <div className="chips">
          {["", ...PRICES.map(String)].map((value) => (
            <label key={value} className="chip">
              <input
                type="radio"
                name="max"
                checked={draft.max === value}
                onChange={() => setDraft({ ...draft, max: value })}
              />
              {value ? `Up to ${money(Number(value))}` : "Any price"}
            </label>
          ))}
        </div>
        <label className="price-field">
          Or type the most you want to pay
          <span>
            ₹
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={draft.max}
              onChange={(event) => setDraft({ ...draft, max: event.target.value })}
            />
          </span>
        </label>
      </fieldset>
      <fieldset className="filter-group">
        <legend>Availability</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={draft.inStock}
            onChange={(event) => setDraft({ ...draft, inStock: event.target.checked })}
          />
          Hide sold-out products
        </label>
      </fieldset>
    </Sheet>
  );
};

/** Everything lives in the address, so Back, refresh and shared links all work. */
const Search = () => {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const max = params.get("max") ?? "";
  const sort = params.get("sort") ?? "";
  const inStock = params.get("stock") === "in";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { data: categories } = useCategoriesQuery();
  const { data, isLoading, isFetching, isError, error, refetch } = useSearchProductsQuery({
    search,
    category,
    price: Number(max) || undefined,
    sort,
    inStock,
    page,
  });

  const heading = search
    ? `Results for “${search}”`
    : category
      ? title(category)
      : "All products";
  useTitle(heading);

  /** Any change but the page itself goes back to page one. */
  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes))
      if (value) next.set(key, value);
      else next.delete(key);
    setParams(next, { preventScrollReset: true });
  };

  const goTo = (next: number) => {
    update({ page: next > 1 ? String(next) : "" });
    window.scrollTo({ top: 0 });
  };

  const active: { label: string; clear: Record<string, string> }[] = [
    ...(search ? [{ label: `“${search}”`, clear: { q: "" } }] : []),
    ...(max ? [{ label: `Up to ${money(Number(max))}`, clear: { max: "" } }] : []),
    ...(inStock ? [{ label: "In stock", clear: { stock: "" } }] : []),
  ];

  return (
    <div className="search-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{category ? title(category) : "All products"}</span>
      </nav>
      <h1>{heading}</h1>

      {categories && (
        <div className="chips chips-scroll" role="group" aria-label="Category">
          <button
            type="button"
            className="chip"
            aria-pressed={!category}
            onClick={() => update({ category: "" })}
          >
            All
          </button>
          {categories.map(({ name, count }) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={category === name}
              onClick={() => update({ category: name })}
            >
              {title(name)} <small>{count}</small>
            </button>
          ))}
        </div>
      )}

      <div className="toolbar">
        <button type="button" className="button" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal aria-hidden="true" /> Filters
        </button>
        <p role="status">{data ? plural(data.total, "product") : ""}</p>
        <label className="sort">
          <span>Sort</span>
          <select value={sort} onChange={(event) => update({ sort: event.target.value })}>
            <option value="">Newest first</option>
            <option value="asc">Price: low to high</option>
            <option value="dsc">Price: high to low</option>
          </select>
        </label>
      </div>

      {active.length > 0 && (
        <div className="chips">
          {active.map(({ label, clear }) => (
            <button
              key={label}
              type="button"
              className="chip chip-remove"
              onClick={() => update(clear)}
              aria-label={`Remove filter ${label}`}
            >
              {label} <X aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* The key gives the drawer a fresh draft each time it opens. */}
      <Filters
        key={String(filtersOpen)}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        max={max}
        inStock={inStock}
        onApply={(nextMax, nextInStock) => {
          update({ max: Number(nextMax) > 0 ? nextMax : "", stock: nextInStock ? "in" : "" });
          setFiltersOpen(false);
        }}
      />

      {isLoading ? (
        <CardSkeletons count={12} />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} inPage />
      ) : data?.products.length ? (
        <section aria-label="Products">
          <h2 className="visually-hidden">Products</h2>
          <div className={`product-grid ${isFetching ? "is-updating" : ""}`}>
            {data.products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          inPage
          image="/products/coconut-water.svg"
          title="Nothing matches that"
          action={
            <Link to="/search" className="button button-primary">
              See all products
            </Link>
          }
        >
          Try a shorter word, another category or a higher price.
        </EmptyState>
      )}

      {data && data.totalPage > 1 && (
        <nav className="pages" aria-label="Pages">
          <button type="button" className="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>
            <ChevronLeft aria-hidden="true" /> Previous
          </button>
          <span>
            Page {page} of {data.totalPage}
          </span>
          <button
            type="button"
            className="button"
            disabled={page >= data.totalPage}
            onClick={() => goTo(page + 1)}
          >
            Next <ChevronRight aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default Search;
