import { useEffect, useState, type ReactNode } from "react";
import { errorMessage } from "../lib/errors";

type EmptyProps = {
  image?: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Set when the page already has its own title above this. */
  inPage?: boolean;
};

export const EmptyState = ({ image, title, children, action, inPage = false }: EmptyProps) => {
  const Heading = inPage ? "h2" : "h1";
  return (
    <section className="empty-state">
      {image && <img src={image} alt="" />}
      <Heading>{title}</Heading>
      {children && <p>{children}</p>}
      {action}
    </section>
  );
};

type ErrorProps = { error: unknown; onRetry?: () => void; inPage?: boolean };

export const ErrorState = ({ error, onRetry, inPage }: ErrorProps) => (
  <EmptyState
    title="That did not load"
    inPage={inPage}
    action={
      onRetry && (
        <button type="button" className="button button-primary" onClick={onRetry}>
          Try again
        </button>
      )
    }
  >
    {errorMessage(error)}
  </EmptyState>
);

/**
 * The API sleeps on its free host and needs up to a minute to wake. Say so,
 * rather than leave people looking at grey boxes.
 */
export const SlowNotice = () => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p className="slow-notice" role="status">
      {slow && "Opening the store. The first visit of the day can take up to a minute."}
    </p>
  );
};

export const Loading = ({ label = "Loading" }: { label?: string }) => (
  <div className="loading" role="status">
    <span className="spinner" aria-hidden="true" />
    <span>{label}</span>
    <SlowNotice />
  </div>
);

export const CardSkeletons = ({ count = 6 }: { count?: number }) => (
  <>
    <SlowNotice />
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="product-card skeleton-card" />
      ))}
    </div>
  </>
);
