import { X } from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { money, photoUrl } from "../lib/format";
import { cartValue, setPanelOpen } from "../redux/cart";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { Stepper } from "./AddControl";

/** Docks beside the shop on wide screens after the first thing is added. */
const CartPanel = () => {
  const { items } = useCart();
  const value = useAppSelector((state) => cartValue(state.cart));
  const dispatch = useAppDispatch();

  return (
    <aside className="cart-panel" aria-label="Your cart">
      <header>
        <h2>Your cart</h2>
        <button
          type="button"
          className="icon-button"
          onClick={() => dispatch(setPanelOpen(false))}
          aria-label="Hide cart"
        >
          <X />
        </button>
      </header>
      <ul>
        {items.map((item) => (
          <li key={item.productId}>
            <img src={photoUrl(item.photo)} alt="" />
            <div>
              <Link to={`/product/${item.productId}`}>{item.name}</Link>
              <strong>{money(item.price * item.quantity)}</strong>
              <Stepper item={item} size="small" />
            </div>
          </li>
        ))}
      </ul>
      <footer>
        <p>
          Items <strong>{money(value)}</strong>
        </p>
        <Link to="/cart" className="button button-primary button-large">
          Go to cart
        </Link>
      </footer>
    </aside>
  );
};

export default CartPanel;
