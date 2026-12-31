import { Link } from "react-router";
import { EmptyState } from "../components/States";
import { useTitle } from "../hooks/useTitle";

const NotFound = () => {
  useTitle("Page not found");
  return (
    <EmptyState
      image="/banners/track-your-order.webp"
      title="This page took a wrong turn"
      action={
        <Link to="/" className="button button-primary button-large">
          Back to the store
        </Link>
      }
    >
      The address may be mistyped, or the page may have moved.
    </EmptyState>
  );
};

export default NotFound;
