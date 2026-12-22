"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "avorgan_intro_seen";
const LETTER_STEP = 0.07;

function Letters({
  text,
  start,
  className,
}: {
  text: string;
  start: number;
  className: string;
}) {
  return (
    <span className={className}>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="intro-letter"
          style={{ animationDelay: `${(start + i * LETTER_STEP).toFixed(2)}s` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

export function IntroSplash() {
  const [phase, setPhase] = useState<"hidden" | "show" | "exit">("hidden");

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      if (localStorage.getItem(STORAGE_KEY)) return;

      setPhase("show");

      const exitTimer = setTimeout(() => setPhase("exit"), 2600);
      const hideTimer = setTimeout(() => {
        setPhase("hidden");
        localStorage.setItem(STORAGE_KEY, "1");
      }, 3400);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(hideTimer);
      };
    } catch {
      // localStorage blocked — skip intro
    }
  }, []);

  if (phase === "hidden") return null;

  const beautyStart = 0.5 + "Avorgan".length * LETTER_STEP + 0.12;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-brand-bg transition-opacity duration-700 ${
        phase === "exit" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={phase === "exit"}
    >
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl intro-glow"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute h-96 w-96 rounded-full border border-brand-gold/10 intro-ring"
        aria-hidden
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        <p className="intro-fade-up mb-4 text-[11px] tracking-[0.4em] text-brand-gold-light/80 uppercase">
          Welcome to
        </p>

        <h1
          dir="ltr"
          className="font-display text-[clamp(2.25rem,7vw,4rem)] leading-none font-medium tracking-[0.14em]"
        >
          <Letters text="Avorgan" start={0.5} className="text-brand-gold" />
          <span className="inline-block w-[0.35em]" />
          <Letters text="Beauty" start={beautyStart} className="text-brand-cream" />
        </h1>

        <div className="intro-line mt-7 h-px bg-gradient-to-l from-transparent via-brand-gold to-transparent" />

        <p className="intro-fade-up-delay mt-6 text-sm tracking-wide text-brand-muted">
          سیستم حرفه‌ای دیپ پودر
        </p>
      </div>

      <div
        className="pointer-events-none absolute bottom-12 h-px w-40 overflow-hidden bg-brand-border"
        aria-hidden
      >
        <div className="intro-progress h-full w-full bg-brand-gold" />
      </div>
    </div>
  );
}
