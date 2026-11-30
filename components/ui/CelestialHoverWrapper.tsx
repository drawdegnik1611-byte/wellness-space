"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import { useCelestial } from "@/components/providers/CelestialProvider";

export interface CelestialHoverWrapperProps {
  children: React.ReactNode | ((isHovered: boolean) => React.ReactNode);
  className?: string;
  glowColor?: string;
  floatOffset?: number;
  floatDuration?: number;
  onClick?: () => void;
}

export default function CelestialHoverWrapper({
  children,
  className = "",
  glowColor = "rgba(232, 195, 106, 0.45)",
  floatOffset = -14,
  floatDuration = 4.5,
  onClick,
}: CelestialHoverWrapperProps) {
  const { theme } = useCelestial();
  const isParchment = theme === "parchment";

  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const xPct = useMotionValue(0);
  const yPct = useMotionValue(0);
  const mouseX = useMotionValue(160);
  const mouseY = useMotionValue(120);

  const smoothX = useSpring(xPct, { stiffness: 160, damping: 18 });
  const smoothY = useSpring(yPct, { stiffness: 160, damping: 18 });
  const smoothMX = useSpring(mouseX, { stiffness: 250, damping: 25 });
  const smoothMY = useSpring(mouseY, { stiffness: 250, damping: 25 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);

  const backGlow = useMotionTemplate`radial-gradient(240px circle at ${smoothMX}px ${smoothMY}px, ${glowColor}, rgba(150, 123, 182, 0.28) 52%, transparent 78%)`;
  const frontSpotlight = useMotionTemplate`radial-gradient(170px circle at ${smoothMX}px ${smoothMY}px, rgba(255, 248, 224, 0.55), rgba(232, 195, 106, 0.22) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    xPct.set(x / rect.width - 0.5);
    yPct.set(y / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    xPct.set(0);
    yPct.set(0);
  };

  return (
    <div style={{ perspective: "1000px" }} className="inline-block">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        animate={{ y: [0, floatOffset, 0] }}
        transition={{ duration: floatDuration, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.07 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={`relative cursor-pointer select-none ${className}`}
      >
        <motion.div
          className="pointer-events-none absolute -inset-8 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background: backGlow,
            opacity: isHovered ? (isParchment ? 0.72 : 1) : 0.35,
          }}
        />

        <div
          className="relative z-10 h-full w-full transition-all duration-500"
          style={{
            filter: isHovered
              ? isParchment
                ? "brightness(1.08) drop-shadow(0 16px 32px rgba(181, 130, 37, 0.42))"
                : "brightness(1.18) drop-shadow(0 0 36px rgba(232, 195, 106, 0.65))"
              : isParchment
              ? "drop-shadow(0 14px 26px rgba(27, 46, 89, 0.2))"
              : "drop-shadow(0 16px 30px rgba(8, 14, 34, 0.55))",
          }}
        >
          {typeof children === "function" ? children(isHovered) : children}
        </div>

        <motion.div
          className={`pointer-events-none absolute inset-0 z-20 rounded-full transition-opacity duration-300 ${
            isParchment ? "mix-blend-soft-light" : "mix-blend-screen"
          }`}
          style={{
            background: frontSpotlight,
            opacity: isHovered ? 0.85 : 0,
          }}
        />
      </motion.div>
    </div>
  );
}