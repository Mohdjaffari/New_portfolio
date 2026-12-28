import { Link, useLocation } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Code2, Github, Globe, Linkedin, Mail, MapPin } from "lucide-react";
import { usePublicProfile } from "../../services/publicPortfolio";
import EmailAction from "../contact/EmailAction";
import "./PublicFooter.css";

const links = [
  ["Home", "/"], ["Projects", "/projects"], ["Blog", "/blogs"], ["About", "/about"], ["Contact", "/contact"],
];

export default function PublicFooter() {
  const { pathname } = useLocation();
  const { profile } = usePublicProfile();
  if (pathname.startsWith("/admin") || pathname === "/login") return null;
  const socials = profile?.socialMediaLinks || [];
  function backToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }
  return <footer className="portfolio-footer">
    <div className="portfolio-footer-inner">
      <div className="portfolio-footer-grid">
        <div className="portfolio-footer-about">
          <Link to="/" className="portfolio-footer-brand"><span><Code2 size={23} /></span>
            <div><strong>{profile?.title || "Portfolio"}</strong><small>{profile?.heroSection?.stack || "Developer portfolio"}</small></div></Link>
          {profile?.description && <p>{profile.description}</p>}
          {socials.length > 0 && <div className="portfolio-footer-socials" aria-label="Social profiles">{socials.map((social) => {
            const platform = social.platform?.toLowerCase();
            const Icon = platform === "github" ? Github : platform === "linkedin" ? Linkedin : Globe;
            return <a key={social._id || social.url} href={social.url} target="_blank" rel="noreferrer" aria-label={social.platform} title={social.platform}><Icon size={18} /></a>;
          })}</div>}
        </div>
        <nav className="portfolio-footer-nav" aria-label="Footer navigation"><h2>Explore</h2>
          {links.map(([name, to]) => <Link key={to} to={to}>{name}</Link>)}
        </nav>
        <div className="portfolio-footer-contact"><h2>Get in touch</h2><p>Have a project or collaboration in mind?</p>
          {profile?.email && <EmailAction className="portfolio-footer-email" email={profile.email}><Mail size={16} /> <span>{profile.email}</span><ArrowUpRight size={15} /></EmailAction>}
          {profile?.location && <span className="portfolio-footer-location"><MapPin size={16} /> {profile.location}</span>}
          <Link className="portfolio-footer-contact-link" to="/contact">Send an inquiry <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="portfolio-footer-bottom"><span>© {new Date().getFullYear()} {profile?.title || "Portfolio"}. All rights reserved.</span>
        <button type="button" onClick={backToTop}>Back to top <ArrowUp size={15} /></button></div>
    </div>
  </footer>;
}
