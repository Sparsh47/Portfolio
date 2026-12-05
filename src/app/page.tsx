import { ArrowDown, ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import AtlasNavigation from "@/components/atlas/AtlasNavigation";
import Profile from "@/components/atlas/Profile";
import Terrain from "@/components/atlas/Terrain";
import { GuideEncounter } from "@/components/atlas/FieldGuide";
import StackStrip from "@/components/atlas/StackStrip";
import Work from "@/components/atlas/Work";

export default function Portfolio() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <AtlasNavigation />
      <main id="main">
        <section className="atlas-hero" id="home" aria-labelledby="hero-title">
          <div className="atlas-shell hero-inner">
            <header className="hero-heading">
              <div className="hero-byline">
                <p className="hero-role"><span aria-hidden="true" /> Full-stack developer</p>
                <span className="hero-location"><MapPin size={12} aria-hidden="true" /> Delhi, India</span>
              </div>
              <h1 id="hero-title">Sparsh<br />Shandilya<span>.</span></h1>
            </header>
            <div className="hero-terrain"><Terrain /><GuideEncounter /></div>
            <div className="hero-summary">
              <p className="hero-intro">I build expressive interfaces and the systems behind them. From the first pixel to the last API call.</p>
              <div className="hero-actions">
                <a href="#work" className="action action-primary">Explore my work <ArrowDownRight size={18} /></a>
                <a href="#contact" className="action action-secondary">Get in touch <ArrowUpRight size={16} /></a>
              </div>
            </div>
          </div>
          <div className="atlas-shell hero-base">
            <a href="#work"><ArrowDown size={13} /> Scroll to explore</a>
            <span><MapPin size={13} /> Delhi, India</span>
          </div>
        </section>
        <StackStrip />
        <Work />
        <Profile />
      </main>
    </>
  );
}
