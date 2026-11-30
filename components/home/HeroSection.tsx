"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";

export default function HeroSection() {
  const { playChime } = useCelestial();
  const stageRef = useRef<HTMLDivElement>(null);

  const xPct = useMotionValue(0);
  const yPct = useMotionValue(0);
  const smoothX = useSpring(xPct, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(yPct, { stiffness: 140, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    xPct.set((e.clientX - rect.left) / rect.width - 0.5);
    yPct.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    xPct.set(0);
    yPct.set(0);
  };

  return (
    <section className="relative min-h-screen w-full flex items-center pt-28 pb-16 overflow-hidden">
      <div className="mx-auto w-full max-w-6xl px-6 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] items-center gap-10 lg:gap-16">
        
        {/* CỘT TRÁI: TIÊU ĐỀ & LỐI VÀO THẬT */}
        <div className="order-2 lg:order-1 text-center lg:text-left">
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-1 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.24em]"
            style={{ color: "var(--accent-ink)" }}
          >
            <span>✦ Không gian tản văn &amp; chữa lành ✦</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="font-script text-7xl sm:text-8xl lg:text-[112px] leading-[1.25] pt-4 pb-2 pr-2 gold-shimmer-text mb-2"
          >
            Cosmic Cat
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="font-serif italic text-2xl sm:text-3xl mb-6"
            style={{ color: "var(--text-primary)" }}
          >
            Khi ánh trăng chạm vào tĩnh lặng
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mx-auto lg:mx-0 max-w-lg text-sm sm:text-base font-light leading-relaxed mb-9"
            style={{ color: "var(--text-secondary)" }}
          >
            Một góc nhỏ lẩn khuất giữa dải ngân hà — nơi những dòng tản văn,
            chiêm nghiệm đời sống và những ấn bản chọn lọc được gửi gắm từ{" "}
            <strong style={{ color: "var(--accent-ink)" }}>The Mysterious Cat</strong> &amp;{" "}
            <strong style={{ color: "var(--accent-ink)" }}>Puss in Boots</strong>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap justify-center lg:justify-start gap-4 mb-10"
          >
            <Link
              href="/tan-van"
              onClick={() => playChime(0)}
              className="btn-gold rounded-full px-8 py-3.5 text-sm font-semibold tracking-wider uppercase"
            >
              ✦ Đọc Tản Văn
            </Link>

            <Link
              href="/tu-sach"
              onClick={() => playChime(2)}
              className="celestial-card rounded-full px-8 py-3.5 text-sm font-medium tracking-wider uppercase"
              style={{ color: "var(--text-primary)" }}
            >
              Ghé Tủ Sách
            </Link>
          </motion.div>

          <div
            className="flex flex-wrap justify-center lg:justify-start gap-8 pt-6 border-t max-w-md mx-auto lg:mx-0"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
                Chuyên mục
              </div>
              <div className="font-serif text-lg font-semibold" style={{ color: "var(--accent-ink)" }}>
                Tản Văn &amp; Chữa Lành
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
                Tủ sách
              </div>
              <div className="font-serif text-lg font-semibold" style={{ color: "var(--accent-ink)" }}>
                Ấn Bản Chọn Lọc
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: VÒNG ASTROLABE XOAY + MÈO THIÊN THỂ MÀU NƯỚC SVG */}
        <div
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: "1000px" }}
          className="order-1 lg:order-2 relative flex items-center justify-center aspect-[1/1.08] w-full max-w-[500px] mx-auto"
        >
          {/* Hào quang nền */}
          <div
            className="pointer-events-none absolute inset-[4%] rounded-full blur-2xl animate-pulse"
            style={{ background: "var(--hero-glow)" }}
          />

          {/* Vòng Astrolabe xoay 2 chiều */}
          <svg
            className="pointer-events-none absolute -inset-[4%] h-[108%] w-[108%]"
            viewBox="0 0 500 500"
            fill="none"
            aria-hidden="true"
          >
            <g className="astrolabe-cw" stroke="var(--astrolabe-stroke)">
              <circle cx="250" cy="250" r="234" strokeWidth="0.9" strokeDasharray="3 6" />
              <circle cx="250" cy="250" r="218" strokeWidth="0.8" />
              <line x1="250" y1="16" x2="250" y2="34" strokeWidth="1.2" />
              <line x1="250" y1="466" x2="250" y2="484" strokeWidth="1.2" />
              <line x1="16" y1="250" x2="34" y2="250" strokeWidth="1.2" />
              <line x1="466" y1="250" x2="484" y2="250" strokeWidth="1.2" />
              <line x1="85" y1="85" x2="98" y2="98" strokeWidth="1" />
              <line x1="402" y1="402" x2="415" y2="415" strokeWidth="1" />
              <line x1="415" y1="85" x2="402" y2="98" strokeWidth="1" />
              <line x1="98" y1="402" x2="85" y2="415" strokeWidth="1" />
              <circle cx="250" cy="32" r="3.5" fill="#E8C36A" stroke="none" />
              <circle cx="468" cy="250" r="2.5" fill="#FDF0C4" stroke="none" />
              <circle cx="32" cy="250" r="2.5" fill="#FDF0C4" stroke="none" />
            </g>
            <g className="astrolabe-ccw" stroke="var(--astrolabe-stroke)">
              <circle cx="250" cy="250" r="192" strokeWidth="0.7" strokeDasharray="10 8" />
              <polygon points="250,58 416,346 84,346" strokeWidth="0.55" opacity="0.55" />
              <polygon points="250,442 84,154 416,154" strokeWidth="0.55" opacity="0.45" />
              <circle cx="250" cy="58" r="2.6" fill="#E8C36A" stroke="none" />
              <circle cx="250" cy="442" r="2.6" fill="#E8C36A" stroke="none" />
            </g>
          </svg>

          {/* Chú Mèo Thiên Thể Màu Nước SVG */}
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="cat-artwork-wrap relative z-10 w-[88%] max-w-[430px] cursor-pointer"
          >
            <svg
              viewBox="0 0 440 500"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Mèo Thiên Thể màu nước với vầng hào quang mặt trời và trăng lưỡi liềm dát vàng"
              className="w-full h-auto"
            >
              <defs>
                <filter id="heroWcSoft" x="-12%" y="-12%" width="124%" height="124%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={11} result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale={5} xChannelSelector="R" yChannelSelector="G" />
                </filter>

                <filter id="heroGoldGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <linearGradient id="heroRayGrad" x1="220" y1="30" x2="220" y2="290" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#35568E" />
                  <stop offset="48%" stopColor="#5B84BA" />
                  <stop offset="100%" stopColor="#264073" />
                </linearGradient>

                <radialGradient id="heroHeadWash" cx="50%" cy="68%" r="60%">
                  <stop offset="0%" stopColor="#F1EDE7" />
                  <stop offset="32%" stopColor="#DCE4EE" />
                  <stop offset="65%" stopColor="#7EA0CB" />
                  <stop offset="100%" stopColor="#274277" />
                </radialGradient>

                <radialGradient id="heroBodyWash" cx="46%" cy="32%" r="72%">
                  <stop offset="0%" stopColor="#6B93C5" />
                  <stop offset="38%" stopColor="#3F659E" />
                  <stop offset="72%" stopColor="#223A6E" />
                  <stop offset="100%" stopColor="#111F42" />
                </radialGradient>

                <linearGradient id="heroTailWash" x1="70" y1="430" x2="395" y2="390" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#182C58" />
                  <stop offset="45%" stopColor="#355B95" />
                  <stop offset="78%" stopColor="#6C94C4" />
                  <stop offset="100%" stopColor="#243F75" />
                </linearGradient>

                <linearGradient id="heroLegShadow" x1="220" y1="260" x2="220" y2="455" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#658EC2" stopOpacity="0.7" />
                  <stop offset="65%" stopColor="#2F5189" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#192D5A" stopOpacity="0.96" />
                </linearGradient>

                <linearGradient id="heroMoonGoldFoil" x1="175" y1="100" x2="262" y2="185" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF5CC">
                    <animate attributeName="stop-color" values="#FFF5CC;#E8BE5A;#FFF5CC" dur="4.5s" repeatCount="indefinite" />
                  </stop>
                  <stop offset="35%" stopColor="#F2C85B" />
                  <stop offset="72%" stopColor="#C98A1F" />
                  <stop offset="100%" stopColor="#F7DC88">
                    <animate attributeName="stop-color" values="#F7DC88;#B87814;#F7DC88" dur="4.5s" repeatCount="indefinite" />
                  </stop>
                </linearGradient>

                <linearGradient id="heroGoldLine" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FDF2C8" />
                  <stop offset="50%" stopColor="#E5B953" />
                  <stop offset="100%" stopColor="#C08926" />
                </linearGradient>

                <clipPath id="heroBodyClip">
                  <path d="M168 232 C164 265, 130 330, 114 398 C108 424, 122 446, 152 448 L294 448 C324 446, 336 420, 326 392 C308 332, 276 266, 272 232 Z" />
                </clipPath>
                <clipPath id="heroHeadClip">
                  <ellipse cx="220" cy="184" rx="84" ry="64" />
                </clipPath>
              </defs>

              {/* 1. Tia nắng màu nước lượn sóng quanh đầu */}
              <g className="sun-rays-group" filter="url(#heroWcSoft)">
                <path d="M210 124 C202 88, 224 58, 217 24 C232 54, 240 84, 232 124 Z" fill="url(#heroRayGrad)" />
                <path d="M180 132 C162 96, 174 62, 150 35 C182 54, 198 86, 202 128 Z" fill="url(#heroRayGrad)" opacity="0.92" />
                <path d="M242 128 C252 88, 274 62, 294 38 C288 74, 276 102, 260 134 Z" fill="url(#heroRayGrad)" opacity="0.94" />
                <path d="M148 150 C118 122, 110 88, 86 78 C118 82, 138 106, 162 138 Z" fill="url(#heroRayGrad)" opacity="0.88" />
                <path d="M138 176 C100 162, 86 144, 58 148 C84 128, 118 144, 148 164 Z" fill="url(#heroRayGrad)" opacity="0.92" />
                <path d="M138 202 C98 202, 74 186, 48 208 C76 174, 106 184, 142 190 Z" fill="url(#heroRayGrad)" opacity="0.95" />
                <path d="M148 224 C112 238, 92 240, 68 264 C86 232, 114 222, 146 212 Z" fill="url(#heroRayGrad)" opacity="0.85" />
                <path d="M164 242 C136 266, 126 286, 114 316 C120 278, 138 256, 158 232 Z" fill="url(#heroRayGrad)" opacity="0.88" />
                <path d="M292 148 C322 122, 336 96, 360 88 C334 106, 322 128, 302 154 Z" fill="url(#heroRayGrad)" opacity="0.88" />
                <path d="M302 174 C338 158, 356 146, 384 152 C356 134, 326 148, 296 164 Z" fill="url(#heroRayGrad)" opacity="0.94" />
                <path d="M302 200 C342 198, 368 188, 394 208 C366 178, 336 186, 298 188 Z" fill="url(#heroRayGrad)" opacity="0.92" />
                <path d="M292 222 C328 238, 346 244, 370 264 C350 232, 324 220, 294 210 Z" fill="url(#heroRayGrad)" opacity="0.86" />
                <path d="M278 240 C306 262, 316 284, 328 310 C318 276, 300 254, 282 230 Z" fill="url(#heroRayGrad)" opacity="0.86" />

                <g fill="#FDF0C4" opacity="0.9">
                  <path d="M219 72 L221 78 L227 80 L221 82 L219 88 L217 82 L211 80 L217 78 Z" className="twinkle-star" />
                  <path d="M342 184 L343.5 188 L347.5 189.5 L343.5 191 L342 195 L340.5 191 L336.5 189.5 L340.5 188 Z" className="twinkle-star delay-1" />
                  <path d="M98 184 L99.5 188 L103.5 189.5 L99.5 191 L98 195 L96.5 191 L92.5 189.5 L96.5 188 Z" className="twinkle-star delay-2" />
                  <circle cx="164" cy="70" r="2.2" />
                  <circle cx="272" cy="76" r="2" />
                  <circle cx="332" cy="148" r="3.6" fill="none" stroke="#F8E2A6" strokeWidth="0.9" />
                  <circle cx="104" cy="154" r="3.4" fill="none" stroke="#F8E2A6" strokeWidth="0.9" />
                </g>
              </g>

              {/* 2. Đuôi uốn cong ôm đế */}
              <path
                d="M278 446 L356 446 C394 446, 408 422, 404 398 C400 374, 378 362, 344 366 C322 369, 304 382, 294 396 L310 412 C322 396, 336 388, 352 388 C368 388, 378 396, 378 408 C378 422, 366 428, 344 428 L92 428 C66 428, 48 434, 46 448 C44 462, 68 468, 108 468 L346 468 C398 468, 424 444, 424 404"
                fill="none"
                stroke="url(#heroTailWash)"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M62 454 C112 464, 290 464, 354 462 C398 460, 418 434, 414 402"
                stroke="url(#heroGoldLine)"
                strokeWidth="1"
                strokeOpacity="0.72"
                fill="none"
              />

              {/* 3. Thân mèo loang màu chàm */}
              <path
                d="M168 232 C164 265, 130 330, 114 398 C108 424, 122 446, 152 448 L294 448 C324 446, 336 420, 326 392 C308 332, 276 266, 272 232 Z"
                fill="url(#heroBodyWash)"
              />

              <g clipPath="url(#heroBodyClip)" opacity="0.52">
                <ellipse cx="185" cy="295" rx="68" ry="52" fill="#8DB4DF" filter="url(#heroWcSoft)" />
                <ellipse cx="268" cy="365" rx="62" ry="68" fill="#132145" filter="url(#heroWcSoft)" />
                <ellipse cx="165" cy="395" rx="54" ry="44" fill="#5D92B6" filter="url(#heroWcSoft)" />
                <ellipse cx="225" cy="278" rx="44" ry="38" fill="#E8C36A" opacity="0.32" />
              </g>

              {/* Chân trước mảnh & bàn chân */}
              <path
                d="M174 276 C178 326, 188 386, 192 442 C192 454, 198 460, 207 460 C215 460, 219 452, 219 442 C218 386, 216 334, 216 296"
                fill="url(#heroLegShadow)"
                stroke="#A8C4E5"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <path
                d="M266 276 C262 326, 252 386, 248 442 C248 454, 242 460, 233 460 C225 460, 221 452, 221 442 C222 386, 224 334, 224 296"
                fill="url(#heroLegShadow)"
                stroke="#A8C4E5"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <ellipse cx="204" cy="452" rx="14" ry="8" fill="#9A727B" opacity="0.45" />
              <ellipse cx="236" cy="452" rx="14" ry="8" fill="#5A7EA6" opacity="0.42" />

              {/* 4. Chòm sao ngực phát sáng */}
              <g className="starburst-pulse" filter="url(#heroGoldGlow)">
                <circle cx="220" cy="282" r="24" stroke="url(#heroGoldLine)" strokeWidth="1.35" opacity="0.92" />
                <circle cx="220" cy="282" r="14" stroke="#FDF0C4" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.8" />
                <g stroke="url(#heroGoldLine)" strokeLinecap="round">
                  <line x1="220" y1="238" x2="220" y2="334" strokeWidth="1.5" />
                  <line x1="176" y1="282" x2="264" y2="282" strokeWidth="1.4" />
                  <line x1="188" y1="250" x2="252" y2="314" strokeWidth="1.2" />
                  <line x1="252" y1="250" x2="188" y2="314" strokeWidth="1.2" />
                  <line x1="201" y1="244" x2="239" y2="320" strokeWidth="0.8" opacity="0.85" />
                  <line x1="239" y1="244" x2="201" y2="320" strokeWidth="0.8" opacity="0.85" />
                  <line x1="182" y1="264" x2="258" y2="300" strokeWidth="0.8" opacity="0.85" />
                  <line x1="258" y1="264" x2="182" y2="300" strokeWidth="0.8" opacity="0.85" />
                </g>
                <circle cx="220" cy="282" r="4.2" fill="#FFF7D6" />
              </g>

              {/* Chòm sao phụ & bụi vàng trên thân/đuôi */}
              <g fill="#F8E2A6" stroke="#E8C36A">
                <g opacity="0.82" strokeWidth="1">
                  <circle cx="292" cy="368" r="14" fill="none" />
                  <line x1="292" y1="344" x2="292" y2="392" />
                  <line x1="268" y1="368" x2="316" y2="368" />
                  <line x1="276" y1="352" x2="308" y2="384" />
                  <line x1="308" y1="352" x2="276" y2="384" />
                </g>
                <path d="M148 370 C142 372, 141 380, 147 383 C143 385, 136 381, 136 375 C136 369, 143 366, 148 370 Z" stroke="none" opacity="0.8" />
                <path d="M138 408 L140 414 L146 416 L140 418 L138 424 L136 418 L130 416 L136 414 Z" stroke="none" className="twinkle-star delay-1" />
                <path d="M114 456 L116 462 L122 464 L116 466 L114 472 L112 466 L106 464 L112 462 Z" stroke="none" className="twinkle-star delay-2" />
                <path d="M388 424 L390 429 L395 431 L390 433 L388 438 L386 433 L381 431 L386 429 Z" stroke="none" className="twinkle-star delay-3" />
                <circle cx="195" cy="336" r="1.6" stroke="none" />
                <circle cx="242" cy="330" r="1.4" stroke="none" />
                <circle cx="220" cy="356" r="1.5" stroke="none" />
                <circle cx="158" cy="342" r="1.3" stroke="none" />
                <circle cx="284" cy="408" r="1.8" stroke="none" />
                <circle cx="80" cy="454" r="3.4" fill="none" strokeWidth="1" />
              </g>

              {/* 5. Tai nhọn & nét lông mảnh */}
              <path d="M144 176 L130 100 L194 136 Z" fill="#1F3666" stroke="#FDF0C4" strokeWidth="0.9" strokeOpacity="0.7" />
              <path d="M148 168 L138 114 L182 140 Z" fill="#3C5E96" opacity="0.82" />
              <g stroke="#F4EFE6" strokeWidth="0.85" strokeOpacity="0.75" strokeLinecap="round">
                <line x1="143" y1="126" x2="176" y2="146" />
                <line x1="145" y1="134" x2="174" y2="152" />
                <line x1="147" y1="142" x2="171" y2="158" />
                <line x1="149" y1="150" x2="167" y2="163" />
              </g>

              <path d="M296 176 L310 100 L246 136 Z" fill="#1F3666" stroke="#FDF0C4" strokeWidth="0.9" strokeOpacity="0.7" />
              <path d="M292 168 L302 114 L258 140 Z" fill="#3C5E96" opacity="0.82" />
              <g stroke="#F4EFE6" strokeWidth="0.85" strokeOpacity="0.75" strokeLinecap="round">
                <line x1="297" y1="126" x2="264" y2="146" />
                <line x1="295" y1="134" x2="266" y2="152" />
                <line x1="293" y1="142" x2="269" y2="158" />
                <line x1="291" y1="150" x2="273" y2="163" />
              </g>

              {/* 6. Đầu mèo loang màu nước */}
              <ellipse cx="220" cy="184" rx="84" ry="64" fill="url(#heroHeadWash)" stroke="#FDF2CE" strokeWidth="1" strokeOpacity="0.55" />
              <g clipPath="url(#heroHeadClip)" opacity="0.46">
                <ellipse cx="164" cy="158" rx="46" ry="38" fill="#2A467C" filter="url(#heroWcSoft)" />
                <ellipse cx="276" cy="158" rx="46" ry="38" fill="#2B487E" filter="url(#heroWcSoft)" />
                <ellipse cx="220" cy="212" rx="68" ry="32" fill="#FFFBF4" />
                <ellipse cx="165" cy="204" rx="22" ry="14" fill="#F2D8A0" opacity="0.55" />
              </g>

              {/* 7. Vầng trăng lưỡi liềm nhũ vàng trên trán */}
              <g filter="url(#heroGoldGlow)">
                <path
                  d="M234 114 C208 112, 186 132, 186 158 C186 184, 208 202, 236 198 C246 196, 255 191, 261 184 C244 190, 224 182, 217 166 C210 148, 218 128, 236 121 C242 118, 248 117, 254 118 C248 115, 241 114, 234 114 Z"
                  fill="url(#heroMoonGoldFoil)"
                  stroke="#FFF4CC"
                  strokeWidth="1.1"
                />
                <path d="M202 146 C198 160, 204 176, 218 184" stroke="#FFF9DF" strokeWidth="1.2" strokeOpacity="0.72" strokeLinecap="round" fill="none" />
                <path d="M210 128 C203 136, 198 148, 198 160" stroke="#B27316" strokeWidth="0.9" strokeOpacity="0.55" strokeLinecap="round" fill="none" />
              </g>

              {/* 8. Mắt khép hờ, mi mảnh, mũi hồng & râu trắng ánh kim */}
              <path d="M158 196 Q180 205 202 199" stroke="#221D29" strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <g stroke="#2B2535" strokeWidth="0.9" strokeLinecap="round">
                <line x1="162" y1="198" x2="156" y2="203" />
                <line x1="168" y1="200" x2="163" y2="206" />
                <line x1="175" y1="202" x2="171" y2="208" />
                <line x1="182" y1="203" x2="180" y2="209" />
                <line x1="190" y1="202" x2="190" y2="208" />
                <line x1="197" y1="201" x2="199" y2="206" />
              </g>

              <path d="M238 199 Q260 205 282 196" stroke="#221D29" strokeWidth="2.1" strokeLinecap="round" fill="none" />
              <g stroke="#2B2535" strokeWidth="0.9" strokeLinecap="round">
                <line x1="278" y1="198" x2="284" y2="203" />
                <line x1="272" y1="200" x2="277" y2="206" />
                <line x1="265" y1="202" x2="269" y2="208" />
                <line x1="258" y1="203" x2="260" y2="209" />
                <line x1="250" y1="202" x2="250" y2="208" />
                <line x1="243" y1="201" x2="241" y2="206" />
              </g>

              <path d="M215 214 Q220 212 225 214 L220 220 Z" fill="#E39B9B" />
              <path d="M220 220 L220 225" stroke="#5D4B55" strokeWidth="1.1" strokeLinecap="round" />
              <path d="M202 227 Q211 234 220 225 Q229 234 238 227" stroke="#5D4B55" strokeWidth="1.25" strokeLinecap="round" fill="none" />

              <g stroke="#F8F0DE" strokeWidth="0.95" strokeOpacity="0.88" strokeLinecap="round">
                <line x1="176" y1="216" x2="108" y2="212" />
                <line x1="176" y1="221" x2="104" y2="224" />
                <line x1="178" y1="226" x2="116" y2="238" />
                <line x1="264" y1="216" x2="332" y2="212" />
                <line x1="264" y1="221" x2="336" y2="224" />
                <line x1="262" y1="226" x2="324" y2="238" />
              </g>
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
}