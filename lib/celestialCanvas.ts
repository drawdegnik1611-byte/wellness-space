import type { CelestialTheme } from "@/components/providers/CelestialProvider";

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
  isGold: boolean;
  isDiamond: boolean;
}

interface Nebula {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  hue: "violet" | "cerulean" | "gold";
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  isStar: boolean;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

export interface CelestialEngineOptions {
  getTheme: () => CelestialTheme;
  onEmptyAreaClick?: () => void;
}

export function createCelestialEngine(
  canvas: HTMLCanvasElement,
  options: CelestialEngineOptions
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { destroy: () => {} };

  let width = 0;
  let height = 0;
  let animId = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointer = { x: -999, y: -999, active: false };
  let stars: Star[] = [];
  let nebulae: Nebula[] = [];
  const trailParticles: Particle[] = [];
  const ripples: Ripple[] = [];

  const initScene = () => {
    const baseRadius = Math.max(width, height);
    nebulae = [
      { x: width * 0.18, y: height * 0.22, r: baseRadius * 0.35, vx: 0.12, vy: 0.06, hue: "violet" },
      { x: width * 0.78, y: height * 0.32, r: baseRadius * 0.3, vx: -0.1, vy: 0.08, hue: "cerulean" },
      { x: width * 0.52, y: height * 0.78, r: baseRadius * 0.36, vx: 0.08, vy: -0.07, hue: "gold" },
    ];

    const starCount = Math.min(95, Math.max(40, Math.floor((width * height) / 16000)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      baseAlpha: Math.random() * 0.55 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      isGold: Math.random() > 0.36,
      isDiamond: Math.random() > 0.84,
    }));
  };

  const resizeCanvas = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initScene();
  };

  const spawnStardust = (x: number, y: number, count = 1, burst = false) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? Math.random() * 2.6 + 0.8 : Math.random() * 0.65 + 0.15;
      trailParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.22,
        size: burst ? Math.random() * 2.5 + 1.1 : Math.random() * 1.6 + 0.7,
        life: 1,
        decay: burst ? Math.random() * 0.02 + 0.015 : Math.random() * 0.024 + 0.018,
        isStar: burst && Math.random() > 0.45,
      });
    }
    if (trailParticles.length > 140) {
      trailParticles.splice(0, trailParticles.length - 140);
    }
  };

  const spawnRipple = (x: number, y: number) => {
    ripples.push({ x, y, r: 6, maxR: 88, alpha: 0.7 });
    spawnStardust(x, y, 12, true);
  };

  const drawFourPointStar = (
    x: number,
    y: number,
    size: number,
    color: string,
    alpha: number
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 2.2);
    ctx.quadraticCurveTo(x, y, x + size * 2.2, y);
    ctx.quadraticCurveTo(x, y, x, y + size * 2.2);
    ctx.quadraticCurveTo(x, y, x - size * 2.2, y);
    ctx.quadraticCurveTo(x, y, x, y - size * 2.2);
    ctx.fill();
    ctx.restore();
  };

  const drawNebulae = (isParchment: boolean) => {
    nebulae.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -n.r * 0.4 || n.x > width + n.r * 0.4) n.vx *= -1;
      if (n.y < -n.r * 0.4 || n.y > height + n.r * 0.4) n.vy *= -1;

      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      if (isParchment) {
        grad.addColorStop(
          0,
          n.hue === "violet"
            ? "rgba(150, 123, 182, 0.14)"
            : n.hue === "cerulean"
            ? "rgba(78, 115, 168, 0.11)"
            : "rgba(223, 177, 82, 0.14)"
        );
        grad.addColorStop(1, "rgba(250, 248, 245, 0)");
      } else {
        grad.addColorStop(
          0,
          n.hue === "violet"
            ? "rgba(92, 62, 150, 0.24)"
            : n.hue === "cerulean"
            ? "rgba(62, 102, 168, 0.18)"
            : "rgba(232, 195, 106, 0.11)"
        );
        grad.addColorStop(1, "rgba(10, 16, 34, 0)");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawStarsAndConstellations = (isParchment: boolean) => {
    const nearStars: { star: Star; dist: number }[] = [];

    stars.forEach((s) => {
      s.phase += s.speed;
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = width;
      if (s.x > width) s.x = 0;
      if (s.y < 0) s.y = height;
      if (s.y > height) s.y = 0;

      const pulse = 0.5 + 0.5 * Math.sin(s.phase);
      const alpha = s.baseAlpha * (0.45 + 0.55 * pulse) * (isParchment ? 0.65 : 1);
      const color = isParchment
        ? s.isGold
          ? "#B98222"
          : "#6F5A9E"
        : s.isGold
        ? "#F8E2A6"
        : "#CFE0FA";

      if (s.isDiamond) {
        drawFourPointStar(s.x, s.y, s.r * 1.3, color, alpha);
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (pointer.active) {
        const dist = Math.hypot(pointer.x - s.x, pointer.y - s.y);
        if (dist < 140) nearStars.push({ star: s, dist });
      }
    });

    if (pointer.active && nearStars.length > 0) {
      ctx.save();
      ctx.lineWidth = 0.75;
      for (let i = 0; i < nearStars.length; i++) {
        const a = nearStars[i];
        const lineAlpha = (1 - a.dist / 140) * (isParchment ? 0.32 : 0.38);
        ctx.strokeStyle = isParchment
          ? `rgba(176, 122, 28, ${lineAlpha})`
          : `rgba(232, 195, 106, ${lineAlpha})`;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(a.star.x, a.star.y);
        ctx.stroke();

        for (let j = i + 1; j < nearStars.length; j++) {
          const b = nearStars[j];
          if (Math.hypot(a.star.x - b.star.x, a.star.y - b.star.y) < 100) {
            ctx.beginPath();
            ctx.moveTo(a.star.x, a.star.y);
            ctx.lineTo(b.star.x, b.star.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
  };

  const drawParticlesAndRipples = (isParchment: boolean) => {
    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        trailParticles.splice(i, 1);
        continue;
      }

      const pColor = isParchment ? "#C68C25" : "#FDF0C4";
      if (p.isStar) {
        drawFourPointStar(p.x, p.y, p.size * 1.2, pColor, p.life);
      } else {
        ctx.save();
        ctx.globalAlpha = p.life * 0.85;
        ctx.fillStyle = pColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r += 2.3;
      r.alpha *= 0.94;
      if (r.alpha < 0.02 || r.r >= r.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = isParchment
        ? `rgba(181, 130, 37, ${r.alpha})`
        : `rgba(232, 195, 106, ${r.alpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };

  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    const isParchment = options.getTheme() === "parchment";

    drawNebulae(isParchment);
    drawStarsAndConstellations(isParchment);
    drawParticlesAndRipples(isParchment);

    animId = requestAnimationFrame(animate);
  };

  let lastTrailTime = 0;
  const onMouseMove = (e: MouseEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    const now = performance.now();
    if (now - lastTrailTime > 28) {
      spawnStardust(pointer.x, pointer.y, 1, false);
      lastTrailTime = now;
    }
  };

  const onMouseLeave = () => {
    pointer.active = false;
  };

  const onClick = (e: MouseEvent) => {
    spawnRipple(e.clientX, e.clientY);
    const target = e.target as HTMLElement | null;
    if (!target?.closest("button, a, input, textarea")) {
      options.onEmptyAreaClick?.();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches[0]) {
      spawnRipple(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  resizeCanvas();
  animate();

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("mouseleave", onMouseLeave);
  window.addEventListener("click", onClick);
  window.addEventListener("touchstart", onTouchStart, { passive: true });

  return {
    destroy: () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("click", onClick);
      window.removeEventListener("touchstart", onTouchStart);
    },
  };
}