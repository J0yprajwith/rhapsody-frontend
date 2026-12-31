import { ChevronRight, Truck } from "lucide-react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router";
import ConfirmButton from "../../components/ConfirmButton";
import { DeliveryAddress, OrderItems, StatusPill, Tracker } from "../../components/Order";
import { ErrorState, Loading } from "../../components/States";
import Summary from "../../components/Summary";
import { useTitle } from "../../hooks/useTitle";
import { errorMessage } from "../../lib/errors";
import { customerName, money, orderNumber, shortDate } from "../../lib/format";
import {
  useCancelOrderMutation,
  useDeleteOrderMutation,
  useOrderQuery,
  useProcessOrderMutation,
} from "../../redux/api";

const AdminOrder = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: order, isLoading, error, refetch } = useOrderQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const [processOrder, processing] = useProcessOrderMutation();
  const [cancelOrder, cancelling] = useCancelOrderMutation();
  const [deleteOrder, deleting] = useDeleteOrderMutation();
  useTitle(order ? `Order ${orderNumber(order._id)}` : "Order");

  if (isLoading) return <Loading label="Loading order" />;
  if (!order) return <ErrorState error={error} onRetry={refetch} />;

  const report = (result: { data?: { message: string }; error?: unknown }) => {
    if (result.data) toast.success(result.data.message);
    else toast.error(errorMessage(result.error));
    return Boolean(result.data);
  };

  const open = order.status === "Processing" || order.status === "Shipped";
  const refundStuck = order.status === "Cancelled" && order.refund === "pending";

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/admin/orders">Orders</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{orderNumber(order._id)}</span>
      </nav>
      <h1>Order {orderNumber(order._id)}</h1>
      <p className="order-meta">
        {customerName(order)}, {shortDate(order.createdAt)} <StatusPill status={order.status} />
      </p>
      <div className="two-columns">
        <div className="stack">
          <Tracker order={order} />
          <OrderItems order={order} />
          <DeliveryAddress order={order} />
        </div>
        <Summary totals={order} title="Paid">
          {open && (
            <button
              type="button"
              className="button button-primary button-large"
              disabled={processing.isLoading}
              onClick={async () => report(await processOrder(order._id))}
            >
              <Truck aria-hidden="true" />
              {order.status === "Processing" ? "Mark as shipped" : "Mark as delivered"}
            </button>
          )}
          {order.status === "Processing" && (
            <ConfirmButton
              title="Cancel this order?"
              body={`The items go back into stock and ${money(order.total)} is refunded to ${customerName(order)}.`}
              confirm="Cancel and refund"
              busy={cancelling.isLoading}
              onConfirm={async () => report(await cancelOrder(order._id))}
            >
              Cancel and refund
            </ConfirmButton>
          )}
          {refundStuck && (
            <button
              type="button"
              className="button"
              disabled={cancelling.isLoading}
              onClick={async () => report(await cancelOrder(order._id))}
            >
              Try the refund again
            </button>
          )}
          {!open && !refundStuck && (
            <ConfirmButton
              title="Delete this order?"
              body="It is removed from the customer's orders and from your revenue. This cannot be undone."
              confirm="Delete order"
              busy={deleting.isLoading}
              onConfirm={async () => {
                if (report(await deleteOrder(order._id))) navigate("/admin/orders");
              }}
            >
              Delete order
            </ConfirmButton>
          )}
        </Summary>
      </div>
    </>
  );
};

export default AdminOrder;
