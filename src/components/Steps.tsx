import { Check } from "lucide-react";

const STEPS = ["Address", "Payment", "Done"];

const Steps = ({ current }: { current: 1 | 2 | 3 }) => (
  <ol className="steps" aria-label="Checkout progress">
    {STEPS.map((label, index) => {
      const step = index + 1;
      const state = step < current ? "is-done" : step === current ? "is-current" : "";
      return (
        <li key={label} className={state} aria-current={step === current ? "step" : undefined}>
          <span>{step < current ? <Check aria-hidden="true" /> : step}</span>
          {label}
        </li>
      );
    })}
  </ol>
);

export default Steps;
