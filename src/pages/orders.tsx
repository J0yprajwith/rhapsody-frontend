import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { StatusPill } from "../components/Order";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { useTitle } from "../hooks/useTitle";
import { money, orderNumber, photoUrl, plural, shortDate, unitsIn } from "../lib/format";
import { useMyOrdersQuery } from "../redux/api";

const Orders = () => {
  useTitle("My orders");
  const { data: orders, isLoading, error, refetch } = useMyOrdersQuery();

  if (isLoading) return <Loading label="Loading your orders" />;
  if (!orders) return <ErrorState error={error} onRetry={refetch} />;
  if (orders.length === 0)
    return (
      <EmptyState
        image="/banners/track-your-order.webp"
        title="No orders yet"
        action={
          <Link to="/search" className="button button-primary button-large">
            Start shopping
          </Link>
        }
      >
        Once you order something you can follow it here.
      </EmptyState>
    );

  return (
    <div>
      <h1>My orders</h1>
      <ul className="order-cards">
        {orders.map((order) => (
          <li key={order._id}>
            <Link to={`/order/${order._id}`}>
              <span className="order-head">
                <strong>{shortDate(order.createdAt)}</strong>
                <span className="muted">Order {orderNumber(order._id)}</span>
                <StatusPill status={order.status} />
              </span>
              <span className="order-photos">
                {order.orderItems.slice(0, 5).map((item) => (
                  <img key={item._id} src={photoUrl(item.photo)} alt="" />
                ))}
                {order.orderItems.length > 5 && <span>+{order.orderItems.length - 5}</span>}
              </span>
              <span className="order-foot">
                <span>{plural(unitsIn(order), "item")}</span>
                <strong>{money(order.total)}</strong>
                <ChevronRight aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Orders;
