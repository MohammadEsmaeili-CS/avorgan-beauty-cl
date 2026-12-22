"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "avorgan_intro_seen";

export function IntroSplash() {
  const [phase, setPhase] = useState<"hidden" | "show" | "exit">("hidden");

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      if (localStorage.getItem(STORAGE_KEY)) return;

      setPhase("show");

      const exitTimer = setTimeout(() => setPhase("exit"), 2400);
      const hideTimer = setTimeout(() => {
        setPhase("hidden");
        localStorage.setItem(STORAGE_KEY, "1");
      }, 3200);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(hideTimer);
      };
    } catch {
      // localStorage blocked — skip intro
    }
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-brand-bg transition-opacity duration-700 ${
        phase === "exit" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={phase === "exit"}
    >
      {/* Soft gold glow behind logo */}
      <div
        className="pointer-events-none absolute h-48 w-48 rounded-full bg-brand-gold/10 blur-3xl intro-glow"
        aria-hidden
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        <p className="intro-fade-up mb-3 text-[11px] tracking-[0.35em] text-brand-gold/80 uppercase">
          Welcome to
        </p>

        <h1 className="intro-title font-semibold tracking-[0.12em] text-brand-text">
          <span className="text-brand-gold">Avorgan</span>
          <span className="text-brand-text/90"> Beauty</span>
        </h1>

        {/* Animated underline */}
        <div className="intro-line mt-5 h-px w-0 bg-gradient-to-l from-transparent via-brand-gold to-transparent" />

        <p className="intro-fade-up-delay mt-6 text-sm text-brand-muted">
          سیستم حرفه‌ای دیپ پودر
        </p>
      </div>
    </div>
  );
}
