import { Link } from "react-router";
import { money, photoUrl, saving, title } from "../lib/format";
import type { Product } from "../lib/types";
import AddControl from "./AddControl";

export const StockPill = ({ stock }: { stock: number }) =>
  stock < 1 ? (
    <span className="pill pill-error">Sold out</span>
  ) : stock <= 5 ? (
    <span className="pill pill-amber">Only {stock} left</span>
  ) : null;

const ProductCard = ({ product }: { product: Product }) => {
  const { _id, name, photo, price, mrp, unit, stock, category } = product;
  const saved = saving(product);

  return (
    <article className={`product-card ${stock < 1 ? "is-sold-out" : ""}`}>
      <div className="product-photo">
        <img src={photoUrl(photo)} alt="" loading="lazy" width="200" height="200" />
        {saved > 0 && (
          <span className="deal-sticker">
            {Math.round((saved / mrp!) * 100)}%<small>off</small>
          </span>
        )}
      </div>
      <div className="product-text">
        <h3>
          <Link to={`/product/${_id}`}>{name}</Link>
        </h3>
        <p>{unit || title(category)}</p>
        <StockPill stock={stock} />
        <div className="product-buy">
          <p className="price">
            <strong>{money(price)}</strong>
            {saved > 0 && <s aria-label={`Printed price ${money(mrp!)}`}>{money(mrp!)}</s>}
          </p>
          <AddControl product={product} />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
