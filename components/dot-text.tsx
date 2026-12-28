"use client";

import { useEffect, useRef } from "react";

const MORPH_MS = 900;
const REST = [10, 10, 10];
const MOVING = [10, 132, 255];

type Dot = { x: number; y: number; r: number };
type Flight = { from: Dot; to: Dot; delay: number; bend: number };

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// a word as halftone dots: the more of a cell the letter covers, the
// bigger its dot
const print = (text: string, w: number, h: number, family: string): Dot[] => {
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  // one size for every word, set by the space there is
  const size = Math.min(h * 0.8, w / 6.9);
  ctx.font = `800 ${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2);
  const { data } = ctx.getImageData(0, 0, w, h);
  const gap = Math.max(2, Math.round(size / 22));
  const dots: Dot[] = [];
  for (let x = 0; x + gap <= w; x += gap)
    for (let y = 0; y + gap <= h; y += gap) {
      let ink = 0;
      for (let i = 0; i < gap; i++)
        for (let j = 0; j < gap; j++)
          ink += data[((y + j) * w + x + i) * 4 + 3];
      const cover = ink / (255 * gap * gap);
      if (cover > 0.2)
        dots.push({
          x: x + gap / 2,
          y: y + gap / 2,
          r: gap * 0.52 * Math.sqrt(cover),
        });
    }
  return dots;
};

/**
 * A word printed in dots. When the word changes, the same dots fly over,
 * blue on the way, and settle as the new one after `delay` ms.
 */
export function DotText({
  text,
  delay = 0,
  className,
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showRef = useRef<((text: string, delay: number) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const family = getComputedStyle(canvas).fontFamily;
    let w = 0;
    let h = 0;
    let word = "";
    let dots: Dot[] = [];
    let frame = 0;

    const draw = (list: (Dot & { heat: number })[]) => {
      ctx.clearRect(0, 0, w, h);
      for (const { x, y, r, heat } of list) {
        if (r < 0.15) continue;
        const [red, green, blue] = REST.map((c, i) =>
          Math.round(c + (MOVING[i] - c) * heat),
        );
        ctx.fillStyle = `rgb(${red},${green},${blue})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const show = (text: string, wait: number) => {
      word = text;
      cancelAnimationFrame(frame);
      // hidden (motion turned off): it prints if it is ever given a size
      if (!w || !h) return;
      const next = print(text, w, h, family);
      if (!next.length) return;
      // the longer word sets how many dots fly; spare ones double up
      const count = Math.max(dots.length, next.length);
      const origin = dots.length ? dots : next.map((d) => ({ ...d, r: 0 }));
      const flights: Flight[] = Array.from({ length: count }, (_, i) => {
        const to = next[Math.floor((i * next.length) / count)];
        return {
          from: origin[Math.floor((i * origin.length) / count)],
          to,
          delay: (to.x / w) * 260 + Math.random() * 120,
          bend: (Math.random() - 0.5) * h * 0.9,
        };
      });
      const start = performance.now() + wait;
      const tick = (now: number) => {
        let moving = false;
        const list = flights.map(({ from, to, delay: late, bend }) => {
          const raw = Math.max(0, Math.min(1, (now - start - late) / MORPH_MS));
          if (raw < 1) moving = true;
          const t = ease(raw);
          const lift = Math.sin(t * Math.PI);
          return {
            x: from.x + (to.x - from.x) * t,
            y: from.y + (to.y - from.y) * t + lift * bend,
            r: (from.r + (to.r - from.r) * t) * (1 - lift * 0.35),
            heat: lift,
          };
        });
        dots = list;
        draw(list);
        if (moving) frame = requestAnimationFrame(tick);
        else {
          dots = next;
          draw(next.map((d) => ({ ...d, heat: 0 })));
        }
      };
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const nextWidth = canvas.offsetWidth;
      if (!nextWidth || nextWidth === w) return;
      w = nextWidth;
      h = canvas.offsetHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = [];
      if (word) show(word, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    showRef.current = show;

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      showRef.current = null;
    };
  }, []);

  useEffect(() => {
    showRef.current?.(text, delay);
  }, [text, delay]);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
