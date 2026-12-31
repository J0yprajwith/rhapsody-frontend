import { ArrowRight, Tag, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import CartLine from "../components/CartLine";
import { EmptyState } from "../components/States";
import Summary from "../components/Summary";
import { useCart, useQuote } from "../hooks/useCart";
import { useTitle } from "../hooks/useTitle";
import { errorMessage } from "../lib/errors";
import { money, plural } from "../lib/format";
import type { Quote } from "../lib/types";
import { setCoupon } from "../redux/cart";
import { useAppDispatch } from "../redux/store";

const CouponForm = ({ quote, coupon }: { quote?: Quote; coupon: string }) => {
  const dispatch = useAppDispatch();
  const [code, setCode] = useState("");

  const apply = (event: FormEvent) => {
    event.preventDefault();
    if (code.trim()) dispatch(setCoupon(code.trim()));
    setCode("");
  };

  if (coupon && quote?.coupon)
    return (
      <p className="coupon-applied" role="status">
        <Tag aria-hidden="true" />
        <span>
          <strong>{quote.coupon}</strong> applied, {money(quote.discount)} off
        </span>
        <button
          type="button"
          className="icon-button"
          onClick={() => dispatch(setCoupon(""))}
          aria-label="Remove coupon"
        >
          <X />
        </button>
      </p>
    );

  return (
    <form className="coupon-form" onSubmit={apply}>
      <label htmlFor="coupon">Coupon code</label>
      <div>
        <input
          id="coupon"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={40}
        />
        <button type="submit" className="button" disabled={!code.trim()}>
          Apply
        </button>
      </div>
      {coupon && quote?.couponProblem && (
        <p className="form-error" role="alert">
          {coupon}: {quote.couponProblem}
        </p>
      )}
    </form>
  );
};

const FreeDelivery = ({ quote }: { quote: Quote }) => {
  if (quote.shippingCharges === 0)
    return <p className="free-delivery is-reached">You get free delivery</p>;
  const missing = quote.freeDeliveryAbove - quote.subtotal;
  return (
    <div className="free-delivery">
      <p>
        {missing > 0
          ? `Add ${money(missing)} more and delivery is free`
          : "Add anything else and delivery is free"}
      </p>
      <progress value={quote.subtotal} max={quote.freeDeliveryAbove} aria-label="Towards free delivery" />
    </div>
  );
};

const Cart = () => {
  useTitle("Cart");
  const { items, count, coupon } = useCart();
  const { quote, settled, error, refetch } = useQuote();

  if (items.length === 0)
    return (
      <EmptyState
        image="/banners/add-to-cart.webp"
        title="Your cart is empty"
        action={
          <Link to="/search" className="button button-primary button-large">
            Start shopping
          </Link>
        }
      >
        Add something and it will wait for you here, even if you close the tab.
      </EmptyState>
    );

  const problems = new Map(quote?.lines.map((line) => [line.productId, line.problem]));
  const blocked = [...problems.values()].some(Boolean);
  const ready = settled && !blocked && !error;

  return (
    <div className="cart-page">
      <h1>
        Your cart <span className="muted">{plural(count, "item")}</span>
      </h1>
      <div className="two-columns">
        <ul className="cart-lines">
          {items.map((item) => (
            <CartLine key={item.productId} item={item} problem={problems.get(item.productId)} />
          ))}
        </ul>
        <div>
          <Summary totals={quote} updating={!settled && !error}>
            {quote && <FreeDelivery quote={quote} />}
            <CouponForm quote={quote} coupon={coupon} />
            {Boolean(error) && (
              <p className="form-error" role="alert">
                {errorMessage(error)}{" "}
                <button type="button" className="link-button" onClick={() => refetch()}>
                  Try again
                </button>
              </p>
            )}
            {blocked && (
              <p className="form-error" role="alert">
                Change or remove the marked items to continue.
              </p>
            )}
            <div className="checkout-bar">
              <p>
                <span>Total</span>
                <strong>{quote ? money(quote.total) : "…"}</strong>
              </p>
              {ready ? (
                <Link to="/shipping" className="button button-primary button-large">
                  Checkout <ArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <button type="button" className="button button-primary button-large" disabled>
                  Checkout <ArrowRight aria-hidden="true" />
                </button>
              )}
            </div>
          </Summary>
        </div>
      </div>
    </div>
  );
};

export default Cart;
