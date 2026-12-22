"use client";

import { useEffect, useRef } from "react";

/**
 * آسمان با صورت‌های فلکی قابل تشخیص:
 * دب اکبر (Big Dipper)، ذات‌الکرسی (Cassiopeia)، بخشی از جبار (Orion)
 */

type Pt = { x: number; y: number; r?: number; bright?: boolean };

// مختصات نسبی ۰..۱ — بعداً به پیکسل تبدیل می‌شوند
const BIG_DIPPER: Pt[] = [
  { x: 0.12, y: 0.22, r: 2.2, bright: true }, // Dubhe
  { x: 0.18, y: 0.18, r: 2.0, bright: true }, // Merak
  { x: 0.24, y: 0.20, r: 1.8 }, // Phecda
  { x: 0.28, y: 0.26, r: 1.9, bright: true }, // Megrez
  { x: 0.34, y: 0.28, r: 2.1, bright: true }, // Alioth
  { x: 0.40, y: 0.24, r: 2.4, bright: true }, // Mizar
  { x: 0.46, y: 0.20, r: 2.0, bright: true }, // Alkaid
];

const BIG_DIPPER_LINES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0], // کاسه
  [3, 4],
  [4, 5],
  [5, 6], // دسته
];

// ذات‌الکرسی — شکل W
const CASSIOPEIA: Pt[] = [
  { x: 0.62, y: 0.16, r: 1.8, bright: true },
  { x: 0.68, y: 0.22, r: 1.6 },
  { x: 0.74, y: 0.15, r: 2.0, bright: true },
  { x: 0.80, y: 0.23, r: 1.7 },
  { x: 0.86, y: 0.17, r: 1.9, bright: true },
];

const CASSIOPEIA_LINES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
];

// کمربند جبار + چند ستاره
const ORION: Pt[] = [
  { x: 0.72, y: 0.55, r: 2.2, bright: true }, // Betelgeuse-ish
  { x: 0.78, y: 0.62, r: 1.5 },
  { x: 0.82, y: 0.64, r: 1.6 }, // belt
  { x: 0.86, y: 0.66, r: 1.5 },
  { x: 0.90, y: 0.72, r: 2.0, bright: true }, // Rigel-ish
  { x: 0.76, y: 0.70, r: 1.4 },
];

const ORION_LINES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
];

function toPx(p: Pt, w: number, h: number) {
  return { x: p.x * w, y: p.y * h, r: p.r ?? 1.5, bright: !!p.bright };
}

export function GalaxySky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let t = 0;

    // ستاره‌های پس‌زمینه پراکنده (کم‌رنگ)
    let bgStars: { x: number; y: number; r: number; phase: number; speed: number }[] =
      [];

    // شهاب
    let meteors: {
      x: number;
      y: number;
      len: number;
      speed: number;
      life: number;
      max: number;
    }[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent?.clientWidth || window.innerWidth;
      h = Math.max(parent?.clientHeight || 600, 500);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgStars = Array.from({ length: 70 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 0.9 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.8,
      }));
    };

    const drawConstellation = (
      points: Pt[],
      lines: [number, number][],
      label: string,
      labelAt: { x: number; y: number }
    ) => {
      const pts = points.map((p) => toPx(p, w, h));

      // خطوط اتصال — خیلی ظریف طلایی
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      for (const [a, b] of lines) {
        const p1 = pts[a];
        const p2 = pts[b];
        const g = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        g.addColorStop(0, "rgba(212,175,122,0.15)");
        g.addColorStop(0.5, "rgba(212,175,122,0.35)");
        g.addColorStop(1, "rgba(212,175,122,0.15)");
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // ستاره‌های صورت فلکی
      pts.forEach((p, i) => {
        const tw =
          0.55 +
          Math.sin(t * 0.025 + i * 1.1) * 0.25 +
          Math.sin(t * 0.04 + i * 0.7) * 0.12;
        const alpha = Math.max(0.35, Math.min(1, tw));

        // هاله
        if (p.bright) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(212,175,122,${0.12 * alpha})`;
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // هسته
        ctx.beginPath();
        ctx.fillStyle = `rgba(245,240,235,${alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        // صلیب نوری خیلی کم برای ستاره‌های درخشان
        if (p.bright && alpha > 0.7) {
          ctx.strokeStyle = `rgba(212,175,122,${0.25 * alpha})`;
          ctx.lineWidth = 0.6;
          const arm = p.r * 4;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      });

      // برچسب فارسی صورت فلکی
      ctx.font = `${Math.max(11, w * 0.012)}px sans-serif`;
      ctx.fillStyle = "rgba(212,175,122,0.45)";
      ctx.textAlign = "center";
      ctx.fillText(label, labelAt.x * w, labelAt.y * h);
    };

    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // گرادیان آسمان خیلی ملایم
      const sky = ctx.createRadialGradient(
        w * 0.35,
        h * 0.25,
        0,
        w * 0.5,
        h * 0.4,
        Math.max(w, h) * 0.7
      );
      sky.addColorStop(0, "rgba(30,26,24,0.4)");
      sky.addColorStop(1, "rgba(10,9,8,0)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // ستاره‌های پس‌زمینه
      for (const s of bgStars) {
        const a =
          0.15 +
          Math.sin(t * 0.015 * s.speed + s.phase) * 0.12 +
          Math.sin(t * 0.03 + s.phase) * 0.08;
        ctx.beginPath();
        ctx.fillStyle = `rgba(245,240,235,${Math.max(0.05, a)})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // صورت‌های فلکی
      drawConstellation(BIG_DIPPER, BIG_DIPPER_LINES, "دبّ اکبر", {
        x: 0.28,
        y: 0.34,
      });
      drawConstellation(CASSIOPEIA, CASSIOPEIA_LINES, "ذات‌الکرسی", {
        x: 0.74,
        y: 0.30,
      });
      drawConstellation(ORION, ORION_LINES, "جبار", { x: 0.82, y: 0.78 });

      // شهاب گاه‌به‌گاه
      if (Math.random() < 0.006 && meteors.length < 2) {
        meteors.push({
          x: Math.random() * w * 0.7,
          y: Math.random() * h * 0.3,
          len: 50 + Math.random() * 70,
          speed: 2.8 + Math.random() * 2,
          life: 0,
          max: 55 + Math.random() * 30,
        });
      }

      meteors = meteors.filter((m) => m.life < m.max);
      for (const m of meteors) {
        m.life++;
        m.x += m.speed * 1.3;
        m.y += m.speed * 0.7;
        const fade = 1 - m.life / m.max;
        const g = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.len * 0.85,
          m.y - m.len * 0.45
        );
        g.addColorStop(0, `rgba(255,250,240,${0.8 * fade})`);
        g.addColorStop(0.5, `rgba(212,175,122,${0.35 * fade})`);
        g.addColorStop(1, "rgba(212,175,122,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len * 0.85, m.y - m.len * 0.45);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
