"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

export const GalleryScene = dynamic(() => import("./gallery-scene"), { ssr: false });

export class SceneBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode; onUnavailable?: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch() { this.props.onUnavailable?.(); }

  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
