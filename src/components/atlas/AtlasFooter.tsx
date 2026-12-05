import { ArrowUp, ArrowUpRight } from "lucide-react";
import VisitorCounter from "./VisitorCounter";
import styles from "./Profile.module.css";

const profiles = [
  { title: "GitHub", url: "https://github.com/Sparsh47" },
  { title: "LinkedIn", url: "https://www.linkedin.com/in/sparsh47/" },
  { title: "Writing", url: "https://sparsh-shandilya.hashnode.dev/" },
];

export default function AtlasFooter() {
  return <footer className={styles.footer}>
    <div className={`atlas-shell ${styles.footerInner}`}>
      <div className={styles.credit}><VisitorCounter /><span>© {new Date().getUTCFullYear()} Sparsh Shandilya</span></div>
      <nav aria-label="Social profiles">{profiles.map(profile =>
        <a key={profile.title} href={profile.url} target="_blank" rel="noreferrer">{profile.title}<ArrowUpRight size={13} aria-hidden="true" /></a>
      )}</nav>
      <a href="#top" className={styles.toTop}>Back to top <ArrowUp size={14} aria-hidden="true" /></a>
    </div>
  </footer>;
}
