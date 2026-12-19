"use client";

/**
 * Sets data-visible="true" on its wrapper the first time it scrolls into view.
 * CSS does the actual animation (see "Map" in globals.css), so the children
 * can stay server-rendered.
 */
import { useEffect, useRef, useState } from "react";

export function RevealOnView({
  children,
  className,
  style,
  threshold = 0.25,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  threshold?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    <div ref={ref} className={className} style={style} data-visible={visible}>
      {children}
    </div>
  );
}
