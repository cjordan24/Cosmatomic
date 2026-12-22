import { Component, type ReactNode } from 'react';

/** Shows `fallback` when the 3D scene inside it throws (no WebGL context, lost driver, broken model file). */
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
