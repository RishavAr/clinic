"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useReducedMotion } from "framer-motion";

const HeroSceneCanvas = dynamic(() => import("@/components/scene/hero-scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] w-full items-center justify-center text-cyan-300/40">
      <span className="text-sm font-medium">Loading scene…</span>
    </div>
  ),
});

export function HeroCanvasArea() {
  const reduceMotion = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: -(((e.clientY - r.top) / r.height) * 2 - 1),
    });
  }, []);

  if (reduceMotion) {
    return null;
  }

  return (
    <div
      className="relative h-[min(52vh,520px)] w-full md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[55%]"
      onPointerMove={onPointerMove}
      role="presentation"
    >
      <HeroSceneCanvas pointer={pointer} />
    </div>
  );
}
