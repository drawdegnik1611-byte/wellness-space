"use client";

import { useId } from "react";

export default function CelestialStarArt({ className = "h-full w-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const goldId = `starGold-${uid}`;
  const washId = `starWash-${uid}`;

  return (
    <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={goldId} x1="40" y1="30" x2="180" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF8DC" />
          <stop offset="50%" stopColor="#E8C36A" />
          <stop offset="100%" stopColor="#B88222" />
        </linearGradient>
        <radialGradient id={washId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#E8C36A" stopOpacity="0.28" />
          <stop offset="52%" stopColor="#7A5FA8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0A1022" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="110" r="88" fill={`url(#${washId})`} />
      <circle cx="110" cy="110" r="78" stroke="#E8C36A" strokeWidth="0.85" strokeDasharray="4 5" opacity="0.65" />
      <rect x="60" y="60" width="100" height="100" stroke="#E8C36A" strokeWidth="0.75" opacity="0.45" transform="rotate(45 110 110)" />
      <circle cx="110" cy="110" r="46" stroke="#FDF0C4" strokeWidth="0.8" opacity="0.55" />

      <g stroke={`url(#${goldId})`} strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
        <line x1="62" y1="62" x2="158" y2="158" />
        <line x1="158" y1="62" x2="62" y2="158" />
      </g>

      <path
        d="M110 22 L120 96 L194 110 L120 124 L110 198 L100 124 L26 110 L100 96 Z"
        fill={`url(#${goldId})`}
        stroke="#FFF7DC"
        strokeWidth="0.9"
      />
      <circle cx="110" cy="110" r="9" fill="#FFF9E6" />

      <polyline points="42,56 64,40 84,52" stroke="#E8C36A" strokeWidth="0.75" opacity="0.65" />
      <circle cx="42" cy="56" r="2.2" fill="#FDF0C4" />
      <circle cx="64" cy="40" r="2.8" fill="#E8C36A" className="twinkle-star" />
      <circle cx="84" cy="52" r="1.8" fill="#FDF0C4" />

      <path d="M168 154 L170 160 L176 162 L170 164 L168 170 L166 164 L160 162 L166 160 Z" fill="#FDF0C4" className="twinkle-star delay-2" />
      <circle cx="164" cy="54" r="3" fill="none" stroke="#E8C36A" strokeWidth="0.9" />
    </svg>
  );
}