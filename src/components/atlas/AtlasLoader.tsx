import { useId } from "react";
import styles from "./AtlasLoader.module.css";

type LoaderProps = { completed: number; total: number; leaving: boolean };
type Contour = { path: string; index: boolean; intensity: number };

// Survey lines close around three offset summits. Changing the warp with height
// gives the map irregular spurs and valleys while keeping each contour smooth.
function traceHill(cx: number, cy: number, rx: number, ry: number, phase: number, count: number): Contour[] {
  const round = (n: number) => Math.round(n * 10) / 10;
  return Array.from({ length: count }, (_, i) => {
    const level = (i + 0.7) / count;
    const size = 1 - level * 0.96;
    const points = Array.from({ length: 32 }, (_, j) => {
      const a = j * Math.PI / 16;
      const warp = 1 + 0.16 * Math.sin(3 * a + phase + level * 2)
        + 0.10 * Math.cos(5 * a - phase + level) + 0.055 * Math.sin(9 * a + 2.2 * level);
      return {
        x: cx + rx * size * Math.cos(a) * warp + 22 * Math.sin(level * 2.9 + phase),
        y: cy + ry * size * Math.sin(a) * warp - 18 * level + 9 * Math.cos(level * 4 + phase),
      };
    });
    const pieces = points.map((p, j) => {
      const next = points[(j + 1) % points.length];
      return `Q${round(p.x)} ${round(p.y)} ${round((p.x + next.x) / 2)} ${round((p.y + next.y) / 2)}`;
    });
    const last = points[points.length - 1], first = points[0];
    const path = `M${round((first.x + last.x) / 2)} ${round((first.y + last.y) / 2)}${pieces.join("")}Z`;
    return { path, index: i % 5 === 0, intensity: Math.min(1, 0.18 + level * 0.85 + (i % 5 === 0 ? 0.25 : 0)) };
  });
}

const contours = [
  ...traceHill(278, 118, 166, 83, 0.5, 30),
  ...traceHill(494, 150, 88, 51, 2.2, 17),
  ...traceHill(76, 154, 57, 39, 3.5, 12),
];

function SurveyMap() {
  const id = useId().replace(/:/g, "");
  const contoursId = `${id}-contours`;
  return (
    <svg aria-hidden="true" className={styles.map} viewBox="0 0 600 238" fill="none">
      <defs>
        <pattern id={`${id}-grid`} width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M0 25V0H25" stroke="#777869" strokeOpacity=".18" strokeWidth=".8" />
        </pattern>
        <linearGradient id={`${id}-beam`}>
          <stop stopColor="#ff7138" stopOpacity="0" />
          <stop offset=".94" stopColor="#ff8139" stopOpacity=".085" />
          <stop offset="1" stopColor="#ffba7a" stopOpacity=".22" />
        </linearGradient>
        <g id={contoursId}>
          {contours.map(({ path, index, intensity }, i) => (
            <path key={i} d={path} strokeOpacity={intensity} strokeWidth={index ? 1.45 : 0.82} />
          ))}
        </g>
      </defs>
      <rect x="0" y="12" width="600" height="215" fill={`url(#${id}-grid)`} />
      <g className={styles.lines}><use href={`#${contoursId}`} stroke="#ef7036" /></g>
      <g className={styles.highlight}><use href={`#${contoursId}`} stroke="#ffbd7c" /></g>
      <g className={styles.beam}>
        <rect x="-88" y="13" width="88" height="213" fill={`url(#${id}-beam)`} />
        <path d="M0 13v213" stroke="#ffa26a" strokeOpacity=".74" strokeWidth=".9" />
        <path d="m-3 9 3 4 3-4Z m0 221 3-4 3 4Z" fill="#ff9d61" />
      </g>
      <path d="M0 16V8h8m584 0h8v8M0 222v8h8m584 0h8v-8" stroke="#a9a294" />
      <g stroke="#aca598" strokeOpacity=".48">
        {Array.from({ length: 59 }, (_, i) => {
          const x = (i + 1) * 10;
          return <path key={x} d={`M${x} 8v${x % 50 === 0 ? 5 : 2}m0 ${x % 50 === 0 ? 212 : 218}v${x % 50 === 0 ? 5 : 2}`} />;
        })}
      </g>
      <g stroke="#f99a64" strokeWidth=".95">
        <path d="M263 94h12m-6-6v12M486 140h10m-5-5v10" />
        <path d="m275 90 13-13h12m196 58 10-10h10" strokeOpacity=".57" />
      </g>
      <g fill="#d7ac90" fontFamily="monospace" fontSize="7.5" letterSpacing="1">
        <text x="304" y="79">P.01</text><text x="520" y="127">P.02</text>
      </g>
    </svg>
  );
}

export default function AtlasLoader({ completed, total, leaving }: LoaderProps) {
  const knownTotal = Math.max(0, Math.floor(total));
  const checked = Math.max(0, Math.min(Math.floor(completed), knownTotal));
  const done = knownTotal > 0 && checked === knownTotal;
  return (
    <div className={styles.overlay} data-atlas-loader="" data-leaving={leaving || undefined}>
      <div className={styles.shell}>
        <div className={styles.brand} aria-hidden="true"><i />sparsh<span>.dev</span></div>
        <div className={styles.stage}>
          <div className={styles.plot}><SurveyMap /></div>
          <div className={styles.copy}>
            <h2>Mapping the portfolio<span>.</span></h2>
            <div className={styles.readout} role="status" aria-live="polite" aria-atomic="true">
              <span className={styles.state}><i data-complete={done || undefined} />{done ? "Survey complete" : "Reading collections"}</span>
              <span className={styles.count}>
                <strong>{String(checked).padStart(2, "0")}</strong> / {String(knownTotal).padStart(2, "0")}
                <span className={styles.srOnly}> collections checked</span>
              </span>
            </div>
            <div className={styles.progress} aria-hidden="true">
              <span style={{ transform: `scaleX(${knownTotal ? checked / knownTotal : 0})` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
