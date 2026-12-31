import type { ReactNode } from "react";
import { money } from "../lib/format";
import type { Quote } from "../lib/types";

type Totals = Pick<Quote, "subtotal" | "tax" | "shippingCharges" | "discount" | "total" | "coupon">;

type Props = { totals?: Totals; title?: string; children?: ReactNode; updating?: boolean };

/** The receipt: same rows on the cart, checkout and order pages. */
const Summary = ({ totals, title = "Summary", children, updating = false }: Props) => (
  <section className={`summary ${updating ? "is-updating" : ""}`} aria-busy={updating}>
    <h2>{title}</h2>
    {totals ? (
      <dl>
        <div>
          <dt>Items</dt>
          <dd>{money(totals.subtotal)}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{totals.shippingCharges === 0 ? "Free" : money(totals.shippingCharges)}</dd>
        </div>
        <div>
          <dt>Tax (18%)</dt>
          <dd>{money(totals.tax)}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="summary-discount">
            <dt>{totals.coupon ? `Coupon ${totals.coupon}` : "Discount"}</dt>
            <dd>−{money(totals.discount)}</dd>
          </div>
        )}
        <div className="summary-total">
          <dt>Total</dt>
          <dd>{money(totals.total)}</dd>
        </div>
      </dl>
    ) : (
      <p className="muted" role="status">
        Working out your total…
      </p>
    )}
    {children}
  </section>
);

export default Summary;
