import { Component } from "react";
import { PageHeading } from "./Interface";

export default class PageErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="ff-page ff-page-narrow" role="alert">
      <PageHeading title="This page could not load" />
      <button className="ff-button" type="button" onClick={() => window.location.reload()}>Reload page</button>
    </main>;
  }
}
