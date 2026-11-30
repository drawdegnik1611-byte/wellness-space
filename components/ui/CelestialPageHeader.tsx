"use client";

import { motion } from "framer-motion";
import CelestialDecorations from "@/components/ui/CelestialDecorations";

interface CelestialPageHeaderProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
}

export default function CelestialPageHeader({
  eyebrow,
  title,
  highlight,
  description,
}: CelestialPageHeaderProps) {
  return (
    <section className="relative overflow-hidden pt-32 pb-14 md:pt-40 md:pb-16 px-6 text-center">
      {/* Tái sử dụng dây trăng sao treo ở hai góc */}
      <CelestialDecorations
        showAstrolabe={false}
        showHangingCharms={true}
        showConstellations={false}
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.26em]"
          style={{ color: "var(--accent-ink)" }}
        >
          <span>✦ {eyebrow} ✦</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-serif text-5xl sm:text-6xl md:text-7xl font-semibold leading-[1.15]"
          style={{ color: "var(--text-primary)" }}
        >
          {title}{" "}
          {highlight && (
            <span className="gold-shimmer-text italic">{highlight}</span>
          )}
        </motion.h1>

        <div className="celestial-divider" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#E8C36A">
            <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
          </svg>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mx-auto mt-6 max-w-2xl font-sans text-sm sm:text-base font-light leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {description}
        </motion.p>
      </div>
    </section>
  );
}