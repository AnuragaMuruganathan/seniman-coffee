"use client";
import { Component, type ReactNode } from "react";

/** If a WebGL context cannot be created, drop the canvas and keep the HTML version. */
export default class GLBoundary extends Component<{ children: ReactNode; onFail: () => void }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}
