"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  base: number;
  phase: number;
  speed: number;
};

type Meteor = {
  x: number;
  y: number;
  len: number;
  speed: number;
  life: number;
  maxLife: number;
};

/** پس‌زمینه کهکشانی: ستاره چشمک‌زن + راه شیری + شهاب */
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
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let t = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent?.clientWidth || window.innerWidth;
      h = parent?.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(180, Math.floor((w * h) / 9000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.3,
        base: Math.random() * 0.5 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.2 + 0.4,
      }));
    };

    const spawnMeteor = () => {
      if (meteors.length > 3) return;
      meteors.push({
        x: Math.random() * w * 0.9,
        y: Math.random() * h * 0.35,
        len: 60 + Math.random() * 90,
        speed: 3.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 50 + Math.random() * 40,
      });
    };

    const drawMilkyWay = () => {
      // باند راه شیری مورب و نرم
      const g = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
      g.addColorStop(0, "rgba(212,175,122,0)");
      g.addColorStop(0.35, "rgba(212,175,122,0.04)");
      g.addColorStop(0.5, "rgba(245,240,235,0.06)");
      g.addColorStop(0.65, "rgba(212,175,122,0.05)");
      g.addColorStop(1, "rgba(212,175,122,0)");

      ctx.save();
      ctx.translate(w * 0.5, h * 0.45);
      ctx.rotate(-0.35);
      ctx.translate(-w * 0.5, -h * 0.45);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * 0.7, h * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // خطوط نازک طلایی داخل باند
      for (let i = 0; i < 5; i++) {
        const yy = h * 0.42 + i * 8;
        ctx.strokeStyle = `rgba(212,175,122,${0.03 + i * 0.008})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(w * 0.05, yy + Math.sin(t * 0.002 + i) * 3);
        for (let x = 0; x <= w; x += 20) {
          ctx.lineTo(
            x,
            yy + Math.sin(x * 0.01 + t * 0.003 + i) * 4 + Math.sin(x * 0.004) * 6
          );
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      // گرادیان عمق آسمان
      const sky = ctx.createRadialGradient(
        w * 0.5,
        h * 0.3,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.8
      );
      sky.addColorStop(0, "rgba(26,23,21,0.35)");
      sky.addColorStop(1, "rgba(15,13,12,0)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      drawMilkyWay();

      // ستاره‌ها
      for (const s of stars) {
        const twinkle =
          s.base +
          Math.sin(t * 0.02 * s.speed + s.phase) * 0.35 +
          Math.sin(t * 0.05 * s.speed + s.phase * 1.7) * 0.15;
        const alpha = Math.max(0.08, Math.min(1, twinkle));
        ctx.beginPath();
        ctx.fillStyle = `rgba(245,240,235,${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // درخشش ملایم ستاره‌های درشت‌تر
        if (s.r > 1 && alpha > 0.6) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(212,175,122,${alpha * 0.25})`;
          ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // شهاب‌سنگ‌ها
      if (Math.random() < 0.008) spawnMeteor();

      meteors = meteors.filter((m) => m.life < m.maxLife);
      for (const m of meteors) {
        m.life += 1;
        m.x += m.speed * 1.4;
        m.y += m.speed * 0.75;
        const fade = 1 - m.life / m.maxLife;
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.len * 0.9,
          m.y - m.len * 0.5
        );
        grad.addColorStop(0, `rgba(245,240,235,${0.85 * fade})`);
        grad.addColorStop(0.4, `rgba(212,175,122,${0.45 * fade})`);
        grad.addColorStop(1, "rgba(212,175,122,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.len * 0.9, m.y - m.len * 0.5);
        ctx.stroke();

        // سر شهاب
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,250,240,${0.9 * fade})`;
        ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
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
