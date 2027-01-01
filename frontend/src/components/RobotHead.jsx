import React, { useEffect, useId, useRef, useState } from 'react';

/**
 * Light-mode Discky Robot Head (head only - no torso/arms) adapted from:
 * C:\Users\lusam\OneDrive\Documents\projects\Discky_Model\frontend\
 *
 * Preserves the exact 3-antenna silhouette, side ear pods, glossy glass visor,
 * glowing ice-blue eyes, expressive eyebrows, smile mouth, random blinking
 * eyelids, and smooth cursor-tracking pupil/face parallax.
 */
export default function RobotHead({
  size = 44,
  mood = 'idle',
  trackCursor = true,
  className = ''
}) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const faceGroupRef = useRef(null);
  const [blinking, setBlinking] = useState(false);

  const isThinking = mood === 'thinking';
  const isSpeaking = mood === 'speaking';
  const isActive = isThinking || isSpeaking;

  // Smooth cursor-tracking eyes & face parallax (from Discky_Model mascot.js)
  useEffect(() => {
    if (!trackCursor) return undefined;

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const handleMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };

    const animate = () => {
      const svg = svgRef.current;
      const leftPupil = leftPupilRef.current;
      const rightPupil = rightPupilRef.current;
      const faceGroup = faceGroupRef.current;

      if (svg && leftPupil && rightPupil && faceGroup) {
        const rect = svg.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = pointer.x - centerX;
        const dy = pointer.y - centerY;
        const angle = Math.atan2(dy, dx);
        const distance = Math.min(Math.hypot(dx, dy) / 28, 5.2);

        const goalX = Math.cos(angle) * distance;
        const goalY = Math.sin(angle) * distance;

        currentX += (goalX - currentX) * 0.16;
        currentY += (goalY - currentY) * 0.16;

        const pupilTransform = `translate(${currentX.toFixed(2)}, ${currentY.toFixed(2)})`;
        leftPupil.setAttribute('transform', pupilTransform);
        rightPupil.setAttribute('transform', pupilTransform);
        faceGroup.style.transform = `translate(${(currentX * 0.45).toFixed(2)}px, ${(currentY * 0.45).toFixed(2)}px)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [trackCursor]);

  // Natural random blinking eyelids (from Discky_Model mascot.js)
  useEffect(() => {
    let timerId = null;
    let openTimerId = null;

    const scheduleBlink = () => {
      const nextBlink = 2600 + Math.random() * 3800;
      timerId = setTimeout(() => {
        setBlinking(true);
        openTimerId = setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 120);
      }, nextBlink);
    };

    scheduleBlink();

    return () => {
      clearTimeout(timerId);
      clearTimeout(openTimerId);
    };
  }, []);

  // ViewBox cropped cleanly around the robot HEAD + 3 antennas + ear pods
  const width = size;
  const height = Math.round(size * (124 / 150));

  return (
    <div
      className={`discky-head ${isActive ? 'discky-head--speaking' : 'discky-head--idle'} ${className}`}
      style={{ width, height }}
      aria-label="Tech Support AI Robot Head"
      role="img"
    >
      <svg
        ref={svgRef}
        viewBox="35 4 150 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="discky-head__svg"
      >
        <defs>
          {/* Pearl-white light-mode shell */}
          <radialGradient id={`${uid}-shell`} cx="34%" cy="22%" r="76%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#F1F5F9" />
            <stop offset="78%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>

          {/* Brushed silver chrome */}
          <linearGradient id={`${uid}-chrome`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="30%" stopColor="#E2E8F0" />
            <stop offset="55%" stopColor="#94A3B8" />
            <stop offset="85%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Glossy antenna spheres */}
          <radialGradient id={`${uid}-sphere`} cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="32%" stopColor="#60A5FA" />
            <stop offset="75%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>

          {/* Deep glass visor so ice-blue glowing eyes pop */}
          <linearGradient id={`${uid}-visor`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0B1220" />
            <stop offset="55%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id={`${uid}-reflection`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
          </linearGradient>

          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="45%" stopColor="rgba(148,163,184,0.45)" />
            <stop offset="100%" stopColor="rgba(37,99,235,0.35)" />
          </linearGradient>

          <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Center Antenna */}
        <rect x="108.2" y="21" width="3.6" height="13" rx="1.5" fill={`url(#${uid}-chrome)`} />
        <ellipse cx="110" cy="34" rx="8" ry="2.6" fill="#94A3B8" stroke="rgba(255,255,255,0.7)" strokeWidth="0.7" />
        <circle
          cx="110"
          cy="16"
          r="7.5"
          fill={`url(#${uid}-sphere)`}
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="0.9"
          className={isActive ? 'discky-head__pulse' : undefined}
        />

        {/* Left Antenna */}
        <rect x="52.5" y="34" width="3" height="34" rx="1.5" fill={`url(#${uid}-chrome)`} />
        <circle cx="54" cy="29" r="7.2" fill={`url(#${uid}-sphere)`} stroke="rgba(255,255,255,0.7)" strokeWidth="0.9" />

        {/* Right Antenna */}
        <rect x="164.5" y="34" width="3" height="34" rx="1.5" fill={`url(#${uid}-chrome)`} />
        <circle cx="166" cy="29" r="7.2" fill={`url(#${uid}-sphere)`} stroke="rgba(255,255,255,0.7)" strokeWidth="0.9" />

        {/* Left Ear Pod */}
        <rect x="46" y="64" width="11" height="24" rx="4.5" fill={`url(#${uid}-chrome)`} stroke="#64748B" strokeWidth="1.2" />
        <line x1="47" y1="71" x2="56" y2="71" stroke="#475569" strokeWidth="1.3" />
        <line x1="47" y1="76" x2="56" y2="76" stroke="#475569" strokeWidth="1.3" />
        <line x1="47" y1="81" x2="56" y2="81" stroke="#475569" strokeWidth="1.3" />

        {/* Right Ear Pod */}
        <rect x="163" y="64" width="11" height="24" rx="4.5" fill={`url(#${uid}-chrome)`} stroke="#64748B" strokeWidth="1.2" />
        <line x1="164" y1="71" x2="173" y2="71" stroke="#475569" strokeWidth="1.3" />
        <line x1="164" y1="76" x2="173" y2="76" stroke="#475569" strokeWidth="1.3" />
        <line x1="164" y1="81" x2="173" y2="81" stroke="#475569" strokeWidth="1.3" />

        {/* Main Head Shell */}
        <rect x="55" y="33" width="110" height="84" rx="42" fill={`url(#${uid}-shell)`} stroke={`url(#${uid}-rim)`} strokeWidth="2" />
        <path d="M72 46 C92 39, 128 39, 148 46" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M68 52 C74 42, 86 38, 100 37" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />

        {/* Glossy Dark Visor */}
        <rect x="66" y="53" width="88" height="50" rx="23" fill={`url(#${uid}-visor)`} stroke={`url(#${uid}-chrome)`} strokeWidth="2.4" />
        <path
          d="M76 56 H144 C148 56, 150 62, 146 66 C126 70, 94 70, 74 66 C70 62, 72 56, 76 56 Z"
          fill={`url(#${uid}-reflection)`}
        />

        {/* Expressive Cursor-Tracking Face */}
        <g ref={faceGroupRef} style={{ transition: 'transform 0.08s ease-out' }}>
          <path
            d="M81 64 Q89 61 97 64"
            stroke="#7DD3FC"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity={isActive ? '0.95' : '0.45'}
            transform={isActive ? 'translate(0, -3)' : 'translate(0, 0)'}
            style={{ transition: 'transform 0.2s ease, opacity 0.2s ease' }}
          />
          <path
            d="M123 64 Q131 61 139 64"
            stroke="#7DD3FC"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity={isActive ? '0.95' : '0.45'}
            transform={isActive ? 'translate(0, -3)' : 'translate(0, 0)'}
            style={{ transition: 'transform 0.2s ease, opacity 0.2s ease' }}
          />

          {/* Left Eye */}
          <g>
            <g ref={leftPupilRef} filter={`url(#${uid}-glow)`}>
              <circle cx="89" cy="76" r="8.2" stroke="#7DD3FC" strokeWidth="3.2" fill="rgba(125,211,252,0.08)" />
              <circle cx="86.5" cy="73.5" r="1.6" fill="#E0F2FE" />
            </g>
            <rect
              x="78"
              y="65"
              width="22"
              height="22"
              rx="11"
              fill="#0B1220"
              className="discky-head__eyelid"
              style={{ transform: blinking ? 'scaleY(1)' : 'scaleY(0)' }}
            />
          </g>

          {/* Right Eye */}
          <g>
            <g ref={rightPupilRef} filter={`url(#${uid}-glow)`}>
              <circle cx="131" cy="76" r="8.2" stroke="#7DD3FC" strokeWidth="3.2" fill="rgba(125,211,252,0.08)" />
              <circle cx="128.5" cy="73.5" r="1.6" fill="#E0F2FE" />
            </g>
            <rect
              x="120"
              y="65"
              width="22"
              height="22"
              rx="11"
              fill="#0B1220"
              className="discky-head__eyelid"
              style={{ transform: blinking ? 'scaleY(1)' : 'scaleY(0)' }}
            />
          </g>

          {/* Smile / Speaking Mouth */}
          <path
            d={isActive ? 'M102 85 Q110 95 118 85' : 'M103 86 Q110 92 117 86'}
            stroke="#7DD3FC"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            filter={`url(#${uid}-glow)`}
            style={{ transition: 'd 0.2s ease' }}
          />
        </g>
      </svg>
    </div>
  );
}
