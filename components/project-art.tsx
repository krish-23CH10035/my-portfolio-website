"use client";

import { useEffect, useRef } from "react";
import type { Project } from "../app/content";

type Scene = Exclude<Project["art"], "terminal">;
type Point = [number, number, number];

const artLabels: Record<Project["art"], string> = {
  wave: "Signal processing",
  sphere: "Generative tools",
  network: "Peer discovery",
  terminal: "Process execution",
  memory: "Context retrieval",
};

function drawWave(ctx: CanvasRenderingContext2D, time: number, shift: number) {
  ctx.globalCompositeOperation = "screen";
  for (let band = 0; band < 31; band++) {
    const depth = (band - 15) / 15;
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const x = i / 150;
      const envelope = Math.pow(Math.sin(x * Math.PI), 1.2);
      const pulse = Math.sin(x * 16 - time * 2.5 + depth * 1.8) * .7 + Math.sin(x * 31 + time * 1.4) * .28;
      const px = 720 * x + depth * 26;
      const py = 220 + depth * 61 + envelope * (pulse * 64 + depth * 19) + shift * envelope * 12;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineWidth = band % 6 === 0 ? 1.75 : .75;
    ctx.strokeStyle = band > 13 ? `rgba(246,162,95,${.22 + (1 - Math.abs(depth)) * .49})` : "rgba(180,78,37,.35)";
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

const spherePoints = Array.from({ length: 19 }, (_, row) => Array.from({ length: 64 }, (_, index): Point => {
  const latitude = (row / 18 - .5) * Math.PI;
  const angle = index / 64 * Math.PI * 2;
  return [Math.cos(angle) * Math.cos(latitude), Math.sin(latitude), Math.sin(angle) * Math.cos(latitude)];
}));

function projection([x, y, z]: Point, angle: number, scale: number): Point {
  const rotatedX = x * Math.cos(angle) - z * Math.sin(angle);
  const rotatedZ = x * Math.sin(angle) + z * Math.cos(angle);
  const tiltedY = y * .91 - rotatedZ * .414;
  const depth = y * .414 + rotatedZ * .91;
  const perspective = 3.4 / (3.4 - depth);
  return [360 + rotatedX * scale * perspective, 218 + tiltedY * scale * perspective, depth];
}

function drawSphere(ctx: CanvasRenderingContext2D, time: number, shift: number) {
  ctx.globalCompositeOperation = "screen";
  for (let row = 0; row < spherePoints.length; row++) {
    for (let i = 0; i < spherePoints[row].length; i++) {
      const original = spherePoints[row][i];
      const ripple = 1 + .095 * Math.sin(original[0] * 9 + original[2] * 7 + time * 1.8);
      const point: Point = [original[0] * ripple, original[1] * ripple, original[2] * ripple];
      const [x, y, depth] = projection(point, time * .33 + shift * .35, 124);
      ctx.fillStyle = `rgba(255,${depth > 0 ? 177 : 102},${depth > 0 ? 113 : 52},${.24 + Math.max(0, depth) * .56})`;
      ctx.fillRect(x, y, 1.2 + Math.max(0, depth) * 1.75, 1.2 + Math.max(0, depth) * 1.75);
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

const nodes: Point[] = [
  [0, 0, 0], [-.76, -.33, -.45], [.91, -.59, .39], [.96, .23, -.48], [-.72, .61, .26],
  [.29, .78, .45], [.18, -.87, -.35], [-.98, .08, .58], [.55, .07, .87],
  [-.31, .46, -.93], [.62, -.35, -.78], [-.49, -.46, .77],
];
const edges = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],[1,7],[1,6],[2,3],[2,8],[3,5],[3,10],[4,5],[4,7],[5,9],[6,10],[7,11],[8,11]];

function drawNetwork(ctx: CanvasRenderingContext2D, time: number, shift: number, memory: boolean) {
  const rotated = nodes.map((point, i) => projection(
    [point[0] + Math.sin(time * .8 + i) * .045, point[1], point[2]],
    time * (memory ? -.23 : .25) + shift * .4, 148,
  ));
  for (const [i, [from, to]] of edges.entries()) {
    const [x1, y1] = rotated[from];
    const [x2, y2] = rotated[to];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = i % 3 === 0 ? "#c98455a6" : "#8f613c72";
    ctx.stroke();
    const progress = (time * (.22 + .021 * (i % 5)) + i * .173) % 1;
    ctx.beginPath();
    ctx.arc(x1 + (x2 - x1) * progress, y1 + (y2 - y1) * progress, i % 3 === 0 ? 2.9 : 1.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffbd85";
    ctx.fill();
  }
  for (const [i, [x, y, depth]] of rotated.entries()) {
    const radius = (i === 0 ? 14 : 4.8) + depth * 1.4;
    ctx.fillStyle = i === 0 ? "#ffc38d" : "#dd8d52";
    ctx.strokeStyle = "#ffcb9c";
    if (memory) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.strokeRect(-radius - 2, -radius - 2, radius * 2 + 4, radius * 2 + 4);
      ctx.restore();
    }
  }
}

function AnimatedArt({ type }: { type: Scene }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const parent = element?.closest(".corridor-chapter") ?? element?.parentElement;
    const ctx = element?.getContext("2d");
    if (!element || !parent || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let shift = 0;
    let pointer = 0;
    let started = 0;

    function draw(time: number) {
      if (!ctx || !element) return;
      ctx.setTransform(element.width / 720, 0, 0, element.height / 420, 0, 0);
      ctx.clearRect(0, 0, 720, 420);
      shift += (pointer - shift) * .12;
      if (type === "wave") drawWave(ctx, time, shift);
      else if (type === "sphere") drawSphere(ctx, time, shift);
      else drawNetwork(ctx, time, shift, type === "memory");
    }

    function tick(now: number) {
      if (!started) started = now;
      draw((now - started) / 1000 + 2);
      frame = requestAnimationFrame(tick);
    }

    function update() {
      cancelAnimationFrame(frame);
      if (visible && !motion.matches) frame = requestAnimationFrame(tick);
      else draw(2);
    }

    function resize() {
      if (!element) return;
      const { width, height } = element.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio, 1.5);
      element.width = Math.max(1, Math.round(width * ratio));
      element.height = Math.max(1, Math.round(height * ratio));
      draw(2);
    }

    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    const observer = new ResizeObserver(resize);
    const pointerMove = (event: Event) => {
      const bounds = element.getBoundingClientRect();
      const position = ((event as MouseEvent).clientX - bounds.left) / bounds.width * 2 - 1;
      pointer = Math.max(-1, Math.min(1, position));
    };
    const pointerLeave = () => { pointer = 0; };
    resize();
    observer.observe(element);
    intersection.observe(element);
    motion.addEventListener("change", update);
    parent.addEventListener("mousemove", pointerMove);
    parent.addEventListener("mouseleave", pointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", update);
      parent.removeEventListener("mousemove", pointerMove);
      parent.removeEventListener("mouseleave", pointerLeave);
    };
  }, [type]);
  return <canvas ref={canvas} className="art-canvas" />;
}

export function ProjectArt({ type }: { type: Project["art"] }) {
  return <div className={`project-art project-art--${type}`} aria-hidden="true">
    <div className="art-grid" />
    <div className="art-caption"><span /><span>{artLabels[type]}</span></div>
    {type === "terminal" ? <div className="art-terminal">
      <span>KRISH-SHELL <i /></span>
      <code><span>$ ./shell</span><span>$ ps aux | sort</span><span>$ echo $PATH<span className="terminal-caret">_</span></span></code>
    </div> : <AnimatedArt type={type} />}
  </div>;
}
