'use client';

import { memo, useEffect } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

/**
 * Full-bleed atmospheric backdrop:
 * - Static radial orange-to-amber bloom behind the orb
 * - Subtle cursor-following parallax glow (GPU MotionValue, zero React re-renders)
 * - Fine film-grain texture overlay
 */
function AmbientBackdropComponent() {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 24, mass: 0.6 });
  const cursorGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(249, 115, 22, 0.08), rgba(251, 146, 60, 0.03) 45%, transparent 72%)`;

  useEffect(() => {
    if (prefersReduced) return;
    mouseX.set(window.innerWidth / 2);
    mouseY.set(window.innerHeight / 2);

    const onPointerMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [mouseX, mouseY, prefersReduced]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--backdrop-bloom)' }}
      />

      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: cursorGlow }}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 film-grain opacity-[0.04]"
      />
    </>
  );
}

const AmbientBackdrop = memo(AmbientBackdropComponent);
export default AmbientBackdrop;
