"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export default function ReadingProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background:
          "linear-gradient(90deg, #B58225 0%, #E8C36A 50%, #FFF7D6 100%)",
        boxShadow: "0 0 12px rgba(232, 195, 106, 0.7)",
      }}
      className="fixed left-0 top-0 z-[60] h-[2.5px] w-full origin-left"
    />
  );
}