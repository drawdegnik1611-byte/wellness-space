"use client";

import { useId } from "react";

export default function CelestialMoonArt({ className = "h-full w-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const goldId = `moonGold-${uid}`;
  const washId = `moonWash-${uid}`;

  return (
    <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={goldId} x1="40" y1="30" x2="170" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="40%" stopColor="#E8C36A" />
          <stop offset="78%" stopColor="#C48B24" />
          <stop offset="100%" stopColor="#F8E2A6" />
        </linearGradient>
        <radialGradient id={washId} cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#5E82B8" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#2B3D75" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#121C3E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="110" r="88" fill={`url(#${washId})`} />
      <circle cx="110" cy="110" r="94" stroke="#E8C36A" strokeWidth="0.8" strokeDasharray="3 6" opacity="0.55" />
      <circle cx="110" cy="110" r="76" stroke="#E8C36A" strokeWidth="0.9" opacity="0.4" />
      <ellipse cx="110" cy="110" rx="92" ry="30" stroke="#FDF0C4" strokeWidth="0.7" transform="rotate(-28 110 110)" opacity="0.45" />

      <path
        d="M132 42 C96 42, 66 72, 66 110 C66 148, 96 178, 134 178 C148 178, 161 173, 171 165 C150 170, 125 159, 114 139 C101 115, 110 82, 133 67 C142 61, 152 58, 162 58 C153 48, 143 42, 132 42 Z"
        fill={`url(#${goldId})`}
        stroke="#FFF7DC"
        strokeWidth="1"
      />
      <path d="M84 95 C80 116, 88 139, 108 154" stroke="#FFF9E4" strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />

      <line x1="142" y1="68" x2="142" y2="108" stroke="#E8C36A" strokeWidth="0.9" opacity="0.85" />
      <path
        d="M142 104 L145 114 L155 117 L145 120 L142 130 L139 120 L129 117 L139 114 Z"
        fill="#FFF5CC"
        className="twinkle-star"
      />
      <circle cx="164" cy="94" r="2.2" fill="#E8C36A" />
      <circle cx="152" cy="144" r="1.8" fill="#FDF0C4" />
      <circle cx="54" cy="78" r="2.4" fill="none" stroke="#E8C36A" strokeWidth="0.9" />
      <path d="M46 138 L47.8 143 L52.8 144.8 L47.8 146.6 L46 151.6 L44.2 146.6 L39.2 144.8 L44.2 143 Z" fill="#E8C36A" className="twinkle-star delay-1" />
    </svg>
  );
}