import toast from "react-hot-toast";
import { Navigate, Outlet, useLocation } from "react-router";
import { connect, logOut } from "../lib/account";
import { useAppSelector } from "../redux/store";
import { EmptyState, Loading } from "./States";

const ProtectedRoute = ({ admin = false }: { admin?: boolean }) => {
  const { status, user } = useAppSelector((state) => state.user);
  const location = useLocation();

  if (status === "checking") return <Loading label="Checking your account" />;

  if (status === "failed")
    return (
      <EmptyState
        title="We could not open your account"
        action={
          <div className="button-row">
            <button type="button" className="button button-primary" onClick={() => connect()}>
              Try again
            </button>
            <button
              type="button"
              className="button"
              onClick={() => logOut().catch(() => toast.error("Could not log out"))}
            >
              Log out
            </button>
          </div>
        }
      >
        You are signed in with Google, but the store did not answer.
      </EmptyState>
    );

  // Come back here after signing in, instead of landing on the home page.
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  if (admin && user.role !== "admin")
    return (
      <EmptyState title="This page is for store admins">
        You are signed in as {user.email}, which is a shopper account.
      </EmptyState>
    );

  return <Outlet />;
};

export default ProtectedRoute;
