/**
 * HeroIllustration
 * -----------------------------------------
 * Abstract neon illustration for the home page with subtle animations:
 * - Overall vertical float
 * - Rotating orbit paths with animated dashed strokes
 * - Pulsing glow blobs
 * - Twinkling dots
 * Note: Uses classes instead of IDs to avoid duplicate-id collisions when rendered multiple times.
 * Adds prefers-reduced-motion support to disable animations.
 */

import React from 'react'

/**
 * HeroIllustration
 * Render a neon animated SVG illustration.
 */
const HeroIllustration: React.FC = () => {
  return (
    <div aria-hidden className="relative w-full select-none">
      {/* Scoped animation styles */}
      <style>{`
        @keyframes betx-ill-float {
          0% { transform: translateY(0) }
          50% { transform: translateY(-8px) }
          100% { transform: translateY(0) }
        }
        @keyframes betx-ill-rotate {
          from { transform: rotate(0deg) }
          to   { transform: rotate(360deg) }
        }
        @keyframes betx-ill-pulse {
          0%, 100% { opacity: .28; filter: blur(16px) }
          50%      { opacity: .5;  filter: blur(20px) }
        }
        @keyframes betx-ill-dash {
          to { stroke-dashoffset: -260 }
        }
        @keyframes betx-ill-twinkle {
          0%, 100% { opacity: .35; transform: scale(1) }
          50%      { opacity: 1;    transform: scale(1.35) }
        }
        @keyframes betx-ill-blink {
          0%, 100% { opacity: .35 }
          50%      { opacity: .85 }
        }
        .betx-ill-svg {
          animation: betx-ill-float 7.5s ease-in-out infinite;
          will-change: transform, opacity;
          pointer-events: none;
        }
        .betx-ill-orbits {
          transform-box: fill-box;
          transform-origin: 50% 50%;
          animation: betx-ill-rotate 22s linear infinite;
        }
        .ill-glow-1 { animation: betx-ill-pulse 7s ease-in-out infinite; }
        .ill-glow-2 { animation: betx-ill-pulse 8.5s ease-in-out infinite; }
        .ill-glow-3 { animation: betx-ill-pulse 6.2s ease-in-out infinite; }
        .dash-flow      { stroke-dasharray: 10 14; animation: betx-ill-dash 6s linear infinite; }
        .dash-flow-slow { stroke-dasharray: 12 18; animation: betx-ill-dash 9s linear infinite; }
        .dash-flow-fast { stroke-dasharray: 8  12; animation: betx-ill-dash 4.8s linear infinite; }
        .twinkle {
          transform-box: fill-box;
          transform-origin: center;
          animation: betx-ill-twinkle 2.8s ease-in-out infinite;
        }
        .twinkle.delay-1 { animation-delay: .4s }
        .twinkle.delay-2 { animation-delay: .9s }
        .twinkle.delay-3 { animation-delay: 1.3s }

        /* Reduce motion preference */
        @media (prefers-reduced-motion: reduce) {
          .betx-ill-svg,
          .betx-ill-orbits,
          .ill-glow-1,
          .ill-glow-2,
          .ill-glow-3,
          .dash-flow,
          .dash-flow-slow,
          .dash-flow-fast,
          .twinkle,
          .blink-lines line {
            animation: none !important;
          }
        }
      `}</style>

      {/* Outer glow layers */}
      <div className="pointer-events-none absolute inset-0 blur-2xl opacity-70">
        <div
          className="absolute -left-6 top-6 h-40 w-40 rounded-full ill-glow-1"
          style={{
            background:
              'radial-gradient(closest-side, rgba(16,185,129,0.35), rgba(16,185,129,0) 70%)',
          }}
        />
        <div
          className="absolute right-0 top-10 h-32 w-44 rounded-full ill-glow-2"
          style={{
            background:
              'radial-gradient(closest-side, rgba(45,212,191,0.28), rgba(12,11,17,0) 70%)',
          }}
        />
        <div
          className="absolute left-10 bottom-2 h-24 w-24 rounded-full ill-glow-3"
          style={{
            background:
              'radial-gradient(closest-side, rgba(59,130,246,0.22), rgba(12,11,17,0) 70%)',
          }}
        />
      </div>

      {/* SVG */}
      <svg
        className="betx-ill-svg block w-full mix-blend-screen"
        viewBox="0 0 600 520"
        role="img"
        aria-label="Neon crypto abstract illustration"
      >
        <defs>
          {/* Neon gradient */}
          <linearGradient id="gradNeon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="55%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>

          {/* Blue-Purple gradient */}
          <linearGradient id="gradCool" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>

          {/* Blurs */}
          <filter id="blurSoft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="blurLite" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Background blobs */}
        <g opacity="0.35" filter="url(#blurSoft)">
          <ellipse cx="180" cy="120" rx="120" ry="90" fill="url(#gradNeon)" />
          <ellipse cx="410" cy="170" rx="110" ry="85" fill="url(#gradCool)" />
        </g>

        {/* Orbits (rotating dashed paths) */}
        <g className="betx-ill-orbits" fill="none" stroke="url(#gradNeon)" strokeOpacity="0.9">
          <path
            d="M120,240 C220,160 380,160 480,240 C380,320 220,320 120,240 Z"
            strokeWidth="2"
            className="dash-flow"
          />
          <path
            d="M150,260 C235,190 365,190 450,260 C365,330 235,330 150,260 Z"
            strokeWidth="1.3"
            opacity="0.75"
            className="dash-flow-slow"
          />
          <path
            d="M180,280 C250,225 350,225 420,280 C350,335 250,335 180,280 Z"
            strokeWidth="1.1"
            opacity="0.55"
            className="dash-flow-fast"
          />
        </g>

        {/* Neon rings */}
        <g fill="none" stroke="url(#gradNeon)">
          <circle cx="125" cy="120" r="28" strokeWidth="2" opacity="0.85" />
          <circle cx="125" cy="120" r="40" strokeWidth="1" opacity="0.35" />
          <circle cx="470" cy="105" r="22" strokeWidth="2" opacity="0.8" />
        </g>

        {/* Shards */}
        <g fill="url(#gradCool)" opacity="0.9" filter="url(#blurLite)">
          <polygon points="510,140 528,156 505,160" />
          <polygon points="90,180 110,186 95,198" />
          <polygon points="430,320 446,333 426,340" />
        </g>

        {/* Thin lines (blink) */}
        <g className="blink-lines" stroke="url(#gradNeon)" strokeLinecap="round" opacity="0.75">
          <line x1="300" y1="90" x2="350" y2="90" strokeWidth="1.5" />
          <line x1="360" y1="360" x2="420" y2="360" strokeWidth="1.2" />
          <line x1="210" y1="360" x2="250" y2="360" strokeWidth="1.2" />
        </g>

        {/* Dots */}
        <g opacity="0.95">
          <circle cx="350" cy="95" r="3.5" fill="#a7f3d0" className="twinkle delay-1" />
          <circle cx="470" cy="105" r="3.5" fill="#99f6e4" className="twinkle delay-2" />
          <circle cx="125" cy="120" r="3.5" fill="#86efac" className="twinkle delay-3" />
        </g>
      </svg>
    </div>
  )
}

export default HeroIllustration
