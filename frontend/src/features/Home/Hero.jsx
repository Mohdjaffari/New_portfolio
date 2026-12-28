
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown, Code2, Globe,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Sparkles,
} from "lucide-react";
import "./Hero.css";
import { mediaUrl, usePublicProfile } from "../../services/publicPortfolio";
import EmailAction from "../../components/contact/EmailAction";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const { profile } = usePublicProfile();
  const [failedImage, setFailedImage] = useState("");
  const headline = profile?.heroSection?.mainTitle || profile?.title || "Digital portfolio";
  const words = headline.trim().split(/\s+/);
  const split = words.length > 3 ? words.length - 2 : 0;
  const image = mediaUrl(profile?.profileImage || profile?.heroSection?.imageUrl);
  const technologies = [...new Set([
    ...(profile?.skillsSection || []).map((skill) => skill.name),
    ...(profile?.heroSection?.stack ? [profile.heroSection.stack] : []),
  ].filter(Boolean))].slice(0, 5);
  const socials = (profile?.socialMediaLinks || []).filter((link) => link.url);

  const reveal = shouldReduceMotion
    ? {}
    : {
        initial: "hidden",
        animate: "visible",
        variants: containerVariants,
      };

  const itemReveal = shouldReduceMotion
    ? {}
    : { variants: itemVariants };

  return (
    <section className="hero" id="home">
      <div className="hero-background" aria-hidden="true">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-grid" />
      </div>

      <motion.div className="hero-container" {...reveal}>
        {/* LEFT: Introduction */}
        <div className="hero-content">
          <motion.div
            className="hero-availability glass-panel"
            {...itemReveal}
          >
            <span className="availability-dot" />
            <span>{profile?.title || "Portfolio"}</span>
            <Sparkles size={15} />
          </motion.div>

          <motion.p className="hero-eyebrow" {...itemReveal}>
            DESIGNING. DEVELOPING. DELIVERING.
          </motion.p>

          <motion.h1 className="hero-title" {...itemReveal}>
            {split > 0 && <>{words.slice(0, split).join(" ")}<br /></>}
            <span className="hero-gradient-text">
              {words.slice(split).join(" ")}
            </span>
          </motion.h1>

          <motion.p className="hero-description" {...itemReveal}>
            {profile?.heroSection?.subtitle || profile?.description || "Explore the portfolio, projects, and professional experience."}
          </motion.p>

          <motion.div
            className="hero-tech-stack"
            {...itemReveal}
          >
            {technologies.map((technology) => (
              <span className="hero-tech-badge" key={technology}>
                {technology}
              </span>
            ))}
          </motion.div>

          <motion.div className="hero-actions" {...itemReveal}>
            <a href="#projects" className="hero-button hero-button-primary">
              Explore my work
              <ArrowUpRight size={18} />
            </a>

            <a href="#contact" className="hero-button hero-button-secondary">
              <Mail size={17} />
              Let's talk
            </a>
          </motion.div>

          <motion.div className="hero-socials" {...itemReveal}>
            <span className="hero-social-label">FIND ME ON</span>

            {socials.map((link) => {
              const Icon = link.platform?.toLowerCase() === "github" ? Github : link.platform?.toLowerCase() === "linkedin" ? Linkedin : Globe;
              return <a key={link._id || link.url} href={link.url} target="_blank" rel="noreferrer"
                aria-label={link.platform} title={link.platform}><Icon size={19} /></a>;
            })}
            {profile?.email && <EmailAction email={profile.email} aria-label="Email" title="Email"><Mail size={19} /></EmailAction>}
          </motion.div>
        </div>

        {/* RIGHT: Sample portrait preview */}
        <motion.div
          className="hero-visual"
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, x: 24 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.85, delay: 0.25, ease: "easeOut" }}
        >
          <span className="hero-visual-index" aria-hidden="true">01 <i /> DIGITAL CRAFT</span>
          <div className="hero-portrait-frame is-uploaded">
            {image && failedImage !== image ? <img
              className="hero-sample-portrait"
              src={image}
              alt={profile?.title ? `${profile.title} portfolio portrait` : "Portfolio portrait"}
              onError={() => setFailedImage(image)}
            /> : <div className="hero-portrait-placeholder" aria-hidden="true"><Code2 size={68} strokeWidth={1.2} /></div>}
          </div>
          <span className="hero-visual-caption" aria-hidden="true">WEB · MOBILE<br />DESKTOP</span>
        </motion.div>
      </motion.div>

      <motion.a
        href="#about"
        className="hero-scroll"
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <span className="hero-scroll-icon">
          <ArrowDown size={15} />
        </span>
        <span>SCROLL TO EXPLORE</span>
      </motion.a>
    </section>
  );
}
