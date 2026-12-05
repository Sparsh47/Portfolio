"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { useAtlasData, useAtlasLoad } from "./AtlasDataProvider";
import WorkPreview from "./WorkPreview";
import type { Project } from "@/lib/portfolio-data";
import styles from "./Work.module.css";

const stackGroups = [
  { title: "Interface", test: /react|angular|vue|svelte|tailwind|css|html|quill|flutter|shadcn|radix|figma|framer|gsap/i },
  { title: "Data & storage", test: /mongo|sql|redis|prisma|dynamo|drizzle|firestore|mongoose|database/i },
  { title: "Models & AI", test: /gemini|openai|langchain|anthropic|hugging.?face/i },
  { title: "Application stack", test: /next|node|express|django|flask|fastapi|nest|socket|websocket|graphql|rails|spring|firebase|supabase/i },
  { title: "Infrastructure", test: /aws|docker|kubernetes|terraform|vercel|cloudflare|nginx|azure/i },
  { title: "Languages & tools", test: /.*/ },
];

// Describe documented capabilities only for technologies the project actually lists.
const capabilities = [
  { test: /^socket[ .-]?io$/i, use: "bidirectional events between clients and servers" },
  { test: /^websockets?$/i, use: "a persistent connection between browser and server" },
  { test: /^quill(\.js)?$/i, use: "rich-text editing" },
  { test: /gemini|openai/i, use: "access to generative models" },
  { test: /^react[ -]?native$/i, use: "native mobile interfaces" },
  { test: /^graphql$/i, use: "queries against a typed API schema" },
  { test: /^mongo(db)?$/i, use: "document-oriented storage" },
  { test: /^postgres(ql)?$|^mysql$/i, use: "relational data storage" },
  { test: /^redis$/i, use: "in-memory data access" },
  { test: /^typescript$/i, use: "type checking during development" },
  { test: /^tailwind( ?css)?$/i, use: "utility-based styling" },
  { test: /^react(\.js)?$/i, use: "component-based interfaces" },
  { test: /^docker$/i, use: "container packaging" },
];

function projectNotes(project: Project) {
  const notes: string[] = [];
  const text = project.description;
  if (/collaborat|co-edit/i.test(text) && /real[ -]?time|simultaneous/i.test(text)) {
    notes.push(`In ${project.title}, collaborators can work on the same material during a shared session.`);
  } else if (/generat/i.test(text) && /REST|API/i.test(text) && /code|endpoint|boilerplate/i.test(text)) {
    notes.push(`${project.title} makes the API scaffolding a generated starting point for development.`);
  }
  if (project.githubUrl) {
    const source = new URL(project.githubUrl);
    const repo = source.pathname.split("/").filter(Boolean).slice(0, 2).join("/");
    if (source.hostname === "github.com" && repo.includes("/")) {
      notes.push(`The source is published in the ${repo} repository.`);
    }
  }
  if (!notes.length && project.liveUrl) {
    notes.push(`Explore the live version of ${project.title} at ${new URL(project.liveUrl).hostname}.`);
  }
  if (!notes.length && project.images.length) {
    const platform = /mobile|android|ios/i.test(project.type) ? "mobile interface" : project.type.toLowerCase() === "web" ? "web interface" : "interface";
    notes.push(`The ${project.images.length === 1 ? "published screenshot shows" : "published screenshots show"} the ${platform} of ${project.title}.`);
  }
  return notes.join(" ");
}

function TechnicalNotes({ project }: { project: Project }) {
  const { technologies } = project;
  const context = projectNotes(project);
  const grouped = new Map<string, string[]>();
  for (const technology of technologies) {
    const group = stackGroups.find(({ test }) => test.test(technology))!;
    grouped.set(group.title, [...(grouped.get(group.title) ?? []), technology]);
  }
  const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" });
  const groups = stackGroups.filter((group) => grouped.has(group.title));
  const highlights = capabilities.flatMap(({ test, use }) => {
    const name = technologies.find((technology) => test.test(technology));
    return name ? [`${name} for ${use}`] : [];
  }).slice(0, 2);
  if (!context && !groups.length) return null;
  return (
    <section className={styles.build} aria-labelledby="build-heading">
      <h2 id="build-heading">Project notes<span>.</span></h2>
      {context && <p>{context}</p>}
      {highlights.length > 0 && <p>The project’s toolkit includes {list.format(highlights)}.</p>}
      {groups.length > 0 && <dl className={styles.stackList}>{groups.map((group) => (
        <div key={group.title}><dt>{group.title}</dt><dd>{grouped.get(group.title)!.map((tech) => <span key={tech}>{tech}</span>)}</dd></div>
      ))}</dl>}
    </section>
  );
}

export default function WorkDetail({ id }: { id: string }) {
  const { projects, unavailable } = useAtlasData();
  const { loading, retry } = useAtlasLoad();
  const index = projects.findIndex((item) => item.id === id);
  const project = projects[index];
  const next = projects.length > 1 && project ? projects[(index + 1) % projects.length] : null;
  const failed = unavailable.includes("projects");
  useEffect(() => {
    const original = document.title;
    document.title = project ? `${project.title} — Sparsh Shandilya` : "Project — Sparsh Shandilya";
    return () => { document.title = original; };
  }, [project]);

  return (
    <>
      <header className="atlas-header"><div className="atlas-shell atlas-header-inner">
        <Link href="/#home" aria-label="Sparsh Shandilya, home" className="atlas-brand"><span aria-hidden="true" className="atlas-brand-mark" />sparsh<span className="atlas-brand-domain">.dev</span></Link>
        <Link href="/#work" className={styles.back}><ArrowLeft size={16} /> Back to work</Link>
      </div></header>
      <main className={`atlas-shell ${styles.detail}`}>
        {project ? (
          <>
            <div className={styles.detailIntro}>
              <div className={styles.titleBlock}>
                <p className={styles.eyebrow}><span />Selected work{project.type && ` / ${project.type}`}</p>
                <h1>{project.title}<span>.</span></h1>
              </div>
              <WorkPreview key={project.id} project={project} index={index} interactive />
              {(project.description || project.liveUrl || project.githubUrl) && <div className={styles.overview}>
                {project.description && <p className={styles.lede}>{project.description}</p>}
                {(project.liveUrl || project.githubUrl) && <div className={styles.actions}>
                  {project.liveUrl && <a className="action action-primary" href={project.liveUrl} target="_blank" rel="noreferrer">Visit project <ArrowUpRight size={17} /></a>}
                  {project.githubUrl && <a className="action action-secondary" href={project.githubUrl} target="_blank" rel="noreferrer"><Github size={17} /> View source <ArrowUpRight size={16} /></a>}
                </div>}
              </div>}
            </div>
            <TechnicalNotes project={project} />
            {next && <Link className={styles.nextProject} href={`/projects/${encodeURIComponent(next.id)}`}>
              <div><span className={styles.kind}>Next project</span><strong>{next.title}</strong></div><ArrowRight size={27} />
            </Link>}
          </>
        ) : <div className={styles.missing} role="status">
          <p className={styles.eyebrow}><span />Selected work</p>
          <h1>{loading ? "Loading project…" : failed ? "Project unavailable." : "Project not found."}</h1>
          {!loading && <>
            <p>{failed ? "The project collection couldn’t load. Try again to get the latest version." : "This project is no longer in the portfolio. Explore the other work in the collection."}</p>
            <div className={styles.actions}>{failed && <button type="button" className="action action-primary" onClick={retry}>Try again</button>}<Link href="/#work" className="action action-secondary"><ArrowLeft size={16} /> Explore projects</Link></div>
          </>}
        </div>}
      </main>
    </>
  );
}
