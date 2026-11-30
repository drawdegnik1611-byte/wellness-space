"use client";

import { useId } from "react";

export default function StretchingCatArt({ isHovered = false }: { isHovered?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    wcSoft: `wcSoft-${uid}`,
    goldGlow: `goldGlow-${uid}`,
    bodyWash: `bodyWash-${uid}`,
    headWash: `headWash-${uid}`,
    rayWash: `rayWash-${uid}`,
    tailWash: `tailWash-${uid}`,
    goldFoil: `goldFoil-${uid}`,
    bodyClip: `bodyClip-${uid}`,
  };

  return (
    <svg
      viewBox="0 0 460 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Mèo Thiên Thể màu nước vươn mình dưới ánh sao"
      className="h-full w-full"
    >
      <defs>
        <filter id={ids.wcSoft} x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={7} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={4.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>

        <filter id={ids.goldGlow} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation={isHovered ? "5" : "3"} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id={ids.bodyWash} x1="80" y1="210" x2="365" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#86AEDB" />
          <stop offset="32%" stopColor="#4A72AD" />
          <stop offset="68%" stopColor="#233B70" />
          <stop offset="100%" stopColor="#121F44" />
        </linearGradient>

        <radialGradient id={ids.headWash} cx="35%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#F5F0E8" />
          <stop offset="40%" stopColor="#CFDCEE" />
          <stop offset="75%" stopColor="#6B93C5" />
          <stop offset="100%" stopColor="#264073" />
        </radialGradient>

        <linearGradient id={ids.rayWash} x1="160" y1="120" x2="350" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5B84BA" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#35568E" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1E3363" stopOpacity="0.1" />
        </linearGradient>

        <linearGradient id={ids.tailWash} x1="300" y1="130" x2="408" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C3161" />
          <stop offset="45%" stopColor="#3C64A0" />
          <stop offset="80%" stopColor="#779FD0" />
          <stop offset="100%" stopColor="#E8C36A" />
        </linearGradient>

        <linearGradient id={ids.goldFoil} x1="180" y1="60" x2="360" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="40%" stopColor="#F2C85B" />
          <stop offset="75%" stopColor="#C98A1F" />
          <stop offset="100%" stopColor="#FDF0C4" />
        </linearGradient>

        <clipPath id={ids.bodyClip}>
          <path d="M138 176 C158 172, 178 168, 198 152 C226 128, 252 104, 286 106 C310 108, 326 126, 330 150 C334 172, 344 198, 348 220 C350 230, 342 238, 332 236 C322 234, 320 220, 314 202 C308 184, 298 168, 288 166 C264 162, 232 186, 194 204 C166 218, 128 224, 92 228 C78 230, 68 224, 68 216 C68 208, 78 204, 92 204 C112 204, 128 194, 138 176 Z" />
        </clipPath>
      </defs>

      <g stroke={`url(#${ids.goldFoil})`} className="transition-opacity duration-500" opacity={isHovered ? 0.85 : 0.45}>
        <ellipse cx="232" cy="178" rx="192" ry="58" strokeWidth="0.95" strokeDasharray="4 6" transform="rotate(-9 232 178)" />
        <ellipse cx="232" cy="178" rx="168" ry="44" strokeWidth="0.7" transform="rotate(-9 232 178)" opacity="0.65" />
      </g>

      <g filter={`url(#${ids.wcSoft})`} opacity={isHovered ? 0.95 : 0.72} className="transition-opacity duration-500">
        <path d="M235 112 C245 78, 268 58, 274 34 C278 64, 270 90, 258 112 Z" fill={`url(#${ids.rayWash})`} />
        <path d="M204 134 C196 102, 210 74, 202 48 C222 72, 226 100, 224 128 Z" fill={`url(#${ids.rayWash})`} />
        <path d="M268 108 C290 78, 316 64, 334 46 C322 78, 304 98, 286 116 Z" fill={`url(#${ids.rayWash})`} />
        <path d="M174 152 C154 128, 152 100, 136 84 C162 98, 176 122, 188 148 Z" fill={`url(#${ids.rayWash})`} />
        <path d="M142 184 C112 176, 86 176, 62 162 C92 162, 120 168, 148 176 Z" fill={`url(#${ids.rayWash})`} />
      </g>

      <g filter={`url(#${ids.goldGlow})`}>
        <path
          d="M276 46 C250 48, 232 68, 235 92 C237 110, 251 124, 270 126 C257 128, 242 121, 234 108 C224 91, 229 67, 246 54 C255 47, 266 44, 276 46 Z"
          fill={`url(#${ids.goldFoil})`}
          stroke="#FFF7DC"
          strokeWidth="0.9"
        />
        <line x1="258" y1="62" x2="258" y2="88" stroke="#FDF0C4" strokeWidth="0.8" opacity="0.85" />
        <path
          d="M258 84 L260.2 91 L267.2 93.2 L260.2 95.4 L258 102.4 L255.8 95.4 L248.8 93.2 L255.8 91 Z"
          fill="#FFF8DC"
          className="twinkle-star"
        />
      </g>

      <path
        d="M286 154 C302 176, 308 202, 304 226 C302 234, 294 238, 286 234 C280 230, 282 216, 284 198 C286 184, 278 170, 270 164 Z"
        fill="#192B58"
        stroke="#86AEDB"
        strokeOpacity="0.28"
        strokeWidth="0.9"
      />
      <path
        d="M150 198 C126 212, 98 224, 78 232 C68 236, 62 242, 70 247 C78 252, 96 244, 122 232 C142 222, 160 214, 172 204 Z"
        fill="#233B70"
        stroke="#A8C4E5"
        strokeOpacity="0.3"
        strokeWidth="0.9"
      />

      <path
        d="M312 118 C338 92, 376 62, 396 80 C414 96, 398 134, 374 134 C358 134, 352 120, 362 110"
        fill="none"
        stroke={`url(#${ids.tailWash})`}
        strokeWidth="17"
        strokeLinecap="round"
      />
      <path
        d="M318 114 C344 88, 378 64, 396 80 C410 94, 398 128, 376 132"
        fill="none"
        stroke={`url(#${ids.goldFoil})`}
        strokeWidth={isHovered ? "1.6" : "1"}
        strokeOpacity={isHovered ? "0.95" : "0.7"}
        strokeLinecap="round"
        className="transition-all duration-300"
      />

      <path
        d="M138 176 C158 172, 178 168, 198 152 C226 128, 252 104, 286 106 C310 108, 326 126, 330 150 C334 172, 344 198, 348 220 C350 230, 342 238, 332 236 C322 234, 320 220, 314 202 C308 184, 298 168, 288 166 C264 162, 232 186, 194 204 C166 218, 128 224, 92 228 C78 230, 68 224, 68 216 C68 208, 78 204, 92 204 C112 204, 128 194, 138 176 Z"
        fill={`url(#${ids.bodyWash})`}
        stroke="#FDF2CE"
        strokeOpacity={isHovered ? "0.85" : "0.48"}
        strokeWidth={isHovered ? "1.35" : "1"}
        className="transition-all duration-300"
      />

      <g clipPath={`url(#${ids.bodyClip})`} opacity="0.58">
        <ellipse cx="164" cy="196" rx="54" ry="34" fill="#9AC0E8" filter={`url(#${ids.wcSoft})`} />
        <ellipse cx="268" cy="134" rx="52" ry="38" fill="#5D84BD" filter={`url(#${ids.wcSoft})`} />
        <ellipse cx="316" cy="176" rx="44" ry="42" fill="#0F1B3D" filter={`url(#${ids.wcSoft})`} />
        <ellipse cx="242" cy="148" rx="34" ry="26" fill="#E8C36A" opacity={isHovered ? 0.55 : 0.28} />
        <ellipse cx="92" cy="216" rx="28" ry="16" fill="#F4ECE0" opacity="0.45" />
      </g>

      <g filter={`url(#${ids.goldGlow})`} opacity={isHovered ? 1 : 0.85} className="transition-opacity duration-300">
        <polyline
          points="168,188 208,168 248,136 284,128 312,152 326,192"
          stroke={`url(#${ids.goldFoil})`}
          strokeWidth={isHovered ? "1.3" : "0.9"}
          strokeDasharray="2 3"
          opacity="0.85"
        />
        <g stroke={`url(#${ids.goldFoil})`} strokeLinecap="round">
          <circle cx="248" cy="136" r="15" fill="none" strokeWidth="1" opacity="0.85" />
          <line x1="248" y1="112" x2="248" y2="160" strokeWidth="1.3" />
          <line x1="224" y1="136" x2="272" y2="136" strokeWidth="1.2" />
          <line x1="232" y1="120" x2="264" y2="152" strokeWidth="0.95" />
          <line x1="264" y1="120" x2="232" y2="152" strokeWidth="0.95" />
        </g>
        <circle cx="248" cy="136" r="3.4" fill="#FFF9E2" />
        <circle cx="208" cy="168" r="2.4" fill="#FDF0C4" />
        <circle cx="284" cy="128" r="2.6" fill="#E8C36A" />
        <circle cx="312" cy="152" r="2.2" fill="#FDF0C4" />
        <circle cx="168" cy="188" r="2" fill="#E8C36A" />
        <circle cx="326" cy="192" r="2" fill="#FDF0C4" />
      </g>

      <path d="M126 154 L116 122 L144 142 Z" fill="#1F3666" stroke="#FDF0C4" strokeWidth="0.9" strokeOpacity="0.75" />
      <path d="M128 150 L122 130 L139 143 Z" fill="#4E73A8" opacity="0.85" />
      <path d="M144 146 L152 118 L164 148 Z" fill="#1B2E59" stroke="#FDF0C4" strokeWidth="0.9" strokeOpacity="0.75" />
      <path d="M146 144 L152 126 L160 146 Z" fill="#4E73A8" opacity="0.85" />

      <ellipse
        cx="134"
        cy="168"
        rx="34"
        ry="27"
        transform="rotate(-10 134 168)"
        fill={`url(#${ids.headWash})`}
        stroke="#FDF2CE"
        strokeWidth="0.95"
        strokeOpacity={isHovered ? "0.9" : "0.6"}
      />

      <path
        d="M136 149 C128 149, 123 155, 125 162 C127 167, 132 169, 137 168 C132 168, 129 164, 129 159 C129 154, 132 150, 136 149 Z"
        fill={`url(#${ids.goldFoil})`}
        filter={`url(#${ids.goldGlow})`}
      />

      <path d="M111 169 Q122 174 132 168" stroke="#221D29" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <g stroke="#2B2535" strokeWidth="0.75" strokeLinecap="round">
        <line x1="114" y1="171" x2="111" y2="175" />
        <line x1="120" y1="172" x2="119" y2="176" />
        <line x1="127" y1="171" x2="128" y2="175" />
      </g>
      <path d="M102 173 L107 171 L106 176 Z" fill="#E39B9B" />
      <g stroke="#F8F0DE" strokeWidth="0.9" strokeOpacity="0.88" strokeLinecap="round">
        <line x1="108" y1="178" x2="72" y2="174" />
        <line x1="108" y1="181" x2="70" y2="184" />
        <line x1="110" y1="184" x2="78" y2="194" />
      </g>

      <g fill="#FDF0C4" filter={`url(#${ids.goldGlow})`}>
        <path d="M392 64 L394.2 71 L401.2 73.2 L394.2 75.4 L392 82.4 L389.8 75.4 L382.8 73.2 L389.8 71 Z" className="twinkle-star" />
        <path d="M84 136 L85.8 142 L91.8 143.8 L85.8 145.6 L84 151.6 L82.2 145.6 L76.2 143.8 L82.2 142 Z" className="twinkle-star delay-1" />
        <path d="M372 198 L373.5 203 L378.5 204.5 L373.5 206 L372 211 L370.5 206 L365.5 204.5 L370.5 203 Z" className="twinkle-star delay-2" />
        <circle cx="176" cy="96" r="2.2" fill="#E8C36A" />
        <circle cx="348" cy="64" r="1.8" />
        <circle cx="132" cy="248" r="2.6" fill="none" stroke="#E8C36A" strokeWidth="0.9" />
      </g>
    </svg>
  );
}