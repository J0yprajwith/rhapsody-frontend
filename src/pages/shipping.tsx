import { ArrowRight } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { Field, SelectField } from "../components/Field";
import Steps from "../components/Steps";
import Summary from "../components/Summary";
import { useCart, useQuote } from "../hooks/useCart";
import { useTitle } from "../hooks/useTitle";
import { errorMessage } from "../lib/errors";
import { useStartPaymentMutation } from "../redux/api";
import { saveShipping } from "../redux/cart";
import { useAppDispatch } from "../redux/store";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const Shipping = () => {
  useTitle("Delivery address");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items, shippingInfo } = useCart();
  const { quote, settled } = useQuote();
  const [form, setForm] = useState(shippingInfo);
  const [startPayment, { isLoading, error }] = useStartPaymentMutation();

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const change = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    dispatch(saveShipping(form));
    const result = await startPayment({
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      coupon: quote?.coupon,
      shippingInfo: form,
    });
    if (result.data)
      navigate("/pay", {
        state: { clientSecret: result.data.clientSecret, quote: result.data.quote },
      });
  };

  return (
    <div>
      <Steps current={1} />
      <h1>Where should we deliver?</h1>
      <div className="two-columns">
        <form className="form" onSubmit={submit}>
          <Field
            label="Address"
            name="address"
            value={form.address}
            onChange={change}
            hint="House number, street and area"
            autoComplete="street-address"
            maxLength={300}
            required
          />
          <div className="field-pair">
            <Field
              label="City"
              name="city"
              value={form.city}
              onChange={change}
              autoComplete="address-level2"
              maxLength={80}
              required
            />
            <Field
              label="PIN code"
              name="pinCode"
              value={form.pinCode}
              onChange={change}
              autoComplete="postal-code"
              inputMode="numeric"
              pattern="[1-9][0-9]{5}"
              title="6 digits, for example 500001"
              maxLength={6}
              required
            />
          </div>
          <SelectField
            label="State"
            name="state"
            value={form.state}
            onChange={change}
            autoComplete="address-level1"
            required
          >
            <option value="">Choose your state</option>
            {STATES.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </SelectField>
          <Field
            label="Mobile number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={change}
            hint="10 digits, for the delivery person"
            autoComplete="tel-national"
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            title="10 digits, for example 9876543210"
            maxLength={10}
            required
          />
          <p className="muted">We deliver anywhere in India.</p>
          {error && (
            <p className="form-error" role="alert">
              {errorMessage(error)} <Link to="/cart">Go to cart</Link>
            </p>
          )}
          <button
            type="submit"
            className="button button-primary button-large"
            disabled={isLoading || !settled}
          >
            {isLoading ? "One moment…" : "Continue to payment"} <ArrowRight aria-hidden="true" />
          </button>
        </form>
        <Summary totals={quote} updating={!settled} />
      </div>
    </div>
  );
};

export default Shipping;
