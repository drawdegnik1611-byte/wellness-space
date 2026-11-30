"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useMotionTemplate } from "framer-motion";

export interface CelestialBookItem {
  title: string;
  numeral: string;
  bg: string;
  tiltClass?: string;
  elevateClass?: string;
  hoverRotate?: number;
  emblem: React.ReactNode;
}

export const MAGIC_BOOKS: CelestialBookItem[] = [
  {
    title: "Nguyệt Ảnh",
    numeral: "I",
    bg: "linear-gradient(155deg, #1F3566 0%, #101E42 60%, #09122A 100%)",
    tiltClass: "-rotate-6",
    elevateClass: "z-10",
    hoverRotate: -9,
    emblem: (
      <svg viewBox="0 0 80 80" fill="none" className="h-12 w-12 md:h-16 md:w-16">
        <circle cx="40" cy="40" r="28" stroke="#E8C36A" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.75" />
        <path
          d="M47 21 C34 22, 25 32, 26 44 C27 55, 37 62, 49 61 C41 66, 30 65, 22 57 C14 48, 14 33, 23 24 C29 18, 39 16, 47 21 Z"
          fill="#E8C36A"
        />
        <path d="M52 33 L53.8 38 L58.8 39.8 L53.8 41.6 L52 46.6 L50.2 41.6 L45.2 39.8 L50.2 38 Z" fill="#FDF0C4" />
      </svg>
    ),
  },
  {
    title: "Nhật Quang",
    numeral: "II",
    bg: "linear-gradient(155deg, #3A2563 0%, #221545 58%, #120B2B 100%)",
    tiltClass: "rotate-0 -translate-y-3",
    elevateClass: "z-20",
    hoverRotate: 0,
    emblem: (
      <svg viewBox="0 0 80 80" fill="none" className="h-12 w-12 md:h-16 md:w-16">
        <g stroke="#E8C36A" strokeWidth="1.1" strokeLinecap="round">
          <line x1="40" y1="10" x2="40" y2="23" />
          <line x1="40" y1="57" x2="40" y2="70" />
          <line x1="10" y1="40" x2="23" y2="40" />
          <line x1="57" y1="40" x2="70" y2="40" />
          <line x1="19" y1="19" x2="28" y2="28" />
          <line x1="52" y1="52" x2="61" y2="61" />
          <line x1="61" y1="19" x2="52" y2="28" />
          <line x1="28" y1="52" x2="19" y2="61" />
        </g>
        <circle cx="40" cy="40" r="14" fill="#E8C36A" />
        <circle cx="40" cy="40" r="21" stroke="#FDF0C4" strokeWidth="0.7" strokeDasharray="2 3" />
      </svg>
    ),
  },
  {
    title: "Tinh Tú",
    numeral: "III",
    bg: "linear-gradient(155deg, #1E3E68 0%, #13284A 60%, #0A1730 100%)",
    tiltClass: "rotate-6",
    elevateClass: "z-10",
    hoverRotate: 9,
    emblem: (
      <svg viewBox="0 0 80 80" fill="none" className="h-12 w-12 md:h-16 md:w-16">
        <circle cx="40" cy="40" r="24" stroke="#E8C36A" strokeWidth="0.9" />
        <path d="M40 12 L44 35 L66 40 L44 45 L40 68 L36 45 L14 40 L36 35 Z" fill="#E8C36A" />
        <circle cx="40" cy="40" r="4" fill="#FFF8DC" />
      </svg>
    ),
  },
];

export default function CelestialBookCard({
  book,
  onClick,
}: {
  book: CelestialBookItem;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const mx = useMotionValue(60);
  const my = useMotionValue(80);

  const glare = useMotionTemplate`radial-gradient(120px circle at ${mx}px ${my}px, rgba(255, 245, 210, 0.38), rgba(232, 195, 106, 0.12) 45%, transparent 72%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      whileHover={{
        y: -22,
        scale: 1.1,
        rotate: book.hoverRotate ?? 0,
        zIndex: 40,
      }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      className={`relative h-36 w-24 sm:h-44 sm:w-32 md:h-52 md:w-36 rounded-r-xl rounded-l-[4px] cursor-pointer select-none overflow-hidden ${book.tiltClass ?? ""} ${book.elevateClass ?? ""}`}
      style={{
        background: book.bg,
        border: "1px solid rgba(232, 195, 106, 0.55)",
        boxShadow:
          "inset 8px 0 12px rgba(0, 0, 0, 0.45), inset -3px 0 0 rgba(246, 239, 226, 0.28), 0 16px 34px rgba(4, 8, 22, 0.55)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-2.5 w-px opacity-45"
        style={{ background: "linear-gradient(to bottom, transparent, #E8C36A, transparent)" }}
      />
      <div className="pointer-events-none absolute inset-2 left-3.5 rounded-r-md rounded-l-[2px] border border-[#E8C36A]/35" />

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between py-3.5 pl-2 pr-1 text-center">
        <span className="font-serif text-[10px] tracking-[0.25em] text-[#E8C36A]">
          ✦ {book.numeral} ✦
        </span>
        {book.emblem}
        <span className="font-serif text-xs md:text-sm font-semibold tracking-wider text-[#F6EFE2]">
          {book.title}
        </span>
      </div>

      <motion.div
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{ background: glare, opacity: hovered ? 1 : 0 }}
      />
    </motion.div>
  );
}