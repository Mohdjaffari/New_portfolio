
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import "./AboutHero.css";
import { mediaUrl, usePublicProfile } from "../../services/publicPortfolio";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

export default function About() {
  const shouldReduceMotion = useReducedMotion();
  const { profile } = usePublicProfile();
  const [failedImage, setFailedImage] = useState("");
  const image = mediaUrl(profile?.profileImage || profile?.heroSection?.imageUrl);
  const areas = profile?.developmentAreasSection || [];

  const reveal = shouldReduceMotion
    ? {}
    : {
        initial: "hidden",
        whileInView: "visible",
        viewport: { once: true, amount: 0.2 },
        variants: containerVariants,
      };

  return (
    <section className="portfolio-section about-section" id="about">
      <div className="about-grid">
        {/* Visual profile card */}
        <motion.div
          className="about-visual glass-panel"
          initial={shouldReduceMotion ? false : { opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div className="about-visual-top">
            <span className="about-profile-mark">MJ</span>
            <span>ABOUT / PROFILE</span>
            <span className="about-profile-status">{profile?.heroSection?.stack || "PROFILE"}</span>
          </div>

          <div className="about-profile-content">
            <div className="about-portrait">
              {image && failedImage !== image ? <img
                src={image}
                alt="Portfolio portrait"
                onError={() => setFailedImage(image)}
                loading="lazy"
                decoding="async"
              /> : <span className="about-portrait-placeholder"><Code2 size={45} /></span>}
              <span className="about-portrait-index" aria-hidden="true">01 / PROFILE</span>
            </div>

            <div className="about-profile-copy">
              <span className="about-card-label">DESIGN · ENGINEERING · DELIVERY</span>
              <h3>{profile?.title || "Professional profile"}</h3>
              <p>
                {profile?.description || "Explore the portfolio and professional background."}
              </p>
            </div>
          </div>

          <div className="about-stats">
            {areas.slice(0, 3).map((item) => (
              <div key={item._id || item.name}>
                <strong>{item.name}</strong>
                <span>{item.technologies?.join(", ") || "Development"}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* About content */}
        <motion.div className="about-content" {...reveal}>
          <motion.span
            className="section-eyebrow"
            variants={itemVariants}
          >
            ABOUT ME
          </motion.span>

          <motion.h2 variants={itemVariants}>
            Technology meets
            <span className="gradient-text">
              {" "}thoughtful execution.
            </span>
          </motion.h2>

          <motion.p variants={itemVariants}>
            {profile?.description || "Professional information will appear here when the profile is available."}
          </motion.p>

          <motion.div
            className="about-highlights"
            variants={itemVariants}
          >
            <span>
              <Code2 size={16} />
              Clean, maintainable code
            </span>
            <span>
              <Sparkles size={16} />
              User-focused solutions
            </span>
          </motion.div>

          <motion.a
            href="/contact"
            className="text-link about-cta"
            variants={itemVariants}
            whileHover={shouldReduceMotion ? undefined : { x: 5 }}
          >
            Let’s work together
            <ArrowUpRight size={18} />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
