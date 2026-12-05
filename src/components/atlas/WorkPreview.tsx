"use client";

import { useState } from "react";
import Image from "next/image";
import { Aperture, ArrowLeft, ArrowRight, Smartphone } from "lucide-react";
import type { Project } from "@/lib/portfolio-data";
import styles from "./Work.module.css";

export default function WorkPreview({ project, index, interactive = false }: {
  project: Project;
  index: number;
  interactive?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const [selection, setSelection] = useState("");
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

  return (
    <div className={`${styles.scene} ${tone} ${mobile ? styles.mobileScene : ""} ${interactive ? styles.exhibit : ""}`}>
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
      ) : <div aria-hidden="true" className={styles.wordmark}>{project.title}</div>}
      {interactive && images.length > 1 && <div className={styles.imageControls} aria-label="Project screenshots">
        <button type="button" aria-label="Previous screenshot" onClick={() => setSelection(images[(active - 1 + images.length) % images.length])}><ArrowLeft size={17} /></button>
        <span aria-live="polite">{active + 1} / {images.length}</span>
        <button type="button" aria-label="Next screenshot" onClick={() => setSelection(images[(active + 1) % images.length])}><ArrowRight size={17} /></button>
      </div>}
    </div>
  );
}
