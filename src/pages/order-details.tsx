import { ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { Link, useLocation, useParams } from "react-router";
import ConfirmButton from "../components/ConfirmButton";
import { DeliveryAddress, OrderItems, StatusPill, Tracker } from "../components/Order";
import { EmptyState, ErrorState, Loading } from "../components/States";
import Steps from "../components/Steps";
import Summary from "../components/Summary";
import { useTitle } from "../hooks/useTitle";
import { errorMessage, errorStatus } from "../lib/errors";
import { money, orderNumber, shortDate } from "../lib/format";
import { useCancelOrderMutation, useOrderQuery } from "../redux/api";

const OrderDetails = () => {
  const { id = "" } = useParams();
  const { isNew } = (useLocation().state ?? {}) as { isNew?: boolean };
  const { data: order, isLoading, error, refetch } = useOrderQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();
  useTitle(order ? `Order ${orderNumber(order._id)}` : "Order");

  if (isLoading) return <Loading label="Loading your order" />;
  if (!order)
    return errorStatus(error) === 404 ? (
      <EmptyState
        title="We could not find that order"
        action={
          <Link to="/orders" className="button button-primary">
            My orders
          </Link>
        }
      />
    ) : (
      <ErrorState error={error} onRetry={refetch} />
    );

  const cancel = async () => {
    const result = await cancelOrder(order._id);
    if (result.data) toast.success(result.data.message);
    else toast.error(errorMessage(result.error));
  };

  const refundStuck = order.status === "Cancelled" && order.refund === "pending";

  return (
    <div>
      {isNew && order.status === "Processing" ? (
        <>
          <Steps current={3} />
          <h1>Thank you, your order is in</h1>
        </>
      ) : (
        <>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/orders">My orders</Link>
            <ChevronRight aria-hidden="true" />
            <span aria-current="page">{orderNumber(order._id)}</span>
          </nav>
          <h1>Order {orderNumber(order._id)}</h1>
        </>
      )}
      <p className="order-meta">
        Placed {shortDate(order.createdAt)} <StatusPill status={order.status} />
      </p>
      <div className="two-columns">
        <div className="stack">
          <Tracker order={order} />
          <OrderItems order={order} />
          <DeliveryAddress order={order} />
        </div>
        <Summary totals={order} title="Paid">
          {order.status === "Processing" && (
            <ConfirmButton
              title="Cancel this order?"
              body={`Nothing will be delivered, and ${money(order.total)} goes back to the card you paid with.`}
              confirm="Cancel order"
              busy={cancelling}
              onConfirm={cancel}
            >
              Cancel order
            </ConfirmButton>
          )}
          {refundStuck && (
            <button type="button" className="button" disabled={cancelling} onClick={cancel}>
              Try the refund again
            </button>
          )}
        </Summary>
      </div>
    </div>
  );
};

export default OrderDetails;
