"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type CelestialTheme = "midnight" | "parchment";

interface CelestialContextType {
  theme: CelestialTheme;
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  playChime: (noteIndex?: number) => void;
}

const CelestialContext = createContext<CelestialContextType | null>(null);
const PENTATONIC_NOTES = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];

export function CelestialProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<CelestialTheme>("midnight");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(false);

  // Khôi phục theme đã lưu của người dùng
  useEffect(() => {
    const saved = localStorage.getItem("cosmic-cat-theme") as CelestialTheme | null;
    const initial = saved === "parchment" ? "parchment" : "midnight";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const playChime = (noteIndex?: number, forcePlay = false) => {
    if (!soundEnabledRef.current && !forcePlay) return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;
      const idx =
        noteIndex !== undefined
          ? noteIndex
          : Math.floor(Math.random() * PENTATONIC_NOTES.length);
      const freq = PENTATONIC_NOTES[idx % PENTATONIC_NOTES.length];

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.45);
      osc2.stop(now + 1.45);
    } catch {
      // Bỏ qua nếu trình duyệt chặn audio
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: CelestialTheme = prev === "midnight" ? "parchment" : "midnight";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("cosmic-cat-theme", next);
      playChime(next === "parchment" ? 4 : 1);
      return next;
    });
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      if (next) {
        playChime(0, true);
        setTimeout(() => playChime(3, true), 130);
      }
      return next;
    });
  };

  return (
    <CelestialContext.Provider
      value={{ theme, toggleTheme, soundEnabled, toggleSound, playChime }}
    >
      {children}
    </CelestialContext.Provider>
  );
}

export function useCelestial() {
  const ctx = useContext(CelestialContext);
  if (!ctx) {
    throw new Error("useCelestial phải được dùng bên trong CelestialProvider");
  }
  return ctx;
}