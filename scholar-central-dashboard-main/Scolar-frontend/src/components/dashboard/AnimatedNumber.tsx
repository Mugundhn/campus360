import React, { useEffect, useRef, useState } from 'react';

/** Counts up to `value` with an ease-out curve; re-animates from the shown value when it changes. */
const AnimatedNumber: React.FC<{ value: number; decimals?: number; suffix?: string; prefix?: string; duration?: number; className?: string }> = ({
  value, decimals = 0, suffix = '', prefix = '', duration = 900, className,
}) => {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setShown(value); from.current = value; return; }
    const start = performance.now(); const a = from.current; let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(a + (value - a) * eased);
      if (t < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={className}>{prefix}{shown.toFixed(decimals)}{suffix}</span>;
};

export default AnimatedNumber;
