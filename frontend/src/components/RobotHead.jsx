import React from 'react';

/**
 * Light-mode animated Robot Head mascot for Tech Support AI.
 * Note: C:\Users\lusam\OneDrive\Documents\projects\SmartBot did not contain
 * a robot head asset or chat UI (it held a Haven hotel security dashboard).
 * This component is cleanly isolated so any custom SVG/PNG can be swapped in here.
 */
export default function RobotHead({ size = 44, mood = 'idle', className = '' }) {
  const isThinking = mood === 'thinking';

  return (
    <div
      className={`robot-head ${isThinking ? 'robot-head--thinking' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-label="Tech Support AI Robot Assistant"
      role="img"
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="robot-head__svg"
      >
        <defs>
          <linearGradient id="robotShell" x1="12" y1="16" x2="68" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6EEF9" />
          </linearGradient>
          <linearGradient id="robotVisor" x1="18" y1="30" x2="62" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id="robotAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>

        {/* Antenna */}
        <line x1="40" y1="18" x2="40" y2="9" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
        <circle
          cx="40"
          cy="7.5"
          r="4.2"
          fill="url(#robotAccent)"
          className="robot-head__antenna-bulb"
        />

        {/* Side Ear Pods */}
        <rect x="6" y="34" width="7" height="17" rx="3.5" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="67" y="34" width="7" height="17" rx="3.5" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Main Head Shell */}
        <rect
          x="12"
          y="18"
          width="56"
          height="46"
          rx="18"
          fill="url(#robotShell)"
          stroke="#CBD5E1"
          strokeWidth="2.5"
        />

        {/* Subtle Top Highlight */}
        <path
          d="M24 23.5H56"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* Dark Visor Screen */}
        <rect
          x="19"
          y="29"
          width="42"
          height="24"
          rx="10"
          fill="url(#robotVisor)"
        />

        {/* Expressive Eyes */}
        <g className="robot-head__eyes">
          <rect x="26" y="37" width="9" height="8" rx="4" fill="#38BDF8" />
          <rect x="45" y="37" width="9" height="8" rx="4" fill="#38BDF8" />
          {/* Eye sparkle */}
          <circle cx="29" cy="39.5" r="1.5" fill="#E0F2FE" />
          <circle cx="48" cy="39.5" r="1.5" fill="#E0F2FE" />
        </g>

        {/* Friendly Smile / Thinking Wave */}
        {isThinking ? (
          <path
            d="M32 48.5H48"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="3 4"
            className="robot-head__mouth-thinking"
          />
        ) : (
          <path
            d="M33 47.5C35.2 49.8 44.8 49.8 47 47.5"
            stroke="#7DD3FC"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}

        {/* Chin Accent */}
        <rect x="33" y="57.5" width="14" height="2.8" rx="1.4" fill="#94A3B8" opacity="0.7" />
      </svg>
    </div>
  );
}
