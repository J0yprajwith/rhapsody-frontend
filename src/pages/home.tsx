import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import AddControl from "../components/AddControl";
import ProductCard from "../components/ProductCard";
import { CardSkeletons, ErrorState } from "../components/States";
import { useTitle } from "../hooks/useTitle";
import { money, photoUrl, plural, title } from "../lib/format";
import type { Category } from "../lib/types";
import { useCategoriesQuery, useLatestProductsQuery, useSearchProductsQuery } from "../redux/api";

const BANNERS = [
  { file: "fast-delivery", wide: false, alt: "Lightning fast delivery to your doorstep: a Rhapsody rider on a red scooter stacked with groceries" },
  { file: "add-to-cart", wide: true, alt: "Add to cart, your happiness trolley: groceries jumping into a Rhapsody trolley" },
  { file: "track-your-order", wide: true, alt: "Track your order, the journey of joy: a parcel travelling across a map of India" },
  { file: "secure-payments", wide: false, alt: "Secure payments, happy endings: a shopper paying on her phone beside a full bag" },
  { file: "happy-shopping", wide: true, alt: "A smiling shopper with a full Rhapsody bag, paying safely on her phone" },
];

const categoryLink = (name: string) => `/search?category=${encodeURIComponent(name)}`;

const CategoryTile = ({ name, count, photos }: Category) => (
  <Link to={categoryLink(name)} className="category-tile">
    <span className="category-name">
      <strong>{title(name)}</strong>
      <span>{plural(count, "product")}</span>
    </span>
    <ChevronRight aria-hidden="true" />
    <span className="category-photos" aria-hidden="true">
      {photos.map((photo) => (
        <img key={photo} src={photoUrl(photo)} alt="" loading="lazy" />
      ))}
    </span>
  </Link>
);

const Shelf = ({ category }: { category: string }) => {
  const { data } = useSearchProductsQuery({ category, inStock: true });
  if (!data || data.products.length === 0) return null;

  return (
    <section className="shelf">
      <h3>
        <Link to={categoryLink(category)}>{title(category)}</Link>
      </h3>
      <ul>
        {data.products.slice(0, 4).map((product) => (
          <li key={product._id}>
            <img src={photoUrl(product.photo)} alt="" loading="lazy" />
            <div>
              <Link to={`/product/${product._id}`}>{product.name}</Link>
              <p>{product.unit || title(product.category)}</p>
              <strong>{money(product.price)}</strong>
            </div>
            <AddControl product={product} size="small" />
          </li>
        ))}
      </ul>
    </section>
  );
};

const Home = () => {
  useTitle("");
  const latest = useLatestProductsQuery();
  const { data: categories } = useCategoriesQuery();
  // The fullest shelves come first.
  const shelves = [...(categories ?? [])].sort((a, b) => b.count - a.count).slice(0, 3);

  return (
    <div className="home">
      <h1>Groceries and daily essentials</h1>

      <section className="banners" aria-label="From the store" tabIndex={0}>
        {BANNERS.map(({ file, wide, alt }, index) => (
          <img
            key={file}
            src={`/banners/${file}.webp`}
            alt={alt}
            width={wide ? 1280 : 800}
            height={wide ? 698 : 800}
            loading={index < 2 ? "eager" : "lazy"}
          />
        ))}
      </section>

      {categories && categories.length > 0 && (
        <section>
          <header className="section-title">
            <h2>Shop by category</h2>
          </header>
          <div className="category-tiles">
            {categories.map((category) => (
              <CategoryTile key={category.name} {...category} />
            ))}
          </div>
        </section>
      )}

      <section>
        <header className="section-title">
          <h2>New in store</h2>
          <Link to="/search" className="button button-small">
            See all <ArrowRight aria-hidden="true" />
          </Link>
        </header>
        {latest.isLoading ? (
          <CardSkeletons count={6} />
        ) : latest.isError ? (
          <ErrorState error={latest.error} onRetry={latest.refetch} inPage />
        ) : (
          <div className="product-rail">
            {latest.data?.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {shelves.length > 0 && (
        <section>
          <header className="section-title">
            <h2>Stock up</h2>
          </header>
          <div className="shelves">
            {shelves.map(({ name }) => (
              <Shelf key={name} category={name} />
            ))}
          </div>
        </section>
      )}

      <section className="offer-strip">
        <img src="/banners/fast-delivery.webp" alt="" loading="lazy" />
        <div>
          <h2>Free delivery above ₹1,000</h2>
          <p>Below that it is a flat ₹200, anywhere in India.</p>
        </div>
        <Link to="/search" className="button button-primary button-large">
          Fill your cart
        </Link>
      </section>
    </div>
  );
};

export default Home;
