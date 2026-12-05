"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { useAtlasData, useAtlasLoad } from "./AtlasDataProvider";
import WorkPreview from "./WorkPreview";
import styles from "./Work.module.css";

export default function Work() {
  const { projects, unavailable } = useAtlasData();
  const { loading, retry } = useAtlasLoad();
  const [expanded, setExpanded] = useState(false);
  const failed = unavailable.includes("projects");
  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <div className="atlas-shell">
        <div className={styles.headingRow}>
          <div><p className={styles.eyebrow}><span />Portfolio / Work</p><h2 id="work-title">Selected work<span>.</span></h2></div>
          {projects.length > 2 && <button className={styles.all} type="button" aria-controls="work-projects" aria-expanded={expanded} aria-label={expanded ? "Show featured" : "View all projects"} onClick={() => setExpanded(!expanded)}>
            <span className={styles.allLong}>{expanded ? "Show featured" : "View all projects"}</span>
            <span className={styles.allShort}>{expanded ? "Featured" : `All ${projects.length}`}</span>{expanded ? <ChevronDown size={15} /> : <ArrowDownRight size={15} />}
          </button>}
        </div>
        {projects.length ? (
          <div id="work-projects" className={styles.gallery}>
            {(expanded ? projects : projects.slice(0, 2)).map((project, index) => (
              <article key={project.id} className={styles.card} data-reveal>
                <Link href={`/projects/${encodeURIComponent(project.id)}`} className={styles.projectLink} aria-label={`Explore ${project.title}`}>
                  <WorkPreview project={project} index={index} />
                  <div className={styles.info}>
                    <div>{project.type && <span className={styles.kind}>{project.type}</span>}<h3 className={styles.name}>{project.title}</h3>
                      {project.description && <p className={styles.excerpt}>{project.description}</p>}</div>
                    <span className={styles.openIcon}><ArrowUpRight size={19} /></span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : <div className={styles.notice} role="status">
          <p>{loading ? "Loading projects…" : failed ? "Projects couldn’t load." : "There are no published projects yet."}</p>
          {failed && !loading && <button onClick={retry}>Try again</button>}
        </div>}
      </div>
    </section>
  );
}
