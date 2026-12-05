/* eslint-disable react/prop-types */
import { Component } from "react";
import { Link, useRouteError } from "react-router-dom";

export function ErrorView({ message }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-4 font-display text-5xl">We hit an unexpected snag.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-ink-muted">{message || "Please refresh the page. If it keeps happening, contact our concierge."}</p>
        <div className="mt-8 flex justify-center gap-3">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Refresh</button>
          <Link to="/" className="btn btn-outline">Home</Link>
        </div>
      </div>
    </div>
  );
}

export function RouteError() {
  const err = useRouteError();
  console.error(err);
  return <ErrorView />;
}

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); }
  render() { return this.state.error ? <ErrorView /> : this.props.children; }
}
