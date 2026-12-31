import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../hooks/useCart";
import type { CartItem, Product } from "../lib/types";

type StepperProps = { item: CartItem; size?: "small" | "medium" };

export const Stepper = ({ item, size = "medium" }: StepperProps) => {
  const { change } = useCart();
  const { name, quantity, stock } = item;

  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={`Quantity of ${name}`}>
      <button
        type="button"
        onClick={() => change(item, quantity - 1)}
        aria-label={quantity === 1 ? `Remove ${name}` : `One less ${name}`}
      >
        {quantity === 1 ? <Trash2 /> : <Minus />}
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        type="button"
        onClick={() => change(item, quantity + 1)}
        disabled={quantity >= stock}
        aria-label={`One more ${name}`}
      >
        <Plus />
      </button>
    </div>
  );
};

/** A square + that opens into a stepper once the product is in the cart. */
const AddControl = ({ product, size }: { product: Product; size?: "small" | "medium" }) => {
  const { add, itemFor } = useCart();
  const item = itemFor(product._id);

  if (item) return <Stepper item={item} size={size} />;
  return (
    <button
      type="button"
      className={`add-button ${size === "small" ? "add-button-small" : ""}`}
      disabled={product.stock < 1}
      onClick={() => add(product)}
      aria-label={product.stock < 1 ? `${product.name} is sold out` : `Add ${product.name} to cart`}
    >
      <Plus />
    </button>
  );
};

export default AddControl;
