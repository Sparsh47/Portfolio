"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Code2, Github, Layers3, X } from "lucide-react";
import styles from "./Work.module.css";

const projects = [
  {
    name: "Nexum",
    kind: "Developer tools",
    medium: "Collaborative code editor",
    intro: "A shared workspace for writing code together in real time.",
    concept: "Working on code together usually means moving between a chat, an editor, and a terminal. Nexum brings the file tree, editor, and terminal into one browser workspace.",
    build: "The Next.js interface talks to a backend through REST APIs and WebSockets. Persistent connections let collaborators see edits as they happen while keeping the project files within reach.",
    stack: ["Next.js", "WebSockets", "REST APIs"],
    url: "https://github.com/Sparsh47/nexum",
  },
  {
    name: "Versatile",
    kind: "Productivity",
    medium: "AI writing workspace",
    intro: "A collaborative document editor with an AI writing assistant built in.",
    concept: "Two writers can work in the same document and generate content without leaving the page. A personal dashboard keeps their documents together between sessions.",
    build: "Quill powers the rich-text editor. Socket.IO synchronizes changes across collaborators, MongoDB stores documents, and an OpenAI integration brings generation into the editing flow.",
    stack: ["Quill.js", "Socket.IO", "OpenAI", "MongoDB"],
    url: "https://github.com/Sparsh47/versaile-frontend",
  },
  {
    name: "RestEZ",
    kind: "Developer tools",
    medium: "REST API generator",
    intro: "A code-generation workspace for building REST APIs with less boilerplate.",
    concept: "Setting up a new API often starts with writing the same endpoint scaffolding. RestEZ generates API code so developers can focus on the behavior of their application.",
    build: "The platform pairs a Next.js and TypeScript interface with Gemini-powered generation. An API workspace organizes endpoints and their generated code, backed by MongoDB.",
    stack: ["Next.js", "TypeScript", "Gemini", "MongoDB"],
    url: "https://github.com/Sparsh47/REST-EZ",
  },
] as const;

type Project = (typeof projects)[number];

function ProjectArt({ name }: { name: Project["name"] }) {
  if (name === "Nexum") {
    return (
      <div className={`${styles.cover} ${styles.nexum}`} aria-hidden="true">
        <div className={styles.dotGrid} />
        <div className={styles.coverBrand}><Layers3 />nexum</div>
        <div className={styles.editorBack} />
        <div className={styles.editor}>
          <div className={styles.windowBar}><i /><i /><i /><span>nexum / workspace</span></div>
          <div className={styles.codePanel}>
            <div className={styles.fileTree}><b>FILES</b><span>⌄ src</span><span>　 app.ts</span><span>　 room.ts</span><span>⌄ lib</span><span>　 sync.ts</span></div>
            <div className={styles.codeBody}>
              <b>room.ts</b>
              <code><em>import</em> &#123; connect &#125;<br />　<em>from</em> <strong>&quot;./workspace&quot;</strong>;<br /><br /><em>const</em> room = connect();<br />room.<strong>on</strong>(<strong>&quot;change&quot;</strong>,<br />　(update) =&gt; &#123;<br />　　editor.<strong>sync</strong>(update);<br />　&#125;);</code>
            </div>
          </div>
        </div>
        <div className={styles.terminal}><span>⌁ &nbsp; Terminal</span><code><b>❯</b> npm run dev<br /><i>●</i> workspace ready</code></div>
      </div>
    );
  }
  if (name === "Versatile") {
    return (
      <div className={`${styles.cover} ${styles.versatile}`} aria-hidden="true">
        <div className={styles.rings} />
        <div className={styles.versatileBrand}><i>V</i> Versatile</div>
        <div className={styles.paperShadow} />
        <div className={styles.paper}>
          <div className={styles.paperHeader}><span>Document</span><b>•••</b></div>
          <div className={styles.toolsRow}><b>B</b><i>I</i><u>U</u> <span>≡　 ☷</span></div>
          <div className={styles.paperBody}><small>WORKING DRAFT</small><strong>A place for<br /><i>ideas.</i></strong><div className={styles.textLines} /></div>
        </div>
        <div className={styles.aiChip}>✦ &nbsp; Writing assistant</div>
      </div>
    );
  }
  return (
    <div className={`${styles.cover} ${styles.restez}`} aria-hidden="true">
      <div className={styles.dotGrid} />
      <div className={styles.coverBrand}><Code2 />RestEZ</div>
      <div className={styles.apiWindow}><div className={styles.windowBar}><i /><i /><i /><span>api / endpoints</span></div>
        <div className={styles.apiList}><b>Endpoints</b><span><em>GET</em> /projects</span><span><em>POST</em> /projects</span><span><em>GET</em> /projects/:id</span></div>
      </div>
    </div>
  );
}

function ProjectDetail({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="project-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={styles.detailBody}>
        <header className={styles.detailHeader}><span>{project.kind} / Project notes</span><button type="button" onClick={onClose} aria-label="Close project notes" autoFocus><X size={20} /></button></header>
        <h2 id="project-title">{project.name}<span>.</span></h2>
        <p className={styles.intro}>{project.intro}</p>
        <h3>The idea</h3><p>{project.concept}</p>
        <h3>The build</h3><p>{project.build}</p>
        <ul className={styles.stack}>{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
        <a className={styles.source} href={project.url} target="_blank" rel="noreferrer"><Github size={17} /> Explore the source <ArrowUpRight size={17} /></a>
      </div>
    </dialog>
  );
}

export default function Work() {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <div className="atlas-shell">
        <div className={styles.headingRow}>
          <div><p className={styles.eyebrow}><span />Portfolio / Work</p><h2 id="work-title">Selected work<span>.</span></h2></div>
          <button className={styles.all} type="button" aria-controls="work-projects" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show featured" : "View all projects"}{expanded ? <ChevronDown size={15} /> : <ArrowDownRight size={15} />}
          </button>
        </div>
        <div id="work-projects" className={styles.gallery}>
          {projects.slice(0, expanded ? 3 : 2).map((project) => (
            <article key={project.name} className={styles.card} data-reveal>
              <button className={styles.projectButton} type="button" onClick={() => setSelected(project)} aria-label={`Read ${project.name} project notes`} aria-haspopup="dialog">
                <ProjectArt name={project.name} />
                <span className={styles.info}><span><span className={styles.kind}>{project.kind}</span><span className={styles.name}>{project.name}</span><span className={styles.medium}>{project.medium}</span></span><span className={styles.openIcon}><ArrowUpRight size={19} /></span></span>
              </button>
            </article>
          ))}
        </div>
      </div>
      {selected && <ProjectDetail project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
