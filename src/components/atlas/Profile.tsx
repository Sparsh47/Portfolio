"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, FileText, MapPin, Minus, Plus } from "lucide-react";
import { useAtlasData } from "./AtlasDataProvider";
import type { PortfolioData } from "@/lib/portfolio-data";
import styles from "./Profile.module.css";

const email = "sparshshandilya123@gmail.com";
const resume = "https://drive.google.com/file/d/1KJhqJtLeJv39wbtjfM3T4iyJ2HD4ZCpR/view?usp=sharing";
const profiles = [
  { title: "GitHub", url: "https://github.com/Sparsh47" },
  { title: "LinkedIn", url: "https://www.linkedin.com/in/sparsh47/" },
  { title: "Writing", url: "https://sparsh-shandilya.hashnode.dev/" },
];

function Toolkit({ projects }: Pick<PortfolioData, "projects">) {
  const [selectedProject, setSelectedProject] = useState("");
  const groups = projects.filter((project) => project.title && project.technologies.length);
  if (!groups.length) return null;

  const active = groups.find((project) => project.id === selectedProject);
  const technologies = active ? active.technologies : Array.from(new Set(groups.flatMap((project) => project.technologies)));
  return (
    <div className={styles.toolkit}>
      <div className={styles.toolHeading}>
        <h3 className={styles.subheading}>Project toolkit</h3>
        <label className={styles.toolSelect}>
          <select aria-label="Show technologies by project" value={active?.id || ""} onChange={(event) => setSelectedProject(event.target.value)}>
            <option value="">All projects</option>
            {groups.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true" className={styles.skillsStage}>
        <ul key={active?.id || "all"} className={styles.skillList}>
          {technologies.map((skill, index) => (
            <li key={skill} style={{ animationDelay: `${Math.min(index, 6) * 36}ms` }}>{skill}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Services({ services, unavailable }: Pick<PortfolioData, "services" | "unavailable">) {
  if (!services.length && !unavailable.includes("services")) return null;
  return (
    <section id="services" className={styles.services} aria-labelledby="services-title">
      <div className="atlas-shell">
        <header className={styles.servicesHeader} data-reveal>
          <p className={styles.eyebrow}><span />Services</p>
          <h2 id="services-title" className={styles.title}>How I can help<span>.</span></h2>
        </header>
        {services.length ? (
          <div className={styles.serviceGrid}>
            {services.map((service) => (
              <article className={styles.service} key={service.id} data-reveal>
                <div aria-hidden="true" className={styles.serviceMark}><i /><i /><i /></div>
                {service.title && <h3>{service.title}</h3>}
                {service.description && <p>{service.description}</p>}
              </article>
            ))}
          </div>
        ) : <p className={styles.emptyState}>Services are temporarily unavailable.</p>}
      </div>
    </section>
  );
}

function Experience({ roles, unavailable }: Pick<PortfolioData, "roles" | "unavailable">) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section id="experience" className={styles.chapter} aria-labelledby="experience-title">
      <div className={`atlas-shell ${styles.split}`}>
        <header data-reveal>
          <p className={styles.eyebrow}><span />Career</p>
          <h2 id="experience-title" className={styles.title}>Experience<span>.</span></h2>
          <a className={styles.subtleLink} href={resume} target="_blank" rel="noreferrer">
            <FileText size={15} aria-hidden="true" /> View résumé <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </header>
        <div data-reveal>
          {roles.length ? (
            <ol className={styles.roles} id="atlas-experience-roles">
              {roles.map((job, index) => (
                <li key={job.id} hidden={!expanded && index >= 3}>
                  <div>
                    <h3>{job.company || job.role}</h3>
                    {job.company && job.role && <p>{job.role}</p>}
                    {job.description && <p className={styles.roleDetail}>{job.description}</p>}
                  </div>
                  {job.date && <span className={styles.roleDate}>{job.date}</span>}
                </li>
              ))}
            </ol>
          ) : (
            <p className={styles.emptyState}>{unavailable.includes("roles") ? "Experience is temporarily unavailable." : "No roles published yet."}</p>
          )}
          {roles.length > 3 && (
            <button type="button" aria-expanded={expanded} aria-controls="atlas-experience-roles" className={styles.expand} onClick={() => setExpanded(!expanded)}>
              {expanded ? <Minus size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
              {expanded ? "Show fewer roles" : "Show more roles"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ClientNotes({ testimonials, unavailable }: Pick<PortfolioData, "testimonials" | "unavailable">) {
  const [selectedId, setSelectedId] = useState("");
  const index = Math.max(0, testimonials.findIndex((note) => note.id === selectedId));
  const selectRelative = (step: number) => setSelectedId(testimonials[(index + step + testimonials.length) % testimonials.length].id);
  return (
    <section id="testimonials" className={styles.notes} aria-labelledby="notes-title">
      <div className={`atlas-shell ${styles.split}`}>
        <header data-reveal>
          <p className={styles.eyebrow}><span />Testimonials</p>
          <h2 id="notes-title" className={styles.title}>Client notes<span>.</span></h2>
        </header>
        <div className={styles.quotePanel} data-reveal>
          {testimonials.length ? (
            <div aria-live="polite" aria-atomic="true" className={styles.quoteStage}>
              {testimonials.map((note, i) => (
                <figure key={note.id} className={styles.quote} aria-hidden={i !== index}>
                  <blockquote>“{note.content}”</blockquote>
                  {(note.name || note.position) && (
                    <figcaption>
                      {note.avatarText && <span className={styles.avatar} aria-hidden="true">{note.avatarText}</span>}
                      <div>{note.name && <strong>{note.name}</strong>}{note.position && <span>{note.position}</span>}</div>
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          ) : (
            <p className={styles.emptyState}>{unavailable.includes("testimonials") ? "Testimonials are temporarily unavailable." : "No testimonials published yet."}</p>
          )}
          {testimonials.length > 1 && (
            <div className={styles.noteControls}>
              <button type="button" aria-label="Previous testimonial" onClick={() => selectRelative(-1)}><ArrowLeft size={16} /></button>
              <span aria-label={`Testimonial ${index + 1} of ${testimonials.length}`}>{String(index + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span>
              <button type="button" aria-label="Next testimonial" onClick={() => selectRelative(1)}><ArrowRight size={16} /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the email address to copy it");
    }
  }

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div className={`atlas-shell ${styles.contactInner}`}>
        <div data-reveal>
          <p className={styles.eyebrow}><span />Contact</p>
          <h2 id="contact-title">Let’s talk<span>.</span></h2>
          <p className={styles.invite}>Have a project in mind? I’d love to hear about it.</p>
        </div>
        <div className={styles.contactActions} data-reveal>
          <a className={styles.emailButton} href={`mailto:${email}`}>Say hello <ArrowUpRight size={20} aria-hidden="true" /></a>
          <div className={styles.emailRow}>
            <a href={`mailto:${email}`}>{email}</a>
            <button type="button" aria-label="Copy email address" onClick={copyEmail}>
              {status === "Email copied" ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
          <span className={styles.copyStatus} role="status">{status}</span>
        </div>
      </div>
    </section>
  );
}

export default function Profile() {
  const data = useAtlasData();
  return (
    <>
      <section id="about" className={styles.about} aria-labelledby="about-title">
        <div className={`atlas-shell ${styles.aboutGrid}`}>
          <figure className={styles.portrait} data-reveal>
            <div className={styles.photo}>
              <Image src="/profile.jpeg" alt="Portrait of Sparsh Shandilya" width={720} height={1280} sizes="(max-width: 700px) 90vw, 34vw" />
              <span className={styles.framing} aria-hidden="true" />
            </div>
            <figcaption><span>Sparsh Shandilya</span><span><MapPin size={12} aria-hidden="true" />Delhi, India</span></figcaption>
          </figure>
          <div className={styles.bio} data-reveal>
            <p className={styles.eyebrow}><span />About me</p>
            <h2 id="about-title" className={styles.title}>Behind the code<span>.</span></h2>
            <p className={styles.lede}>Hi, I’m Sparsh. Welcome to my corner of the web.</p>
            <a className={styles.subtleLink} href={profiles[0].url} target="_blank" rel="noreferrer">
              Visit my GitHub <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <Toolkit projects={data.projects} />
          </div>
        </div>
      </section>
      <Services services={data.services.filter(service => service.title || service.description)} unavailable={data.unavailable} />
      <Experience roles={data.roles.filter(role => role.role || role.company)} unavailable={data.unavailable} />
      <ClientNotes testimonials={data.testimonials.filter(note => note.content)} unavailable={data.unavailable} />
      <Contact />
      <footer className={styles.footer}>
        <div className={`atlas-shell ${styles.footerInner}`}>
          <span>© {new Date().getUTCFullYear()} Sparsh Shandilya</span>
          <nav aria-label="Social profiles">{profiles.map((profile) => <a key={profile.title} href={profile.url} target="_blank" rel="noreferrer">{profile.title}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</nav>
          <a href="#home" className={styles.toTop}>Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
