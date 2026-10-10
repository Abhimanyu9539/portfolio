import { Component } from "react";

/**
 * Whatever the world throws — its chunk failing to load, a WebGL context that
 * will not start — stops here. It renders nothing instead, so the page keeps
 * its hairline grid as the background and everything else keeps working.
 */
export default class WorldBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.warn("WorldBoundary: the 3D world failed; showing the grid instead.", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
