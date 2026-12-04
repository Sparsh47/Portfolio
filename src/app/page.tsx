import { ArrowDown, ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { FaAws } from "react-icons/fa6";
import { SiDocker, SiNextdotjs, SiNodedotjs, SiPostgresql, SiReact, SiTypescript } from "react-icons/si";
import AtlasNavigation from "@/components/atlas/AtlasNavigation";
import Profile from "@/components/atlas/Profile";
import Terrain from "@/components/atlas/Terrain";
import Work from "@/components/atlas/Work";

const tools = [
  { name: "React", icon: SiReact }, { name: "Next.js", icon: SiNextdotjs },
  { name: "TypeScript", icon: SiTypescript }, { name: "Node.js", icon: SiNodedotjs },
  { name: "PostgreSQL", icon: SiPostgresql }, { name: "Docker", icon: SiDocker },
  { name: "AWS", icon: FaAws },
];

export default function Portfolio() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <AtlasNavigation />
      <main id="main">
        <section className="atlas-hero" id="home" aria-labelledby="hero-title">
          <div className="atlas-shell hero-inner">
            <div className="hero-copy">
              <p className="hero-role"><span aria-hidden="true" /> Full-stack developer</p>
              <h1 id="hero-title">Sparsh<br />Shandilya<span>.</span></h1>
              <p className="hero-intro">I build expressive interfaces and the systems behind them. From the first pixel to the last API call.</p>
              <div className="hero-actions">
                <a href="#work" className="action action-primary">Explore my work <ArrowDownRight size={18} /></a>
                <a href="#contact" className="action action-secondary">Get in touch <ArrowUpRight size={16} /></a>
              </div>
            </div>
            <div className="hero-terrain"><Terrain /></div>
          </div>
          <div className="atlas-shell hero-base">
            <a href="#work"><ArrowDown size={13} /> Scroll to explore</a>
            <span><MapPin size={13} /> Delhi, India</span>
          </div>
        </section>
        <div className="atlas-stack" aria-label="Technology stack">
          <div className="atlas-shell atlas-stack-inner">
            <span className="stack-label">Core stack</span>
            <ul>{tools.map(({ name, icon: Icon }) => <li key={name}><Icon aria-hidden="true" /><span>{name}</span></li>)}</ul>
          </div>
        </div>
        <Work />
        <Profile />
      </main>
    </>
  );
}
