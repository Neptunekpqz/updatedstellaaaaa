import { useEffect, useState } from "react";

export function Snowflakes({ count = 40 }: { count?: number }) {
  const [flakes, setFlakes] = useState<Array<{ left: number; size: number; dur: number; delay: number; ch: string }>>([]);
  useEffect(() => {
    const chars = ["❄", "❅", "❆", "✦", "•"];
    setFlakes(
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 8 + Math.random() * 16,
        dur: 8 + Math.random() * 14,
        delay: -Math.random() * 20,
        ch: chars[Math.floor(Math.random() * chars.length)],
      })),
    );
  }, [count]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: `${f.left}vw`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          {f.ch}
        </span>
      ))}
    </div>
  );
}

export function CursorGlow() {
  const [pos, setPos] = useState({ x: -500, y: -500 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return <div aria-hidden className="cursor-glow" style={{ left: pos.x, top: pos.y }} />;
}
