import { Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { money, photoUrl } from "../lib/format";
import type { CartItem } from "../lib/types";
import { Stepper } from "./AddControl";

const CartLine = ({ item, problem }: { item: CartItem; problem?: string }) => {
  const { change } = useCart();
  return (
    <li className={`cart-line ${problem ? "has-problem" : ""}`}>
      <img src={photoUrl(item.photo)} alt="" />
      <div>
        <Link to={`/product/${item.productId}`}>{item.name}</Link>
        <p>
          {item.unit ? `${item.unit}, ` : ""}
          {money(item.price)} each
        </p>
        {problem && <span className="pill pill-error">{problem}</span>}
        <strong>{money(item.price * item.quantity)}</strong>
      </div>
      <button
        type="button"
        className="icon-button"
        onClick={() => change(item, 0)}
        aria-label={`Remove ${item.name}`}
      >
        <Trash2 />
      </button>
      <Stepper item={item} size="small" />
    </li>
  );
};

export default CartLine;
