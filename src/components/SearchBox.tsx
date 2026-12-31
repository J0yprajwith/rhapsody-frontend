import { Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";

const SearchBox = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const current = params.get("q") ?? "";

  return (
    <form
      // Starts again from the address when the search there changes.
      key={current}
      className="search-box"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const text = String(new FormData(event.currentTarget).get("q") ?? "").trim();
        navigate(text ? `/search?q=${encodeURIComponent(text)}` : "/search");
      }}
    >
      <Search aria-hidden="true" />
      <input
        type="search"
        name="q"
        defaultValue={current}
        placeholder="Search for atta, soap, tea"
        aria-label="Search products"
        maxLength={80}
        enterKeyHint="search"
      />
    </form>
  );
};

export default SearchBox;
