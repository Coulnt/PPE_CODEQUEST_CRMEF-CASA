import { useEffect, useRef } from 'react';

export default function Stars() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    c.width  = window.innerWidth;
    c.height = window.innerHeight;

    const stars = Array.from({ length: 150 }, () => ({
      x:     Math.random() * c.width,
      y:     Math.random() * c.height,
      r:     Math.random() * 1.5 + 0.5,
      speed: Math.random() * 0.3 + 0.05,
      alpha: Math.random() * 0.8 + 0.2,
    }));

    let af: number;
    function draw() {
      ctx.clearRect(0, 0, c!.width, c!.height);
      stars.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${s.alpha})`;
        ctx.fill();
        s.y += s.speed;
        if (s.y > c!.height) { s.y = 0; s.x = Math.random() * c!.width; }
      });
      af = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(af);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', top: 0, left: 0, zIndex: 0, pointerEvents: 'none' }}
    />
  );
}
