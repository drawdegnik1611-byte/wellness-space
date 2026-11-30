"use client";

import { useEffect, useRef } from "react";
import { useCelestial } from "@/components/providers/CelestialProvider";
import { createCelestialEngine } from "@/lib/celestialCanvas";

export default function CelestialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, playChime } = useCelestial();

  const themeRef = useRef(theme);
  const playChimeRef = useRef(playChime);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    playChimeRef.current = playChime;
  }, [playChime]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = createCelestialEngine(canvasRef.current, {
      getTheme: () => themeRef.current,
      onEmptyAreaClick: () => playChimeRef.current(),
    });
    return () => engine.destroy();
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <div className="paper-grain-overlay" aria-hidden="true" />
    </>
  );
}