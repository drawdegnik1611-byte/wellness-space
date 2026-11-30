"use client";

import { motion } from "framer-motion";

interface CelestialDecorationsProps {
  showAstrolabe?: boolean;
  showHangingCharms?: boolean;
  showConstellations?: boolean;
}

export default function CelestialDecorations({
  showAstrolabe = true,
  showHangingCharms = true,
  showConstellations = true,
}: CelestialDecorationsProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {showAstrolabe && (
        <svg
          className="absolute left-1/2 top-[44%] h-[340px] w-[340px] md:h-[540px] md:w-[540px] -translate-x-1/2 -translate-y-1/2 opacity-45"
          viewBox="0 0 500 500"
          fill="none"
        >
          <g className="astrolabe-cw" stroke="var(--astrolabe-stroke)">
            <circle cx="250" cy="250" r="236" strokeWidth="0.8" strokeDasharray="3 8" />
            <circle cx="250" cy="250" r="212" strokeWidth="0.6" opacity="0.6" />
            <circle cx="250" cy="14" r="3" fill="#E8C36A" stroke="none" />
            <circle cx="250" cy="486" r="2.5" fill="#FDF0C4" stroke="none" />
          </g>
          <g className="astrolabe-ccw" stroke="var(--astrolabe-stroke)">
            <circle cx="250" cy="250" r="184" strokeWidth="0.65" strokeDasharray="10 10" opacity="0.55" />
          </g>
        </svg>
      )}

      {showHangingCharms && (
        <>
          <motion.svg
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute left-6 lg:left-14 top-16 h-64 w-28 opacity-75"
            viewBox="0 0 110 260"
            fill="none"
          >
            <line x1="34" y1="0" x2="34" y2="152" stroke="var(--astrolabe-stroke)" strokeWidth="0.9" />
            <line x1="78" y1="0" x2="78" y2="104" stroke="var(--astrolabe-stroke)" strokeWidth="0.75" strokeDasharray="3 4" />
            <path
              d="M40 154 C28 155, 22 165, 24 176 C26 185, 35 190, 44 188 C36 193, 25 191, 19 182 C13 172, 16 158, 27 152 C31 150, 36 151, 40 154 Z"
              fill="#E8C36A"
            />
            <circle cx="34" cy="172" r="22" stroke="var(--astrolabe-stroke)" strokeWidth="0.7" strokeDasharray="2 4" />
            <path
              d="M78 96 L81 106 L91 109 L81 112 L78 122 L75 112 L65 109 L75 106 Z"
              fill="#FDF0C4"
              className="twinkle-star"
            />
            <circle cx="78" cy="144" r="2.2" fill="#E8C36A" opacity="0.8" />
            <circle cx="34" cy="216" r="1.8" fill="#FDF0C4" opacity="0.7" />
          </motion.svg>

          <motion.svg
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute right-6 lg:right-14 top-16 h-64 w-28 opacity-75"
            viewBox="0 0 110 260"
            fill="none"
          >
            <line x1="76" y1="0" x2="76" y2="164" stroke="var(--astrolabe-stroke)" strokeWidth="0.9" />
            <line x1="32" y1="0" x2="32" y2="112" stroke="var(--astrolabe-stroke)" strokeWidth="0.75" strokeDasharray="3 4" />
            <circle cx="76" cy="178" r="11" fill="#E8C36A" opacity="0.85" />
            <ellipse cx="76" cy="178" rx="22" ry="6.5" stroke="#FDF0C4" strokeWidth="0.9" transform="rotate(-20 76 178)" />
            <path
              d="M32 104 L34.5 112 L42.5 114.5 L34.5 117 L32 125 L29.5 117 L21.5 114.5 L29.5 112 Z"
              fill="#E8C36A"
              className="twinkle-star delay-1"
            />
            <circle cx="32" cy="152" r="2" fill="#FDF0C4" opacity="0.75" />
          </motion.svg>
        </>
      )}

      {showConstellations && (
        <>
          <svg
            className="hidden lg:block absolute left-8 bottom-16 h-56 w-48 opacity-55"
            viewBox="0 0 200 220"
            fill="none"
          >
            <polyline points="24,180 62,138 112,152 146,96 98,58 46,84" stroke="var(--astrolabe-stroke)" strokeWidth="0.9" />
            <circle cx="24" cy="180" r="2.5" fill="#E8C36A" />
            <circle cx="62" cy="138" r="3.5" fill="#FDF0C4" className="twinkle-star" />
            <circle cx="112" cy="152" r="2.2" fill="#E8C36A" />
            <circle cx="146" cy="96" r="3.2" fill="#E8C36A" />
            <circle cx="98" cy="58" r="2.4" fill="#FDF0C4" />
            <circle cx="46" cy="84" r="2.8" fill="none" stroke="#E8C36A" strokeWidth="0.9" />
          </svg>

          <svg
            className="hidden lg:block absolute right-8 bottom-16 h-56 w-48 opacity-55"
            viewBox="0 0 200 220"
            fill="none"
          >
            <polyline points="174,176 132,140 84,158 58,104 114,68 158,92" stroke="var(--astrolabe-stroke)" strokeWidth="0.9" />
            <circle cx="174" cy="176" r="2.5" fill="#E8C36A" />
            <circle cx="132" cy="140" r="3.4" fill="#FDF0C4" className="twinkle-star delay-2" />
            <circle cx="84" cy="158" r="2.2" fill="#E8C36A" />
            <circle cx="58" cy="104" r="3" fill="#E8C36A" />
            <circle cx="114" cy="68" r="2.4" fill="#FDF0C4" />
            <circle cx="158" cy="92" r="2.8" fill="none" stroke="#E8C36A" strokeWidth="0.9" />
          </svg>
        </>
      )}
    </div>
  );
}