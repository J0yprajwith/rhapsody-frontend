import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import { Field, SelectField } from "../components/Field";
import { Loading } from "../components/States";
import { useTitle } from "../hooks/useTitle";
import { rememberProfile } from "../lib/account";
import { signInAvailable, signInWithGoogle } from "../lib/auth";
import { useAppSelector } from "../redux/store";

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9A24 24 0 0 0 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9a11 11 0 0 1-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z" />
    <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z" />
    <path fill="#34A853" d="M24 48c6.5 0 12-2.1 15.9-5.8l-7.7-6a14.5 14.5 0 0 1-21.6-7.6l-8 6.2A24 24 0 0 0 24 48z" />
  </svg>
);

/** Closing Google's window is a choice, not an error worth shouting about. */
const problemFor = (error: unknown) => {
  const code = (error as { code?: string })?.code ?? "";
  if (code.includes("popup-closed") || code.includes("cancelled-popup")) return "";
  if (code.includes("popup-blocked"))
    return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
  if (code.includes("network")) return "We could not reach Google. Check your connection.";
  return "Google sign-in did not work. Please try again.";
};

const Login = () => {
  useTitle("Log in");
  const { from = "/" } = (useLocation().state ?? {}) as { from?: string };
  const status = useAppSelector((state) => state.user.status);
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [problem, setProblem] = useState("");
  const [opening, setOpening] = useState(false);

  if (status === "in" || status === "failed") return <Navigate to={status === "in" ? from : "/orders"} replace />;
  if (status === "checking") return <Loading label="Signing you in" />;

  const signIn = async () => {
    setProblem("");
    setOpening(true);
    rememberProfile({ gender: gender || undefined, dob: dob || undefined });
    try {
      await signInWithGoogle();
    } catch (error) {
      setProblem(problemFor(error));
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="login-page">
      <img
        src="/banners/fast-delivery.webp"
        alt="A Rhapsody rider on a red scooter stacked with groceries"
        width="800"
        height="800"
      />
      <section className="form">
        <h1>Log in or join</h1>
        <p>
          Use your Google account. If you are new here, this also creates your Rhapsody account.
        </p>
        <button
          type="button"
          className="button button-large google-button"
          onClick={signIn}
          disabled={opening || !signInAvailable}
        >
          <GoogleMark /> Continue with Google
        </button>
        {!signInAvailable && (
          <p className="form-error">Sign-in is not set up for this store yet.</p>
        )}
        {problem && (
          <p className="form-error" role="alert">
            {problem}
          </p>
        )}
        <details>
          <summary>New here? Tell us about yourself</summary>
          <p className="muted">You can skip this. It only helps the store know its shoppers.</p>
          <div className="field-pair">
            <SelectField
              label="Gender"
              optional
              value={gender}
              onChange={(event) => setGender(event.target.value)}
            >
              <option value="">Rather not say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </SelectField>
            <Field
              label="Date of birth"
              optional
              type="date"
              value={dob}
              min="1900-01-01"
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => setDob(event.target.value)}
            />
          </div>
        </details>
      </section>
    </div>
  );
};

export default Login;
