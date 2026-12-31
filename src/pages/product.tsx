import { ChevronRight, Plus } from "lucide-react";
import { Link, useParams } from "react-router";
import { Stepper } from "../components/AddControl";
import ProductCard, { StockPill } from "../components/ProductCard";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { useCart } from "../hooks/useCart";
import { useTitle } from "../hooks/useTitle";
import { errorStatus } from "../lib/errors";
import { money, photoUrl, saving, title } from "../lib/format";
import { useProductQuery, useSearchProductsQuery } from "../redux/api";

const Related = ({ category, except }: { category: string; except: string }) => {
  const { data } = useSearchProductsQuery({ category });
  const products = data?.products.filter((product) => product._id !== except).slice(0, 6);
  if (!products?.length) return null;

  return (
    <section>
      <header className="section-title">
        <h2>More from {category}</h2>
      </header>
      <div className="product-rail">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
};

const Product = () => {
  const { id = "" } = useParams();
  const { data: product, isLoading, error, refetch } = useProductQuery(id);
  const { add, itemFor } = useCart();
  useTitle(product?.name ?? "Product");

  if (isLoading) return <Loading label="Loading product" />;
  if (!product)
    return errorStatus(error) === 404 ? (
      <EmptyState
        image="/products/coconut-water.svg"
        title="This product is no longer sold"
        action={
          <Link to="/search" className="button button-primary">
            See all products
          </Link>
        }
      />
    ) : (
      <ErrorState error={error} onRetry={refetch} />
    );

  const { name, photo, price, mrp, unit, stock, category, description } = product;
  const saved = saving(product);
  const item = itemFor(product._id);

  return (
    <div className="product-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight aria-hidden="true" />
        <Link to={`/search?category=${encodeURIComponent(category)}`}>{title(category)}</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{name}</span>
      </nav>

      <div className="product-main">
        <div className="product-image">
          <img src={photoUrl(photo)} alt={name} />
        </div>
        <div className="product-details">
          <h1>{name}</h1>
          <p className="product-unit">{unit || title(category)}</p>
          <StockPill stock={stock} />
          <p className="price">
            <strong>{money(price)}</strong>
            {saved > 0 && (
              <>
                <s aria-label={`Printed price ${money(mrp!)}`}>{money(mrp!)}</s>
                <span className="pill pill-green">Save {money(saved)}</span>
              </>
            )}
          </p>
          {item ? (
            <div className="product-in-cart">
              <Stepper item={item} />
              <Link to="/cart" className="button button-large">
                Go to cart
              </Link>
            </div>
          ) : (
            <button
              type="button"
              className="button button-primary button-large"
              disabled={stock < 1}
              onClick={() => add(product)}
            >
              {stock < 1 ? (
                "Sold out"
              ) : (
                <>
                  <Plus aria-hidden="true" /> Add to cart
                </>
              )}
            </button>
          )}
          <div className="product-notes">
            {description && (
              <details open>
                <summary>About this product</summary>
                <p>{description}</p>
              </details>
            )}
            <details open={!description}>
              <summary>Delivery and cancellation</summary>
              <p>
                Delivery is ₹200, and free above ₹1,000. You can cancel any time before your order
                ships and get a full refund.
              </p>
            </details>
          </div>
        </div>
      </div>

      <Related category={category} except={product._id} />
    </div>
  );
};

export default Product;
