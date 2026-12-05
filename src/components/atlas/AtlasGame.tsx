"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, RadioTower, RotateCcw, Shuffle } from "lucide-react";
import { useEffect, useReducer, useRef, type KeyboardEvent } from "react";
import styles from "./AtlasGame.module.css";

const COLUMNS = 9, ROWS = 7, TILE = 44;
const BASE = (ROWS - 1) * COLUMNS, SUMMIT = COLUMNS - 1;
const directions = [
  { name: "north", dx: 0, dy: -1, icon: ArrowUp },
  { name: "west", dx: -1, dy: 0, icon: ArrowLeft },
  { name: "south", dx: 0, dy: 1, icon: ArrowDown },
  { name: "east", dx: 1, dy: 0, icon: ArrowRight },
] as const;
type Bearing = typeof directions[number];
type MapData = { open: boolean[]; relays: number[] };
type Game = {
  mapNumber: number; map: MapData; position: number; steps: number;
  lit: number[]; visited: number[]; message: string; won: boolean;
};

function adjacent(cell: number, dx: number, dy: number) {
  const x = cell % COLUMNS + dx;
  const y = Math.floor(cell / COLUMNS) + dy;
  return x < 0 || x >= COLUMNS || y < 0 || y >= ROWS ? -1 : y * COLUMNS + x;
}

function makeMap(mapNumber: number): MapData {
  let seed = (Math.imul(mapNumber, 2654435761) + 7919) >>> 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const open = Array<boolean>(ROWS * COLUMNS).fill(false);
  const route = [BASE];
  open[BASE] = true;
  // Carve between unvisited rooms. Every carved square stays connected to base.
  while (route.length) {
    const at = route[route.length - 1];
    const options = directions.filter(({ dx, dy }) => {
      const next = adjacent(at, dx * 2, dy * 2);
      return next >= 0 && !open[next];
    });
    if (!options.length) { route.pop(); continue; }
    const { dx, dy } = options[Math.floor(random() * options.length)];
    const next = adjacent(at, dx * 2, dy * 2);
    open[adjacent(at, dx, dy)] = open[next] = true;
    route.push(next);
  }
  // Beacons occupy distinct parts of the pass. Both are accessible on every map.
  function beaconNear(target: number, excluded: number[]) {
    const x = target % COLUMNS, y = Math.floor(target / COLUMNS);
    return open.map((isOpen, cell) => ({
      cell, eligible: isOpen && !excluded.includes(cell),
      distance: Math.abs(cell % COLUMNS - x) + Math.abs(Math.floor(cell / COLUMNS) - y) + random() * 4,
    })).filter(point => point.eligible).sort((a, b) => a.distance - b.distance)[0].cell;
  }
  const first = beaconNear(COLUMNS + 1, [BASE, SUMMIT]);
  const second = beaconNear(BASE + COLUMNS - 2, [BASE, SUMMIT, first]);
  return { open, relays: [first, second] };
}

function start(mapNumber: number): Game {
  return { mapNumber, map: makeMap(mapNumber), position: BASE, steps: 0, lit: [], visited: [BASE], message: "At base camp", won: false };
}

type Action = { type: "new" | "restart" } | { type: "move"; dx: number; dy: number };

function play(game: Game, action: Action): Game {
  if (action.type === "new") return start(game.mapNumber + 1);
  if (action.type === "restart") return start(game.mapNumber);
  if (action.type !== "move" || game.won) return game;
  const position = adjacent(game.position, action.dx, action.dy);
  if (!game.map.open[position]) return { ...game, message: "Rocky terrain. Follow the open trail." };
  const newRelay = game.map.relays.includes(position) && !game.lit.includes(position);
  const lit = newRelay ? [...game.lit, position] : game.lit;
  const won = position === SUMMIT && lit.length === game.map.relays.length;
  const visited = game.visited.includes(position) ? game.visited : [...game.visited, position];
  let message = "On the trail";
  if (won) message = "Summit reached. Signal restored!";
  else if (position === SUMMIT) message = "Find both relays, then return to the flag.";
  else if (newRelay) message = lit.length === 2 ? "Both relays online. Head for the flag!" : "First relay online!";
  return { ...game, position, steps: game.steps + 1, lit, visited, won, message };
}

function MapSymbols() {
  return <defs>
    <pattern id="trail-gravel" width="29" height="25" patternUnits="userSpaceOnUse">
      <path d="M4 7h2m13 9h1m4 3h2" stroke="#c2bb91" strokeWidth="1" opacity=".27" />
    </pattern>
    <symbol id="trail-peak" viewBox="0 0 44 44">
      <path d="M0 34 10 18l5 5L26 5l17 29Z" fill="#354b43" stroke="#617263" strokeLinejoin="round" />
      <path d="m26 5-3 17 3-2 2 3 1-3 14 14Z" fill="#213730" />
      <path d="m21 14 5-9 5 10-4-3-2 4-1-4Z" fill="#b0bc9b" />
      <path d="m4 36 6-2m21 4h5m-23-1 3-1" stroke="#667961" strokeWidth="1.2" />
    </symbol>
    <symbol id="trail-forest" viewBox="0 0 44 44">
      <g fill="#344c3e" stroke="#71856a" strokeWidth="1">
        <path d="m14 8-5 8h3l-5 8h4l-7 8h20l-7-8h4l-6-8h3Z" />
        <path d="m31 3-6 10h3l-6 10h4l-6 9h22l-7-9h4l-7-10h4Z" />
      </g>
      <path d="M14 31v5m17-5v5" stroke="#8b9376" strokeWidth="2" />
    </symbol>
    <symbol id="trail-relay" viewBox="0 0 44 44">
      <path d="M17 33h10m-4-14 4 14m-6-14-4 14m2-6h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22" cy="16" r="2.7" fill="currentColor" />
      <path d="M17 11a7 7 0 0 0 0 10m10-10a7 7 0 0 1 0 10m-13-13a11 11 0 0 0 0 16m16-16a11 11 0 0 1 0 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </symbol>
    <symbol id="trail-flag" viewBox="0 0 44 44">
      <path d="M14 34h14m-10-2V9" fill="none" stroke="#f9f1cc" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M19 9c5-4 9 5 16 0l-2 12c-6 5-9-4-14 0Z" fill="#efdf9b" />
    </symbol>
    <symbol id="trail-pip" viewBox="0 0 44 44">
      <ellipse cx="22" cy="36" rx="13" ry="3" fill="#08100d" opacity=".55" />
      <g shapeRendering="crispEdges">
        <path d="M20 4h4v5h-4Z" fill="#c1cbba" /><path d="M20 3h4v3h-4Z" fill="#ffa166" />
        <path d="M12 9h20v3h3v15h-3v4H12v-4H9V12h3Z" fill="#e27438" />
        <path d="M13 10h18v3H13Z" fill="#ffba79" />
        <path d="M12 15h20v10H12Z" fill="#25322c" />
        <path d="M15 17h4v4h-4Zm10 0h4v4h-4Z" fill="#ffcf8f" />
        <path d="M15 27h14v4H15Z" fill="#ffab60" />
        <path d="M12 31h6v4h-7v-2h1Zm14 0h6v4h-7v-2h1Z" fill="#bec4ad" />
      </g>
    </symbol>
  </defs>;
}

const keyDirections: Record<string, number> = { ArrowUp: 0, w: 0, ArrowLeft: 1, a: 1, ArrowDown: 2, s: 2, ArrowRight: 3, d: 3 };

export default function AtlasGame() {
  const [game, dispatch] = useReducer(play, 1, start);
  const board = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = consoleRef.current;
    if (!panel) return;
    const orientation = window.matchMedia("(orientation: landscape)");
    let landscape = orientation.matches;
    let viewing = false;
    let stopFollowing: (() => void) | undefined;
    const visible = new IntersectionObserver(([entry]) => {
      if (orientation.matches === landscape) viewing = entry.intersectionRatio >= 0.6;
    }, { rootMargin: "-52px 0px 0px", threshold: 0.6 });
    visible.observe(panel);

    const rotate = () => {
      stopFollowing?.();
      landscape = orientation.matches;
      if (!viewing || document.querySelector("dialog[open]")) return;

      // Expanding project cards above the game can shift it again after layout.
      // Follow that brief reflow, giving control back on the next user gesture.
      let frame = 0;
      const align = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => panel.scrollIntoView({ block: "start", behavior: "instant" }));
      };
      const sizes = new ResizeObserver(align);
      const input = new AbortController();
      const stop = () => {
        sizes.disconnect();
        input.abort();
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        stopFollowing = undefined;
      };
      const timer = window.setTimeout(stop, 800);
      stopFollowing = stop;
      sizes.observe(document.body);
      sizes.observe(panel);
      for (const event of ["pointerdown", "touchstart", "wheel", "keydown"]) {
        window.addEventListener(event, stop, { passive: true, signal: input.signal });
      }
      align();
    };

    orientation.addEventListener("change", rotate);
    return () => {
      visible.disconnect();
      orientation.removeEventListener("change", rotate);
      stopFollowing?.();
    };
  }, []);

  const moves = directions.filter(({ dx, dy }) => game.map.open[adjacent(game.position, dx, dy)]);
  const move = ({ dx, dy }: Bearing) => dispatch({ type: "move", dx, dy });

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (game.won || event.altKey || event.metaKey || event.ctrlKey) return;
    const direction = keyDirections[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (direction === undefined) return;
    event.preventDefault();
    move(directions[direction]);
  }

  return <section id="game" className={styles.section} aria-labelledby="signal-trail-heading">
    <div className={`atlas-shell ${styles.layout}`}>
      <div className={styles.copy} data-reveal>
        <p className={styles.eyebrow}><span />Field game</p>
        <h2 id="signal-trail-heading">Signal Trail<span>.</span></h2>
        <p className={styles.intro}>Guide Pip through the pass. Light both relays, then reach the summit flag.</p>
        <div className={styles.legend}>
          <span><RadioTower size={17} aria-hidden="true" />Relay</span>
          <span><Flag size={16} aria-hidden="true" />Summit</span>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.newTrail} onClick={() => { dispatch({ type: "new" }); board.current?.focus({ preventScroll: true }); }}><Shuffle size={16} /> New trail</button>
          <button type="button" onClick={() => { dispatch({ type: "restart" }); board.current?.focus({ preventScroll: true }); }}><RotateCcw size={15} /> Restart</button>
        </div>
      </div>
      <div ref={consoleRef} className={styles.console} data-reveal>
        <div className={styles.topLine}>
          <span className={styles.mapName}><i /> Trail {String(game.mapNumber).padStart(2, "0")}</span>
          <span>Relays <b>{game.lit.length} / 2</b></span><span>Steps <b>{game.steps}</b></span>
        </div>
        <div ref={board} tabIndex={0} role="group" aria-label="Signal Trail playable map" aria-describedby="trail-directions trail-landmarks trail-position"
          onKeyDown={onKey} className={styles.board}>
          <svg aria-hidden="true" viewBox={`0 0 ${COLUMNS * TILE} ${ROWS * TILE}`} className={styles.map} preserveAspectRatio="xMidYMid meet">
            <MapSymbols />
            <rect width="100%" height="100%" fill="#162a23" />
            {game.map.open.map((open, cell) => {
              const x = cell % COLUMNS * TILE, y = Math.floor(cell / COLUMNS) * TILE;
              const relay = game.map.relays.includes(cell);
              const visited = game.visited.includes(cell);
              const reachable = open && moves.find(({ dx, dy }) => adjacent(game.position, dx, dy) === cell);
              return <g key={cell} transform={`translate(${x} ${y})`}
                data-cell={cell} data-open={open} data-relay={relay || undefined}
                className={reachable && !game.won ? styles.reachable : undefined}
                onClick={() => { board.current?.focus({ preventScroll: true }); if (reachable) move(reachable); }}>
                {open ? <>
                  <rect width={TILE} height={TILE} fill={visited ? "#455343" : "#38483e"} />
                  <rect width={TILE} height={TILE} fill="url(#trail-gravel)" />
                  <rect x=".5" y=".5" width="43" height="43" stroke="#adbd94" strokeOpacity=".13" strokeDasharray="2 4" fill="none" />
                  {visited && cell !== game.position && !relay && cell !== SUMMIT && <circle cx="22" cy="22" r="2.4" fill="#f5a369" />}
                  {relay && <use href="#trail-relay" width="44" height="44" color={game.lit.includes(cell) ? "#a9e198" : "#ffb179"} />}
                  {cell === SUMMIT && <use href="#trail-flag" width="44" height="44" />}
                  {reachable && <rect className={styles.hoverTile} x="1" y="1" width="42" height="42" fill="none" stroke="#ffc097" strokeWidth="1.5" />}
                </> : <use href={(cell + game.mapNumber) % 4 === 0 ? "#trail-forest" : "#trail-peak"} x="1" y="3" width="42" height="39" />}
              </g>;
            })}
            <g className={styles.pip} style={{ transform: `translate(${game.position % COLUMNS * TILE}px, ${Math.floor(game.position / COLUMNS) * TILE}px)` }}>
              <use href="#trail-pip" width="44" height="44" />
            </g>
          </svg>
        </div>
        <div className={styles.controls}>
          <div>
            <p className={styles.status} role="status" aria-live="polite" data-win={game.won || undefined}>{game.message}</p>
            <p id="trail-directions" className={styles.help}>
              <span className={styles.keyboardHint}>Focus the map and use the arrow keys.</span>
              <span className={styles.touchHint}>Tap a lit tile or use the arrows.</span>
            </p>
            <span id="trail-landmarks" className={styles.srOnly}>
              The flag is in row 1, column {COLUMNS}. Relays are at {game.map.relays.map(cell =>
                `row ${Math.floor(cell / COLUMNS) + 1}, column ${cell % COLUMNS + 1}`).join(" and ")}.
            </span>
            <span id="trail-position" className={styles.srOnly} aria-live="polite">
              Row {Math.floor(game.position / COLUMNS) + 1}, column {game.position % COLUMNS + 1}. {game.won ? "Trail complete." : `Open paths: ${moves.map(d => d.name).join(", ")}.`}
            </span>
          </div>
          <div className={styles.pad} role="group" aria-label="Movement controls">
            {directions.map(d => <button type="button" key={d.name} aria-label={`Move ${d.name}`} disabled={game.won}
              onClick={() => move(d)}><d.icon size={15} aria-hidden="true" /></button>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
