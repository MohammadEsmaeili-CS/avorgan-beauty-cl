/**
 * پس‌زمینه مینیمال رویایی — فقط CSS
 * بدون canvas / بدون requestAnimationFrame → تأثیر ناچیز روی سرعت
 */
export function GalaxySky() {
  return (
    <div className="dream-sky pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* مه خیلی ملایم */}
      <div className="dream-mist" />

      {/* خطوط نقره‌ای نرم و کشیده (SVG) */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          className="dream-line dream-line-1"
          d="M-50 180 C 200 120, 400 240, 650 160 S 1000 80, 1250 140"
          stroke="rgba(200,210,220,0.35)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          className="dream-line dream-line-2"
          d="M-80 320 C 180 280, 420 380, 700 300 S 1050 220, 1280 310"
          stroke="rgba(180,190,205,0.28)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          className="dream-line dream-line-3"
          d="M-40 480 C 250 420, 500 520, 780 440 S 1100 360, 1300 450"
          stroke="rgba(210,218,230,0.22)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          className="dream-line dream-line-4"
          d="M 100 620 C 350 560, 600 680, 900 600 S 1150 540, 1400 620"
          stroke="rgba(190,200,215,0.18)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>

      {/* ذرات خیلی کم */}
      <span className="dream-dot" style={{ top: "18%", left: "22%" }} />
      <span className="dream-dot" style={{ top: "28%", left: "68%" }} />
      <span className="dream-dot" style={{ top: "45%", left: "40%" }} />
      <span className="dream-dot" style={{ top: "55%", left: "82%" }} />
      <span className="dream-dot" style={{ top: "72%", left: "15%" }} />
      <span className="dream-dot" style={{ top: "35%", left: "88%" }} />

      <style>{`
        .dream-mist {
          position: absolute;
          inset: 10% 15% 20%;
          background: radial-gradient(
            ellipse at 50% 40%,
            rgba(180, 190, 210, 0.06) 0%,
            transparent 70%
          );
          animation: dream-mist-breathe 10s ease-in-out infinite;
        }
        .dream-line {
          fill: none;
          opacity: 0.35;
        }
        .dream-line-1 { animation: dream-fade 9s ease-in-out infinite; }
        .dream-line-2 { animation: dream-fade 11s ease-in-out 1.5s infinite; }
        .dream-line-3 { animation: dream-fade 13s ease-in-out 3s infinite; }
        .dream-line-4 { animation: dream-fade 10s ease-in-out 2s infinite; }

        .dream-dot {
          position: absolute;
          width: 2px;
          height: 2px;
          border-radius: 50%;
          background: rgba(220, 225, 235, 0.55);
          box-shadow: 0 0 6px rgba(200, 210, 230, 0.35);
          animation: dream-dot 6s ease-in-out infinite;
        }
        .dream-dot:nth-child(3) { animation-delay: 1s; }
        .dream-dot:nth-child(4) { animation-delay: 2.2s; }
        .dream-dot:nth-child(5) { animation-delay: 0.6s; }
        .dream-dot:nth-child(6) { animation-delay: 3s; }
        .dream-dot:nth-child(7) { animation-delay: 1.8s; }
        .dream-dot:nth-child(8) { animation-delay: 2.5s; }

        @keyframes dream-fade {
          0%, 100% { opacity: 0.12; }
          50% { opacity: 0.55; }
        }
        @keyframes dream-mist-breathe {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes dream-dot {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(1.4); }
        }

        /* کاهش حرکت برای کاربرانی که prefer-reduced-motion دارند */
        @media (prefers-reduced-motion: reduce) {
          .dream-line,
          .dream-mist,
          .dream-dot {
            animation: none !important;
            opacity: 0.35;
          }
        }
      `}</style>
    </div>
  );
}
