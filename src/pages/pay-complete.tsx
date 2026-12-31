import { useCallback, useEffect, useRef } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { EmptyState, Loading } from "../components/States";
import { useTitle } from "../hooks/useTitle";
import { errorMessage, errorStatus } from "../lib/errors";
import { usePlaceOrderMutation } from "../redux/api";
import { emptyBasket } from "../redux/cart";
import { useAppDispatch } from "../redux/store";

/**
 * Turns the payment into an order. Safe to reload: the server answers with the
 * same order however many times it is asked.
 */
const PayComplete = () => {
  useTitle("Placing your order");
  const [params] = useSearchParams();
  const paymentId = params.get("payment_intent");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [placeOrder, { error }] = usePlaceOrderMutation();
  const asked = useRef(false);

  const finish = useCallback(async () => {
    if (!paymentId) return;
    const result = await placeOrder(paymentId);
    if (!result.data) return;
    dispatch(emptyBasket());
    navigate(`/order/${result.data.orderId}`, { replace: true, state: { isNew: true } });
  }, [dispatch, navigate, paymentId, placeOrder]);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    finish();
  }, [finish]);

  if (!paymentId) return <Navigate to="/orders" replace />;
  if (!error) return <Loading label="Placing your order" />;

  const status = errorStatus(error);
  if (status === 402)
    return (
      <EmptyState
        title="The payment was not completed"
        action={
          <Link to="/shipping" className="button button-primary">
            Try paying again
          </Link>
        }
      >
        You have not been charged, and your cart is still here.
      </EmptyState>
    );
  if (status === 409)
    return (
      <EmptyState
        title="We could not fill this order"
        action={
          <Link to="/cart" className="button button-primary">
            Back to cart
          </Link>
        }
      >
        {errorMessage(error)}
      </EmptyState>
    );
  return (
    <EmptyState
      title="Your payment is safe, but we have not confirmed the order"
      action={
        <button type="button" className="button button-primary" onClick={finish}>
          Check again
        </button>
      }
    >
      {errorMessage(error)} Please do not pay again. If this keeps happening, look in{" "}
      <Link to="/orders">My orders</Link> in a few minutes.
    </EmptyState>
  );
};

export default PayComplete;
