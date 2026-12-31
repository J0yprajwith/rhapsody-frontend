import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };

/** One broken page should not take the whole shop down with it. */
class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="empty-state">
        <h1>This page ran into a problem</h1>
        <p>Your cart is safe. Reloading usually fixes it.</p>
        <button
          type="button"
          className="button button-primary"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </section>
    );
  }
}

export default ErrorBoundary;
