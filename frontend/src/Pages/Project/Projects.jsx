
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Layers3,
  Sparkles,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import ProjectCard from "../../components/projects/ProjectCard";
import { projectCardData, usePublicProjects } from "../../services/publicPortfolio";
import "./Projects.css";

const filters = [
  { label: "All Projects", value: "All" },
  { label: "Web Apps", value: "Web" },
  { label: "Mobile Apps", value: "Mobile" },
  { label: "Desktop Apps", value: "Desktop" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState("All");
  const query = usePublicProjects();
  const projects = (query.data || []).map(projectCardData);

  const filteredProjects =
    activeFilter === "All"
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <div className="projects-page">
      <Navbar />

      <main className="projects-main">
        <section className="projects-hero">
          <motion.div
            className="projects-hero-content"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="projects-eyebrow">
              <span className="eyebrow-dot" />
              MY WORK & SELECTED PROJECTS
            </span>

            <h1>
              Ideas into products.
              <br />
              <span>Code into impact.</span>
            </h1>

            <p className="projects-hero-description">
              A collection of web, mobile, and desktop applications built
              to solve practical problems through thoughtful design and
              reliable engineering.
            </p>

            <div className="projects-hero-stats">
              <div>
                <strong>{String(projects.length).padStart(2, "0")}+</strong>
                <span>Featured builds</span>
              </div>
              <span className="stats-divider" />
              <div>
                <strong>{String(new Set(projects.map((project) => project.category)).size).padStart(2, "0")}</strong>
                <span>Development platforms</span>
              </div>
              <span className="stats-divider" />
              <div>
                <strong>01</strong>
                <span>Goal: real-world impact</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="projects-hero-visual"
            initial={{ opacity: 0, scale: 0.92, rotate: 3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <div className="hero-visual-glow" />
            <div className="hero-code-card glass-panel">
              <div className="hero-code-top">
                <div className="preview-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span>developer.ts</span>
                <Code2 size={16} />
              </div>
              <div className="hero-code-lines">
                <p><span className="code-purple">const</span> developer = {"{"}</p>
                <p className="code-indent">mindset: <span className="code-green">"build"</span>,</p>
                <p className="code-indent">focus: <span className="code-green">"solutions"</span>,</p>
                <p className="code-indent">quality: <span className="code-blue">true</span>,</p>
                <p>{"}"}</p>
                <p className="code-last-line">
                  <span className="code-purple">export default</span> developer;
                </p>
              </div>
              <div className="hero-code-bottom">
                <span><span className="status-dot" /> Building something meaningful</span>
                <Layers3 size={15} />
              </div>
            </div>

            <div className="floating-tech floating-tech-one">
              <Code2 size={17} /> React
            </div>
            <div className="floating-tech floating-tech-two">
              <Layers3 size={17} /> Full Stack
            </div>
          </motion.div>
        </section>

        <section className="projects-work-section" id="project-grid">
          <motion.div
            className="projects-section-heading"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <span className="section-eyebrow">PORTFOLIO / 2026</span>
              <h2>Selected <span>work.</span></h2>
              <p>Explore the products, tools, and experiences I've worked on.</p>
            </div>

            <span className="projects-count">
              {String(filteredProjects.length).padStart(2, "0")} PROJECTS
            </span>
          </motion.div>

          <div className="project-filters" aria-label="Filter projects">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={activeFilter === filter.value ? "active" : ""}
                onClick={() => setActiveFilter(filter.value)}
                aria-pressed={activeFilter === filter.value}
              >
                {filter.label}
                {activeFilter === filter.value && (
                  <motion.span
                    className="filter-active-indicator"
                    layoutId="project-filter-indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {!filteredProjects.length && <p className="public-empty">{query.isPending ? "Loading projects…" : query.isError ? "Projects are currently unavailable." : "No projects to display."}</p>}
          <motion.div
            className="projects-grid"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          <motion.div
            className="projects-bottom-note glass-panel"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="bottom-note-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h3>Have a project in mind?</h3>
              <p>Let's turn your idea into a useful digital product.</p>
            </div>
            <a href="/#contact" className="projects-contact-link">
              Let's talk <ArrowUpRight size={17} />
            </a>
          </motion.div>
        </section>
      </main>
    </div>
  );
}

