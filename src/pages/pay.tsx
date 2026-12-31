import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Lock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { EmptyState } from "../components/States";
import Steps from "../components/Steps";
import Summary from "../components/Summary";
import { useTitle } from "../hooks/useTitle";
import { config } from "../lib/config";
import { money } from "../lib/format";
import type { Quote } from "../lib/types";

const stripePromise = config.stripeKey ? loadStripe(config.stripeKey) : null;

const PayForm = ({ total }: { total: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [paying, setPaying] = useState(false);
  const [problem, setProblem] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setProblem("");

    // Some banks send the shopper away to confirm. They come back to the same
    // page that finishes the order, so no payment is left without one.
    const { paymentIntent, error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/pay/complete` },
      redirect: "if_required",
    });

    if (error) {
      setProblem(error.message ?? "The payment did not go through. Please try again.");
      setPaying(false);
      return;
    }
    navigate(`/pay/complete?payment_intent=${paymentIntent.id}`, { replace: true });
  };

  return (
    <form className="form outlined" onSubmit={submit}>
      <PaymentElement onReady={() => setReady(true)} />
      {config.stripeKey.startsWith("pk_test_") && (
        <p className="test-note">
          This is a demo store, so no real money moves. Pay with card 4242 4242 4242 4242, any
          future date and any CVC.
        </p>
      )}
      {problem && (
        <p className="form-error" role="alert">
          {problem}
        </p>
      )}
      <button
        type="submit"
        className="button button-primary button-large"
        disabled={!ready || paying}
      >
        <Lock aria-hidden="true" /> {paying ? "Paying…" : `Pay ${money(total)}`}
      </button>
    </form>
  );
};

const Pay = () => {
  useTitle("Payment");
  const { clientSecret, quote } = (useLocation().state ?? {}) as {
    clientSecret?: string;
    quote?: Quote;
  };

  if (!clientSecret || !quote) return <Navigate to="/shipping" replace />;
  if (!stripePromise)
    return (
      <EmptyState title="Payments are not set up yet">
        Add VITE_STRIPE_KEY to the store settings to take payments.
      </EmptyState>
    );

  return (
    <div>
      <Steps current={2} />
      <h1>How would you like to pay?</h1>
      <div className="two-columns">
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              variables: {
                colorPrimary: "#1c5f86",
                colorText: "#2b1714",
                colorTextSecondary: "#62504a",
                colorDanger: "#a01521",
                borderRadius: "8px",
                fontSizeBase: "16px",
              },
            },
          }}
        >
          <PayForm total={quote.total} />
        </Elements>
        <Summary totals={quote} />
      </div>
    </div>
  );
};

export default Pay;
