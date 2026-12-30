'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Ambient cursor spotlight that softly glides behind cards on pointer devices.
 */
export function CursorSpotlight() {
  const [enabled, setEnabled] = useState(false);
  const rawX = useMotionValue(-300);
  const rawY = useMotionValue(-300);
  const x = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX - 240);
      rawY.set(e.clientY - 240);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [rawX, rawY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-0 h-[480px] w-[480px] rounded-full"
    >
      <div
        className="h-full w-full rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(200,90,50,0.16) 0%, rgba(226,184,148,0.08) 42%, transparent 72%)',
        }}
      />
    </motion.div>
  );
}
