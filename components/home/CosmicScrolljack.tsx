"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useCelestial } from "@/components/providers/CelestialProvider";
import CelestialHoverWrapper from "@/components/ui/CelestialHoverWrapper";
import CelestialBookCard, { MAGIC_BOOKS } from "@/components/shop/CelestialBookCard";
import StretchingCatArt from "@/components/ui/StretchingCatArt";
import CelestialMoonArt from "@/components/ui/CelestialMoonArt";
import CelestialStarArt from "@/components/ui/CelestialStarArt";
import CelestialDecorations from "@/components/ui/CelestialDecorations";
export default function CosmicScrolljack() {
  const { playChime } = useCelestial();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const moonScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 2.4, 4.6]);
  const moonOpacity = useTransform(scrollYProgress, [0, 0.5, 0.9, 1], [0.25, 0.65, 0, 0]);

  // Chặng 1: 0 -> 0.27 (ngắt hẳn từ 0.29)
  const opacity1 = useTransform(scrollYProgress, [0, 0.16, 0.27, 1], [1, 1, 0, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.27, 1], [0, -80, -80]);
  const display1 = useTransform(scrollYProgress, (v): "flex" | "none" =>
    v >= 0.29 ? "none" : "flex"
  );

  // Chặng 2: 0.33 -> 0.67 (đệm sạch hai đầu)
  const opacity2 = useTransform(
    scrollYProgress,
    [0, 0.33, 0.42, 0.58, 0.67, 1],
    [0, 0, 1, 1, 0, 0]
  );
  const y2 = useTransform(
    scrollYProgress,
    [0, 0.33, 0.42, 0.58, 0.67, 1],
    [80, 80, 0, 0, -80, -80]
  );
  const display2 = useTransform(scrollYProgress, (v): "flex" | "none" =>
    v < 0.31 || v > 0.69 ? "none" : "flex"
  );

  // Chặng 3: 0.72 -> 1
  const opacity3 = useTransform(scrollYProgress, [0, 0.72, 0.82, 1], [0, 0, 1, 1]);
  const y3 = useTransform(scrollYProgress, [0, 0.72, 0.82, 1], [80, 80, 0, 0]);
  const display3 = useTransform(scrollYProgress, (v): "flex" | "none" =>
    v < 0.7 ? "none" : "flex"
  );

  return (
    <section ref={containerRef} className="relative h-[300vh] w-full bg-transparent">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-6">
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[95px]"
          style={{
            scale: moonScale,
            opacity: moonOpacity,
            background: "var(--hero-glow)",
          }}
        />

        {/* CHẶNG 1: MÈO THIÊN THỂ VƯƠN MÌNH */}
        <motion.div
          style={{ opacity: opacity1, y: y1, display: display1 }}
          className="absolute inset-0 isolate flex w-full flex-col items-center justify-center px-6 text-center"
        >
          <CelestialDecorations />

          <div className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-center">
            <div className="mb-2 md:mb-4">
              <CelestialHoverWrapper
                className="h-52 w-80 sm:h-64 sm:w-[400px] md:h-[310px] md:w-[480px]"
                glowColor="rgba(232, 195, 106, 0.58)"
                floatOffset={-12}
                floatDuration={4.8}
                onClick={() => playChime(0)}
              >
                {(isHovered) => <StretchingCatArt isHovered={isHovered} />}
              </CelestialHoverWrapper>
            </div>

            <span
              className="mb-2 text-[11px] uppercase tracking-[0.26em]"
              style={{ color: "var(--accent-ink)" }}
            >
              ✦ Nhịp Thở Ngân Hà ✦
            </span>

            <h2 className="font-serif text-4xl md:text-6xl font-bold gold-shimmer-text leading-[1.2] py-1">
              Vũ trụ không vội vã
            </h2>

            <div className="celestial-divider" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#E8C36A">
                <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
              </svg>
            </div>

            <p
              className="mt-4 md:mt-5 max-w-2xl font-sans text-base sm:text-lg md:text-xl font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              Những vì sao mất hàng triệu năm để mang ánh sáng tới thế giới này.
              Tại góc nhỏ này, bạn cũng có quyền thả chậm nhịp thở của mình.
            </p>
          </div>
        </motion.div>

        {/* CHẶNG 2: MẶT TRĂNG VÀ LA BÀN TINH TÚ */}
        <motion.div
          style={{ opacity: opacity2, y: y2, display: display2 }}
          className="absolute isolate flex w-full max-w-6xl items-center justify-center"
        >
          <div className="hidden md:block absolute left-6 lg:left-10">
            <CelestialHoverWrapper
              className="h-52 w-52 lg:h-60 lg:w-60"
              glowColor="rgba(150, 123, 182, 0.55)"
              floatOffset={-15}
              floatDuration={4.2}
              onClick={() => playChime(2)}
            >
              <CelestialMoonArt />
            </CelestialHoverWrapper>
          </div>

          <div className="flex max-w-2xl flex-col items-center text-center z-10 px-4">
            <span
              className="mb-3 text-xs uppercase tracking-[0.24em]"
              style={{ color: "var(--accent-ink)" }}
            >
              ✦ Nhịp Điệu Chậm Rãi ✦
            </span>
            <h2 className="font-serif text-4xl md:text-6xl font-bold gold-shimmer-text leading-[1.2] py-1">
              Chữa lành qua con chữ
            </h2>
            <p
              className="mt-6 font-sans text-base sm:text-lg md:text-xl font-light"
              style={{ color: "var(--text-secondary)" }}
            >
              Hãy lướt qua những dòng tản văn như cách cơn gió thoảng qua đồi oải hương.
              Để chữ tự tìm đến tim và vỗ về tâm trí bạn.
            </p>
          </div>

          <div className="hidden md:block absolute right-6 lg:right-10">
            <CelestialHoverWrapper
              className="h-48 w-48 lg:h-56 lg:w-56"
              glowColor="rgba(232, 195, 106, 0.5)"
              floatOffset={15}
              floatDuration={5}
              onClick={() => playChime(4)}
            >
              <CelestialStarArt />
            </CelestialHoverWrapper>
          </div>
        </motion.div>

        {/* CHẶNG 3: 3 CUỐN SÁCH BÌA CỨNG DẬP NHŨ VÀNG */}
        <motion.div
          style={{ opacity: opacity3, y: y3, display: display3 }}
          className="absolute isolate flex w-full max-w-4xl flex-col items-center text-center"
        >
          <h2 className="font-script text-7xl md:text-9xl gold-shimmer-text leading-[1.25] py-3 px-2 mb-2">
            Khám phá Tủ Sách
          </h2>
          <p
            className="mb-10 font-sans text-base sm:text-lg md:text-xl font-light"
            style={{ color: "var(--text-secondary)" }}
          >
            Nơi lưu giữ những tinh hoa đúc kết từ chiêm nghiệm.
          </p>

          <div className="flex items-end justify-center -space-x-3 sm:space-x-4 md:space-x-6 mb-12 pt-4">
            {MAGIC_BOOKS.map((book, idx) => (
              <CelestialBookCard
                key={book.title}
                book={book}
                onClick={() => playChime(idx + 1)}
              />
            ))}
          </div>

          <Link
            href="/tu-sach"
            onClick={() => playChime(3)}
            className="btn-gold rounded-full px-10 py-4 font-sans text-sm font-semibold uppercase tracking-widest"
          >
            ✦ Mở Tủ Sách
          </Link>
        </motion.div>
      </div>
    </section>
  );
}