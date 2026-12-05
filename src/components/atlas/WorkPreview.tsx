"use client";

import { useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import { Aperture, ArrowLeft, ArrowRight, Maximize2, Smartphone } from "lucide-react";
import type { Project } from "@/lib/portfolio-data";
import styles from "./Work.module.css";

export default function WorkPreview({ project, index, interactive = false }: {
  project: Project;
  index: number;
  interactive?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const [selection, setSelection] = useState("");
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const images = project.images.filter((src) => !failed.includes(src));
  const active = Math.max(0, images.indexOf(selection));
  const primary = images[active];
  const secondary = !interactive && images.length > 1 ? images[1] : undefined;
  const mobile = /mobile|android|ios/i.test(project.type);
  const host = project.liveUrl ? new URL(project.liveUrl).hostname : "";
  const tone = [styles.warm, styles.lilac, styles.sage][index % 3];

  function removeBroken(src: string) {
    setFailed((previous) => previous.includes(src) ? previous : [...previous, src]);
  }

  function step(direction: number) {
    setSelection(images[(active + direction + images.length) % images.length]);
  }

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.touches.length) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }

  const canSwipe = interactive && images.length > 1;
  const scene = (
    <div className={`${styles.scene} ${tone} ${mobile ? styles.mobileScene : ""} ${interactive ? styles.exhibit : ""}`}
      onTouchStart={canSwipe ? startSwipe : undefined} onTouchEnd={canSwipe ? finishSwipe : undefined}
      onTouchCancel={canSwipe ? () => { touchStart.current = null; } : undefined}>
      <div className={styles.print} aria-hidden="true" />
      <div className={styles.signature} aria-hidden="true">{mobile ? <Smartphone /> : <Aperture />}<span>{project.title}</span></div>
      {primary ? (
        <>
          <div className={styles.screenShadow} aria-hidden="true" />
          <div className={styles.screen}>
            <div className={styles.browserBar} aria-hidden="true"><i /><i /><i /><span>{host || project.title}</span></div>
            <div className={styles.viewport}>
              {(interactive ? images : [primary]).map((src, imageIndex) => <Image
                key={src} src={src} fill unoptimized sizes={interactive ? "92vw" : "(max-width: 650px) 90vw, 44vw"}
                data-active={src === primary} aria-hidden={interactive && src !== primary}
                alt={interactive && src === primary ? `${project.title} screenshot ${imageIndex + 1}` : ""}
                onError={() => removeBroken(src)} />)}
            </div>
          </div>
          {secondary && <div className={styles.smallScreen} aria-hidden="true">
            <div className={styles.browserBar}><i /><i /><i /></div>
            <div className={styles.viewport}><Image src={secondary} fill unoptimized sizes="20vw" alt="" onError={() => removeBroken(secondary)} /></div>
          </div>}
        </>
      ) : <div aria-hidden="true" className={styles.wordmark}>{project.title.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("")}</div>}
    </div>
  );

  if (!interactive) return scene;
  return (
    <figure className={styles.viewer} aria-label={`${project.title} screenshots`}>
      {scene}
      {primary && <figcaption className={styles.viewerBar}>
        <a href={primary} target="_blank" rel="noopener noreferrer" aria-label="Open full-size screenshot in a new tab"><Maximize2 size={15} /> Full size</a>
        {images.length > 1 && <div className={styles.imageControls} role="group" aria-label="Choose screenshot">
          <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}><ArrowLeft size={18} /></button>
          <span aria-live="polite" aria-atomic="true">{active + 1} / {images.length}</span>
          <button type="button" aria-label="Next screenshot" onClick={() => step(1)}><ArrowRight size={18} /></button>
        </div>}
      </figcaption>}
    </figure>
  );
}
