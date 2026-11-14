"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = Readonly<{ children: ReactNode; fallback?: ReactNode }>;
type State = Readonly<{ hasError: boolean }>;

/**
 * If WebGL is unavailable or the scene crashes, drop the canvas and keep the page:
 * the hero's CSS gradient, a visible HTML name (via `fallback`) and the subtitle still render.
 * (React only supports error boundaries as class components.)
 */
export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (process.env.NODE_ENV !== "production") {
      console.error("3D scene failed; showing the flat fallback.", error, info.componentStack);
    }
  }

  render(): ReactNode {
    return this.state.hasError ? (this.props.fallback ?? null) : this.props.children;
  }
}
