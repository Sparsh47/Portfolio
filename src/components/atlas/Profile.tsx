"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, FileText, MapPin, Minus, Plus } from "lucide-react";
import { testimonials } from "./ProfileNotes";
import styles from "./Profile.module.css";

const email = "sparshshandilya123@gmail.com";
const resume = "https://drive.google.com/file/d/1KJhqJtLeJv39wbtjfM3T4iyJ2HD4ZCpR/view?usp=sharing";

const disciplines = [
  { name: "Frontend", skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "React Native"] },
  { name: "Backend", skills: ["Node.js", "Express", "PostgreSQL", "MongoDB", "GraphQL", "Redis"] },
  { name: "Infrastructure", skills: ["Docker", "AWS", "GCP", "CI/CD", "Turborepo"] },
];

const roles = [
  { company: "Eazytaxes", role: "Full-stack Developer", date: "Feb 2025", from: true },
  { company: "Destino Solutions", role: "Software Developer Intern", date: "Oct 2024 – Feb 2025" },
  { company: "Curious Bunny Studios", role: "Full-stack Developer Intern", date: "Jul – Dec 2024" },
  { company: "Coding Ninjas", role: "MERN Stack Teaching Assistant", date: "Apr – Jun 2024" },
  { company: "Web3ProjectLinks", role: "Next.js Developer Intern", date: "Feb – Mar 2024" },
  { company: "CODSOFT", role: "Web Developer Intern", date: "Aug – Sep 2023" },
];

const profiles = [
  { title: "GitHub", url: "https://github.com/Sparsh47" },
  { title: "LinkedIn", url: "https://www.linkedin.com/in/sparsh47/" },
  { title: "Writing", url: "https://sparsh-shandilya.hashnode.dev/" },
];

function Toolkit() {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = disciplines.length;
    const destinations: Partial<Record<string, number>> = { ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1 };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className={styles.toolkit}>
      <h3 className={styles.subheading}>My toolkit</h3>
      <div className={styles.tabs} role="tablist" aria-label="Skill categories">
        {disciplines.map((discipline, index) => (
          <button key={discipline.name} type="button" role="tab" id={`atlas-stack-tab-${index}`}
            ref={(node) => { buttons.current[index] = node; }}
            aria-selected={active === index} aria-controls={`atlas-stack-panel-${index}`}
            tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => navigate(event, index)}>
            {discipline.name}
          </button>
        ))}
      </div>
      {disciplines.map((discipline, index) => (
        <div role="tabpanel" key={discipline.name} id={`atlas-stack-panel-${index}`} hidden={active !== index}
          aria-labelledby={`atlas-stack-tab-${index}`} tabIndex={0}>
          <ul className={styles.skillList}>{discipline.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

function Experience() {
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
          <ol className={styles.roles} id="atlas-experience-roles">
            {roles.map((job, index) => (
              <li key={job.company} hidden={!expanded && index >= 3}>
                <div>
                  <h3>{job.company}</h3>
                  <p>{job.role}</p>
                </div>
                <span className={styles.roleDate}>{job.from ? "Started " : ""}{job.date}</span>
              </li>
            ))}
          </ol>
          <button type="button" aria-expanded={expanded} aria-controls="atlas-experience-roles" className={styles.expand} onClick={() => setExpanded(!expanded)}>
            {expanded ? <Minus size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
            {expanded ? "Show fewer roles" : "Show earlier roles"}
          </button>
        </div>
      </div>
    </section>
  );
}

function ClientNotes() {
  const [index, setIndex] = useState(0);
  const note = testimonials[index];
  return (
    <section id="testimonials" className={styles.notes} aria-labelledby="notes-title">
      <div className={`atlas-shell ${styles.split}`}>
        <header data-reveal>
          <p className={styles.eyebrow}><span />Testimonials</p>
          <h2 id="notes-title" className={styles.title}>Client notes<span>.</span></h2>
        </header>
        <div className={styles.quotePanel} data-reveal>
          <div aria-live="polite" aria-atomic="true">
            <figure key={index} className={styles.quote}>
              <blockquote>“{note.content}”</blockquote>
              <figcaption>
                <span className={styles.avatar} aria-hidden="true">{note.avatarText}</span>
                <div><strong>{note.name}</strong><span>{note.project}</span></div>
              </figcaption>
            </figure>
          </div>
          <div className={styles.noteControls}>
            <button type="button" aria-label="Previous testimonial" onClick={() => setIndex((index + testimonials.length - 1) % testimonials.length)}><ArrowLeft size={16} /></button>
            <span aria-label={`Testimonial ${index + 1} of ${testimonials.length}`}>{String(index + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Next testimonial" onClick={() => setIndex((index + 1) % testimonials.length)}><ArrowRight size={16} /></button>
          </div>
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
            <p className={styles.lede}>Hi, I’m Sparsh. I build interfaces people can feel at home in, and the systems that keep them running.</p>
            <p className={styles.bodyText}>I studied computer science at Maharaja Agrasen Institute of Technology in Delhi. My work spans real-time editors, developer tools, and web and mobile apps for creative studios.</p>
            <Toolkit />
          </div>
        </div>
      </section>
      <Experience />
      <ClientNotes />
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
