import { Check, Package, Truck, X } from "lucide-react";
import { Link } from "react-router";
import { dateAndTime, money, photoUrl } from "../lib/format";
import type { Order, OrderStatus } from "../lib/types";

const PILLS: Record<OrderStatus, string> = {
  Processing: "pill-amber",
  Shipped: "pill-blue",
  Delivered: "pill-green",
  Cancelled: "pill-error",
};

export const StatusPill = ({ status }: { status: OrderStatus }) => (
  <span className={`pill ${PILLS[status]}`}>{status}</span>
);

export const Tracker = ({ order }: { order: Order }) => {
  if (order.status === "Cancelled")
    return (
      <section className="tracker is-cancelled">
        <h2>
          <X aria-hidden="true" /> This order was cancelled
        </h2>
        <p>
          {order.refund === "refunded" &&
            `${money(order.total)} was refunded. Banks usually take 5 to 10 days to show it.`}
          {order.refund === "pending" && "The refund has not gone through yet. Try it again below."}
          {order.refund === "manual" && "The store will refund this order by hand."}
        </p>
      </section>
    );

  const steps = [
    { label: "Order placed", Icon: Package, at: order.createdAt, done: true },
    {
      label: "Shipped",
      Icon: Truck,
      at: order.shippedAt,
      done: order.status === "Shipped" || order.status === "Delivered",
    },
    { label: "Delivered", Icon: Check, at: order.deliveredAt, done: order.status === "Delivered" },
  ];

  return (
    <section className="tracker">
      <h2>
        {order.status === "Processing" && "We are packing your order"}
        {order.status === "Shipped" && "Your order is on the way"}
        {order.status === "Delivered" && "Your order was delivered"}
      </h2>
      <ol>
        {steps.map(({ label, Icon, at, done }) => (
          <li key={label} className={done ? "is-done" : ""}>
            <span className="tracker-dot">
              <Icon aria-hidden="true" />
            </span>
            <span>
              <strong>{label}</strong>
              <small>{at ? dateAndTime(at) : done ? "" : "Not yet"}</small>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
};

export const OrderItems = ({ order }: { order: Order }) => (
  <section className="outlined">
    <h2>Items</h2>
    <ul className="order-items">
      {order.orderItems.map((item) => (
        <li key={item._id}>
          <img src={photoUrl(item.photo)} alt="" />
          <div>
            <Link to={`/product/${item.productId}`}>{item.name}</Link>
            <p>
              {item.quantity} × {money(item.price)}
            </p>
          </div>
          <strong>{money(item.quantity * item.price)}</strong>
        </li>
      ))}
    </ul>
  </section>
);

export const DeliveryAddress = ({ order }: { order: Order }) => {
  const { address, city, state, pinCode, phone } = order.shippingInfo;
  return (
    <section className="outlined">
      <h2>Delivery address</h2>
      <address>
        {address}
        <br />
        {city}, {state} {pinCode}
        {phone && (
          <>
            <br />
            Phone {phone}
          </>
        )}
      </address>
    </section>
  );
};
