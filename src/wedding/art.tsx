import type { CSSProperties } from "react";

/* Fine-line gold ornaments, drawn as inline SVG so they stay crisp. */

/** A blooming lotus — auspicious, and echoes the gold work on her saree. */
export function LotusMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 72" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d="M60 6C71 20 71 40 60 55 49 40 49 20 60 6Z" />
      <path d="M60 55C52 45 45 31 47 16 57 24 61 38 60 55ZM60 55C68 45 75 31 73 16 63 24 59 38 60 55Z" />
      <path d="M60 55C46 51 34 39 30 24 44 27 55 40 60 55ZM60 55C74 51 86 39 90 24 76 27 65 40 60 55Z" opacity=".85" />
      <path d="M60 55C43 58 25 50 15 37 32 34 48 43 60 55ZM60 55C77 58 95 50 105 37 88 34 72 43 60 55Z" opacity=".7" />
      <path d="M28 61C46 66 74 66 92 61" />
      <path d="M44 68H76" opacity=".45" />
      <circle cx="20" cy="61" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="100" cy="61" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="60" cy="30" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Thin rule with a small lotus at its centre. */
export function Lotus({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 28" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden>
      <path d="M2 18h78M140 18h78" opacity=".55" />
      <path d="M110 4c-6 6-6 14 0 20 6-6 6-14 0-20z" />
      <path d="M110 24c-7-2-13-8-14-16 7 1 12 6 14 12M110 24c7-2 13-8 14-16-7 1-12 6-14 12" />
      <path d="M110 24c-9 1-17-3-22-9 8-2 15 1 20 6M110 24c9 1 17-3 22-9-8-2-15 1-20 6" opacity=".7" />
      <circle cx="84" cy="18" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="136" cy="18" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** A loose hand-drawn ring, used to circle dates on the calendar. */
export function DrawnRing({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden style={{ "--delay": `${delay}ms` } as CSSProperties}>
      <path
        pathLength={1}
        d="M35 6C51 6 60 18 58 32 56 48 40 59 24 55 9 51 3 37 7 23 11 11 23 5 37 8 43 9 47 12 50 15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
