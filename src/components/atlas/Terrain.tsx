"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MoveHorizontal, Pause, Play, RotateCcw } from "lucide-react";
import styles from "./Terrain.module.css";

type Vertex = { x: number; z: number; height: number; fade: number };
type Face = { a: number; b: number; c: number; light: number; fade: number; tall: number };
type Surface = { vertices: Vertex[]; faces: Face[]; summit: number };

const INITIAL_ANGLE = -0.21;
const INITIAL_TILT = 0.42;
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
const peaks = [
  { x: 0.03, z: -0.18, height: 1.01, width: 0.79, length: 0.81, twist: 0.34 },
  { x: -0.50, z: 0.08, height: 0.62, width: 0.55, length: 0.65, twist: 1.54 },
  { x: 0.56, z: 0.06, height: 0.67, width: 0.55, length: 0.57, twist: -0.75 },
  { x: -0.70, z: -0.25, height: 0.43, width: 0.48, length: 0.46, twist: 0.70 },
];

function elevation(x: number, z: number) {
  const ripple = Math.sin(x * 13 + z * 8) * Math.cos(z * 12 - x * 2);
  let mountain = 0;
  for (const peak of peaks) {
    const dx = (x - peak.x) / peak.width;
    const dz = (z - peak.z) / peak.length;
    const radius = Math.hypot(dx, dz);
    const angle = Math.atan2(dz, dx) + peak.twist + radius * 0.36;
    const spur = 1 + 0.15 * Math.cos(5 * angle) + 0.07 * Math.sin(9 * angle);
    const radial = radius * spur;
    const slope = Math.pow(Math.max(0, 1 - radial * 0.79), 1.65);
    mountain = Math.max(mountain, peak.height * slope);
  }
  const foothill = Math.max(0, 1 - (x / 1.18) ** 2 - (z / 0.98) ** 2);
  return mountain + foothill * (0.035 + 0.030 * ripple + 0.015 * Math.sin(33 * x + 15 * z) + 0.010 * Math.cos(19 * x - 24 * z));
}

function makeSurface(): Surface {
  const cols = 61, rows = 47;
  const vertices: Vertex[] = [];
  const faces: Face[] = [];
  let summit = 0;
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= cols; col++) {
      const x = (col / cols - 0.5) * 2.64;
      const z = (row / rows - 0.5) * 2.05;
      const height = elevation(x, z);
      const edge = Math.hypot(x / 1.33, z / 1.04);
      const fade = clamp((1.06 - edge) * 4.0, 0, 1);
      vertices.push({ x, z, height, fade });
      if (vertices[summit].height < height) summit = vertices.length - 1;
    }
  }
  function addFace(a: number, b: number, c: number) {
    const p = vertices[a], q = vertices[b], r = vertices[c];
    const fade = (p.fade + q.fade + r.fade) / 3;
    if (fade < 0.01) return;
    const dx = (q.x - p.x) * (r.z - p.z) - (r.x - p.x) * (q.z - p.z);
    const slopeX = ((q.height - p.height) * (r.z - p.z) - (r.height - p.height) * (q.z - p.z)) / dx;
    const slopeZ = ((q.x - p.x) * (r.height - p.height) - (r.x - p.x) * (q.height - p.height)) / dx;
    const normalLength = Math.hypot(slopeX, slopeZ, 1);
    const light = clamp((0.50 + (0.79 * slopeX - 0.39 * slopeZ) / normalLength), 0, 1.4);
    faces.push({ a, b, c, light, fade, tall: (p.height + q.height + r.height) / 3 });
  }
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * (cols + 1) + col;
      if ((col + row) % 2 === 0) {
        addFace(i, i + 1, i + cols + 2);
        addFace(i, i + cols + 2, i + cols + 1);
      } else {
        addFace(i, i + 1, i + cols + 1);
        addFace(i + 1, i + cols + 2, i + cols + 1);
      }
    }
  }
  return { vertices, faces, summit };
}

// Cache paint and mesh data once. Camera movement only reprojects existing vertices.
function createRenderer(context: CanvasRenderingContext2D) {
  const { vertices, faces, summit } = makeSurface();
  const points = vertices.map(() => ({ x: 0, y: 0, depth: 0 }));
  const triangles = faces.map(face => {
    const s = clamp(0.075 + face.light * 0.49 + face.tall * 0.28, 0, 1);
    const heightGain = clamp((face.tall + 0.045) * 3.8, 0.21, 1);
    const intensity = clamp(s * heightGain, 0.05, 1);
    // Trace elevation contours over the triangular survey grid.
    const corners = [face.a, face.b, face.c];
    const heights = corners.map(i => vertices[i].height);
    const crossings: { from: number; to: number; ratio: number }[] = [];
    const interval = 0.085;
    const low = Math.min(...heights), high = Math.max(...heights);
    for (let level = Math.ceil(low / interval) * interval; level < high; level += interval) {
      for (let edge = 0; edge < 3; edge++) {
        const from = corners[edge], to = corners[(edge + 1) % 3];
        const start = vertices[from].height, end = vertices[to].height;
        if ((start < level) === (end < level)) continue;
        crossings.push({ from, to, ratio: (level - start) / (end - start) });
      }
    }
    return {
      ...face, depth: 0, crossings,
      fill: `rgba(${Math.round(18 + 86 * intensity ** 1.8)},${Math.round(16 + 17 * intensity)},${Math.round(15 + 2 * intensity)},${face.fade})`,
      line: `rgba(255,${Math.round(84 + 96 * intensity)},${Math.round(24 + 62 * intensity)},${(0.12 + intensity * 0.83) * face.fade})`,
    };
  });

  return (width: number, height: number, angle: number, tilt: number) => {
    context.clearRect(0, 0, width, height);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const scale = Math.min(width / 2.69, height / 1.90);
    const centerY = height * 0.71;
    vertices.forEach((v, i) => {
      const depth = v.x * sin + v.z * cos;
      const point = points[i];
      point.x = width * 0.5 + (v.x * cos - v.z * sin) * scale;
      point.y = centerY + (depth * tilt - v.height * 0.98) * scale;
      point.depth = depth;
    });
    for (const t of triangles) t.depth = points[t.a].depth + points[t.b].depth + points[t.c].depth;
    triangles.sort((a, b) => a.depth - b.depth);
    context.lineWidth = Math.max(0.47, width / 900);
    context.lineJoin = "round";
    for (const t of triangles) {
      const a = points[t.a], b = points[t.b], c = points[t.c];
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.lineTo(c.x, c.y);
      context.closePath();
      context.fillStyle = t.fill;
      context.fill();
      context.strokeStyle = t.line;
      context.stroke();
      if (t.crossings.length) {
        context.beginPath();
        for (let i = 0; i < t.crossings.length; i++) {
          const edge = t.crossings[i], p = points[edge.from], q = points[edge.to];
          const x = p.x + (q.x - p.x) * edge.ratio;
          const y = p.y + (q.y - p.y) * edge.ratio;
          if (i % 2 === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = "rgba(255,178,110,0.58)";
        context.stroke();
      }
    }

    const apex = points[summit];
    const markLength = Math.min(24, width * 0.038);
    const markY = apex.y - markLength;
    context.strokeStyle = "rgba(255,152,94,0.65)";
    context.lineWidth = 0.7;
    context.beginPath();
    context.moveTo(apex.x + 2, apex.y - 2);
    context.lineTo(apex.x + markLength, markY);
    context.lineTo(apex.x + markLength + 12, markY);
    context.stroke();
    context.fillStyle = "#ffac79";
    context.fillRect(apex.x - 1.5, apex.y - 1.5, 3, 3);
    context.font = `${width < 400 ? 8 : 9}px ui-monospace, monospace`;
    context.fillText("P.01", apex.x + markLength + 16, markY + 3);
  };
}

export default function Terrain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef({ angle: INITIAL_ANGLE, tilt: INITIAL_TILT });
  const cameraRef = useRef({ angle: INITIAL_ANGLE, tilt: INITIAL_TILT });
  const dragRef = useRef<{ x: number; y: number; angle: number; tilt: number } | null>(null);
  const redraw = useRef<() => void>(() => {});
  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const helpId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const render = createRenderer(context);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, lastTime = 0, visible = false;
    let firstFrame = true;
    function schedule() {
      if (!frame && visible && !document.hidden && width && height) frame = requestAnimationFrame(tick);
    }
    function tick(time: number) {
      frame = 0;
      if (!visible || document.hidden) {
        lastTime = 0;
        return;
      }
      const camera = cameraRef.current, target = targetRef.current;
      const rotating = playingRef.current && !dragRef.current;
      const settling = Math.abs(camera.angle - target.angle) + Math.abs(camera.tilt - target.tilt) > 0.0003;
      const elapsed = lastTime ? Math.min(time - lastTime, 64) : 16.7;
      // Limit the continuous idle orbit, while letting direct input sample every frame.
      if (rotating && !settling && lastTime && elapsed < 1000 / 30 - 1) {
        schedule();
        return;
      }
      if (rotating) {
        const turn = elapsed * 0.000027;
        camera.angle += turn;
        target.angle += turn;
      }
      const blend = motion.matches || !settling ? 1 : 1 - Math.exp(-elapsed / 108);
      camera.angle += (target.angle - camera.angle) * blend;
      camera.tilt += (target.tilt - camera.tilt) * blend;
      render(width, height, camera.angle, camera.tilt);
      const azimuth = ((Math.round(camera.angle * 180 / Math.PI) % 360) + 360) % 360;
      const label = `AZ ${String(azimuth).padStart(3, "0")}°  /  EL ${Math.round(Math.asin(camera.tilt) * 180 / Math.PI)}°`;
      if (coordsRef.current && coordsRef.current.textContent !== label) coordsRef.current.textContent = label;
      if (firstFrame) {
        setReady(true);
        firstFrame = false;
      }
      lastTime = time;
      if (rotating || (settling && !motion.matches)) schedule();
      else lastTime = 0;
    }
    function resume() {
      lastTime = 0;
      schedule();
    }
    function resetMotion() {
      playingRef.current = !motion.matches;
      setPlaying(playingRef.current);
      resume();
    }
    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      resume();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    redraw.current = schedule;
    resize.observe(canvas);
    observer.observe(canvas);
    resetMotion();
    motion.addEventListener("change", resetMotion);
    document.addEventListener("visibilitychange", resume);
    return () => {
      resize.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", resetMotion);
      document.removeEventListener("visibilitychange", resume);
      cancelAnimationFrame(frame);
      redraw.current = () => {};
    };
  }, []);

  function setSpin(next: boolean) {
    playingRef.current = next;
    setPlaying(next);
    redraw.current();
  }

  function releaseDrag() {
    dragRef.current = null;
    redraw.current();
  }

  return (
    <figure className={styles.figure} aria-label="Interactive wireframe terrain study">
      <div className={styles.plate}>
        <div className={styles.glow} aria-hidden="true" />
        <div className={styles.frame} aria-hidden="true"><i /><i /><i /><i /></div>
        <div className={styles.annotation}><span className={styles.dot} /> FIG. 01 <span>/</span> TERRAIN STUDY</div>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          tabIndex={0}
          aria-label="Rotate mountain terrain"
          aria-describedby={helpId}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            dragRef.current = { x: event.clientX, y: event.clientY, ...cameraRef.current };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const drag = dragRef.current;
            if (!drag || !event.isPrimary) return;
            const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
            if (Math.abs(dx) + Math.abs(dy) < 3) return;
            if (playingRef.current) setSpin(false);
            targetRef.current.angle = drag.angle + dx * 0.006;
            targetRef.current.tilt = clamp(drag.tilt + dy * 0.0018, 0.18, 0.77);
            redraw.current();
          }}
          onLostPointerCapture={releaseDrag}
          onPointerCancel={releaseDrag}
          onPointerUp={releaseDrag}
          onKeyDown={event => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
            event.preventDefault();
            setSpin(false);
            const camera = targetRef.current;
            if (event.key === "ArrowLeft") camera.angle -= 0.12;
            if (event.key === "ArrowRight") camera.angle += 0.12;
            if (event.key === "ArrowUp") camera.tilt = clamp(camera.tilt + 0.06, 0.18, 0.77);
            if (event.key === "ArrowDown") camera.tilt = clamp(camera.tilt - 0.06, 0.18, 0.77);
            redraw.current();
          }}
        />
        <span className={styles.help} id={helpId}>Drag horizontally or use the arrow keys to rotate the terrain.</span>
        {!ready && <span className={styles.loading}>Tracing terrain<span>…</span></span>}
        <span className={styles.coordinates} ref={coordsRef}>AZ 348°  /  EL 25°</span>
      </div>
      <figcaption className={styles.caption}>
        <span className={styles.hint}><MoveHorizontal size={15} strokeWidth={1.4} /> Drag to rotate</span>
        <span className={styles.controls}>
          <button type="button" aria-label={playing ? "Pause terrain rotation" : "Play terrain rotation"} title={playing ? "Pause rotation" : "Play rotation"} onClick={() => setSpin(!playingRef.current)}>
            {playing ? <Pause size={12} /> : <Play size={12} />}
          </button>
          <button type="button" aria-label="Reset terrain view" title="Reset view" onClick={() => {
            const angle = cameraRef.current.angle;
            const delta = INITIAL_ANGLE - angle;
            targetRef.current = { angle: angle + Math.atan2(Math.sin(delta), Math.cos(delta)), tilt: INITIAL_TILT };
            setSpin(false);
          }}><RotateCcw size={13} /></button>
        </span>
      </figcaption>
    </figure>
  );
}
