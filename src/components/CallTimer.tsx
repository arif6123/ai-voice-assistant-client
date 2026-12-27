'use client';

import { memo, useEffect, useState } from 'react';

interface CallTimerProps {
  active: boolean;
}

function formatCallTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Isolated 1-second call timer so ticking never triggers re-renders
 * in HeroStage, Orb, or sibling components.
 */
function CallTimerComponent({ active }: CallTimerProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);

  const label = formatCallTime(active ? seconds : 0);

  return (
    <div
      className="flex items-center gap-2 text-[14px] font-mono tabular-nums tracking-wider text-[var(--text-secondary)]"
      aria-label={`Call duration ${label}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
      <span>{label}</span>
    </div>
  );
}

const CallTimer = memo(CallTimerComponent);
export default CallTimer;
