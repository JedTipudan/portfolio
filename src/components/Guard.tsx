import { Component, type ReactNode } from 'react';

/** Keeps a 3D failure (no WebGL, lost GPU, blocked script) from taking the page down with it. */
export class Guard extends Component<{ children: ReactNode; fallback?: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children; }
}
