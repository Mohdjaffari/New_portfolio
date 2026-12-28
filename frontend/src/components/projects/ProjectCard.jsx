import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Code2,
  ExternalLink,
  Github,
  Sparkles,
  Eye, Heart, MessageCircle, ArrowRight,
} from "lucide-react";
import "./ProjectCard.css";

const cardVariants = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

function ProjectPreview({ project }) {
  if (project.image) return <div className="project-preview project-photo"><img src={project.image} alt={`${project.title} preview`} loading="lazy" /></div>;
  const Icon = project.icon;
  const isMobile = project.category === "Mobile";

  return (
    <div className={`project-preview preview-${project.visual}`} aria-hidden="true">
      <div className="preview-orb preview-orb-one" />
      <div className="preview-orb preview-orb-two" />

      {isMobile ? (
        <div className="preview-phone">
          <div className="preview-phone-screen">
            <div className="preview-phone-status"><span>9:41</span><span>•••</span></div>
            <div className="preview-phone-heading">
              <span>{project.visual === "penny" ? "Good afternoon" : "Exchange"}</span>
              <strong>{project.visual === "penny" ? "Your money, in view." : "Rates at a glance."}</strong>
            </div>
            <div className="preview-phone-balance">
              <span>{project.visual === "penny" ? "AVAILABLE BALANCE" : "USD  /  PKR"}</span>
              <strong>{project.visual === "penny" ? "Rs 8,240" : "278.45"}</strong>
              <small>{project.visual === "penny" ? "Your weekly summary is ready" : "Updated just now"}</small>
            </div>
            <div className="preview-phone-activity">
              <span /><span /><span />
            </div>
            <div className="preview-phone-tabbar"><i /><i /><i /><i /></div>
          </div>
        </div>
      ) : (
        <div className="preview-window">
          <div className="preview-window-bar">
            <div className="preview-dots"><span /><span /><span /></div>
            <span className="preview-window-label">
              {project.category === "Desktop" ? "Workspace" : "Overview"}
            </span>
            <Icon size={15} />
          </div>
          <div className="preview-content">
            <div className="preview-sidebar">
              <span className="preview-sidebar-logo"><Icon size={16} /></span>
              <span className="preview-sidebar-line active" />
              <span className="preview-sidebar-line" />
              <span className="preview-sidebar-line" />
              <span className="preview-sidebar-line short" />
            </div>
            <div className="preview-main">
              <div className="preview-greeting">
                <span className="preview-app-title">{project.title}</span>
                <span className="preview-app-filter">Overview</span>
              </div>
              <div className="preview-stat-row">
                <div className="preview-stat">
                  <span>Product</span><strong>{project.type}</strong><small />
                </div>
                <div className="preview-stat">
                  <span>Platform</span><strong>{project.category}</strong><small />
                </div>
              </div>
              <div className="preview-chart">
                <div className="preview-chart-heading"><span>Activity</span><span>Recent</span></div>
                <div className="preview-chart-bars">
                  {[36, 56, 43, 75, 52, 88, 66, 96, 62, 78].map((height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="preview-floating-icon"><Icon size={21} /></div>
      {project.featured && (
        <span className="preview-featured"><Sparkles size={12} />Featured project</span>
      )}
    </div>
  );
}

export default function ProjectCard({ project, index = 0 }) {
  const url = `/projects/${project.id}`;
  return (
    <motion.article
      className={`public-project-card${project.featured ? " public-project-card-featured" : ""}`}
      variants={cardVariants}
      layout
      whileHover={{ y: -5 }}
      transition={{ duration: 0.24 }}
    >
      <Link className="public-project-preview-link" to={url} aria-label={`View ${project.title}`}><ProjectPreview project={project} /></Link>
      <div className="public-project-card-content">
        <div className="public-project-card-meta">
          <span className="project-type">{project.type}</span>
          <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="project-title-row">
          <h2><Link to={url}>{project.title}</Link></h2>
        </div>
        <p className="project-description">{project.description}</p>
        <div className="project-tech-list">
          {project.technologies.map((tech) => <span key={tech}>{tech}</span>)}
        </div>
        <div className="public-project-metrics"><span><Eye size={14} /> {project.views || 0}</span>
          <span><Heart size={14} /> {project.likes || 0}</span><span><MessageCircle size={14} /> {project.comments || 0}</span></div>
        <div className="public-project-card-footer">
          <span className="project-category"><Code2 size={14} />{project.categoryName || `${project.category} Development`}</span>
          <div className="project-actions">
            <Link className="public-project-open" to={url}>Details <ArrowRight size={15} /></Link>
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} source code`} className="project-icon-link">
                <Github size={17} />
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live demo`} className="project-icon-link project-live-link">
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

