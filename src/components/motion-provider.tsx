"use client";

import { LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

// Loads framer-motion's animation features in a separate chunk after hydration, so the initial bundle only carries the
// tiny `m` components. Pages render their final HTML first; animations start as soon as the chunk arrives.
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}
