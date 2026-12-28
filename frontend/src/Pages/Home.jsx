
import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  Smartphone,
  Monitor,
  Database,
  Layers3,
  PanelsTopLeft,
  Workflow,
  Github,
  Linkedin,
  Mail,
  GraduationCap,
  BookOpen,
  Clock3,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Hero from "../features/Home/Hero";
import AboutHero from "../components/About_us/AboutHero";
import ProjectCard from "../components/projects/ProjectCard";
import BlogCardActions, { useBlogCardInteractions } from "../components/blogs/BlogCardActions";
import { formatPeriod, mediaUrl, projectCardData, usePublicBlogs, usePublicCertificates, usePublicProfile, usePublicProjects } from "../services/publicPortfolio";
import CertificatesShowcase from "../components/certificates/CertificatesShowcase";
import "./Home.css";
import "./HomeEditorial.css";

const currentYear = new Date().getFullYear();
const strengths = [
  {
    number: "01",
    icon: PanelsTopLeft,
    kicker: "PRODUCT EXPERIENCE",
    title: "Interfaces people enjoy using",
    description:
      "I turn product requirements into clear, responsive experiences that feel considered on every screen.",
    tags: ["UI systems", "Accessibility", "Responsive UX"],
  },
  {
    number: "02",
    icon: Workflow,
    kicker: "FULL-STACK DELIVERY",
    title: "Ideas developed into products",
    description:
      "I connect the interface, application logic, and data into a complete solution built around real needs.",
    tags: ["Frontend", "API integration", "Data flows"],
  },
  {
    number: "03",
    icon: Layers3,
    kicker: "CROSS-PLATFORM BUILDING",
    title: "Solutions across platforms",
    description:
      "I build for web, mobile, and desktop, choosing practical tools for the people and workflow involved.",
    tags: ["Web", "Mobile", "Desktop"],
  },
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <motion.div
      className="section-heading"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      <span className="section-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );
}

function WritingCard({ blog, interactions }) {
  const [failed, setFailed] = useState(false);
  const image = mediaUrl(blog.coverImage);
  return <article className="home-writing-card"><Link className="home-writing-link" to={`/blogs/${encodeURIComponent(blog.slug || blog._id)}`}>
    <div className="home-writing-cover">
      {image && !failed ? <img src={image} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
        : <div className="home-writing-art" aria-hidden="true"><BookOpen size={36} strokeWidth={1.4} /></div>}
      <span className="home-writing-category">{blog.category?.name || "Article"}</span>
    </div>
    <div className="home-writing-content">
      <span className="home-writing-time"><Clock3 size={14} /> {blog.readingTime || 1} min read</span>
      <h3>{blog.title}</h3><p>{blog.excerpt}</p>
      <strong>Read article <ArrowUpRight size={16} /></strong>
    </div>
  </Link><BlogCardActions post={blog} interactions={interactions} /></article>;
}

function JourneyTimeline({ items }) {
  return <div className="home-journey-timeline">
    {items.map((item, index) => {
      const Icon = item.kind === "Education" ? GraduationCap : BriefcaseBusiness;
      return <motion.article className="home-journey-entry" key={item._id || index}
        initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.4 }}>
        <div className="home-journey-rail" aria-hidden="true"><span><Icon size={19} /></span></div>
        <div className="home-journey-card">
          <div className="home-journey-meta"><span className="home-journey-kind">{item.kind}</span>
            {item.period && <span>{item.period}</span>}</div>
          <h3>{item.title}</h3><h4>{item.organization}</h4>
          {item.description && <p>{item.description}</p>}
          {!!item.technologies?.length && <div className="home-journey-tags">
            {item.technologies.map((tech) => <span key={tech}>{tech}</span>)}
          </div>}
        </div>
      </motion.article>;
    })}
  </div>;
}

export default function Home() {
  const { profile } = usePublicProfile();
  const projectQuery = usePublicProjects();
  const blogQuery = usePublicBlogs();
  const certificateQuery = usePublicCertificates();
  const blogInteractions = useBlogCardInteractions(blogQuery.data || []);
  const projects = (projectQuery.data || []).slice(0, 3).map(projectCardData);
  const areaIcons = [Code2, Database, Smartphone, Monitor];
  const areas = (profile?.developmentAreasSection || []).map((area, i) => ({
    ...area, title: area.name, icon: areaIcons[i % areaIcons.length],
  }));
  const technologies = (profile?.skillsSection || []).map((skill) => skill.name).filter(Boolean);
  const technologyBlocks = Object.entries((profile?.skillsSection || []).reduce((groups, skill) => {
    const category = skill.category || "Technical skills";
    (groups[category] ||= []).push(skill.name);
    return groups;
  }, {})).map(([label, tools]) => ({ label: label.toUpperCase(), tools }));
  const journey = [
    ...(profile?.experienceSection || []).map((item) => ({ ...item, title: item.position, organization: item.company,
      period: formatPeriod(item.startDate, item.endDate, item.currentlyWorking), kind: "Experience" })),
    ...(profile?.educationSection || []).map((item) => ({ ...item, title: item.degree, organization: item.institution,
      period: formatPeriod(item.startDate, item.endDate, item.currentlyStudying), kind: "Education" })),
  ].sort((a, b) => (Date.parse(b.startDate) || 0) - (Date.parse(a.startDate) || 0));
  return (
    <main className="home-page">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <Navbar />

      <Hero />

      <AboutHero />

      <section className="portfolio-section projects-section" id="projects">
        <SectionHeading
          eyebrow="SELECTED WORK"
          title="Projects built with purpose."
          description="A selection of web, mobile, and desktop solutions focused on usability and real-world functionality."
        />

        <motion.div
          className="featured-projects-grid"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
        >
          {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
              />
            ))}
        </motion.div>
        {!projects.length && <p className="public-empty">{projectQuery.isPending ? "Loading projects…" : projectQuery.isError ? "Projects are currently unavailable." : "Projects will appear here when added."}</p>}
        <div className="projects-section-action">
          <Link to="/projects" className="projects-view-all">
            Explore all projects <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="portfolio-section strengths-section" id="strengths">
        <SectionHeading
          eyebrow="HOW I ADD VALUE"
          title="What I do best."
          description="I bring design, engineering, and practical problem-solving together to move digital products from idea to dependable experience."
        />

        <div className="strengths-grid">
          {strengths.map((strength, index) => {
            const StrengthIcon = strength.icon;

            return (
              <motion.article
                className={`strength-card strength-card-${index + 1}`}
                key={strength.number}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="strength-card-top">
                  <span className="strength-icon"><StrengthIcon size={21} /></span>
                  <span className="strength-number">{strength.number} <i /> 03</span>
                </div>
                <span className="strength-card-kicker">{strength.kicker}</span>
                <h3>{strength.title}</h3>
                <p>{strength.description}</p>
                <ul className="strength-tech-list" aria-label="Core capabilities">
                  {strength.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="portfolio-section skills-section" id="skills">
        <SectionHeading
          eyebrow="TECHNICAL EXPERTISE"
          title="Strong foundations. Modern tools."
          description="A broad skill set for building cohesive digital products, from polished interfaces to the systems behind them."
        />

        <div className="expertise-panels">
          <motion.article
            className="expertise-panel expertise-areas-panel"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div className="expertise-panel-heading">
              <div>
                <span>01 / CAPABILITIES</span>
                <h3>Development areas</h3>
              </div>
              <Code2 size={20} aria-hidden="true" />
            </div>

            <div className="expertise-skill-grid">
              {areas.map((skill, index) => {
                const SkillIcon = skill.icon;

                return (
                  <article className="expertise-skill" key={skill.title}>
                    <div className="expertise-skill-top">
                      <span className="expertise-skill-icon"><SkillIcon size={19} /></span>
                      <span className="expertise-skill-number">0{index + 1}</span>
                    </div>
                    <h4>{skill.title}</h4>
                    <p>{skill.description}</p>
                  </article>
                );
              })}
            </div>
          </motion.article>

          <article className="expertise-panel expertise-blocks-panel">
            <div className="expertise-panel-heading">
              <div>
                <span>02 / TECHNOLOGY STACK</span>
                <h3>Building blocks</h3>
              </div>
                  <span className="technology-count">{technologies.length} SKILLS</span>
            </div>

            <div
              className="technology-block-scene"
              role="img"
              aria-label={`Layered technology blocks featuring ${technologies.join(", ")}`}
            >
              <div className="technology-block-stack">
                {technologyBlocks.map((layer, layerIndex) => (
                  <div className={`technology-block-layer technology-block-layer-${layerIndex + 1}`} key={layer.label}>
                    <span className="technology-block-layer-label">{layer.label}</span>
                    <div className="technology-block-row">
                      {layer.tools.map((tool) => (
                        <span
                          className="technology-building-block"
                          key={tool}
                        >
                          <span>{tool}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="expertise-block-caption">
              Core tools supporting each layer of development.
            </p>
          </article>
        </div>
      </section>

      <section className="portfolio-section experience-section" id="experience">
        <SectionHeading
          eyebrow="MY JOURNEY"
          title="Growing through practice."
          description="Building experience through hands-on product work, collaboration, and continued study."
        />

        {!!journey.length && <JourneyTimeline items={journey} />}
        {!journey.length && <p className="public-empty">Experience and education details will appear here.</p>}
      </section>

      {!!certificateQuery.data?.length && <section className="portfolio-section public-writing-section" id="certificates">
        <SectionHeading eyebrow="CREDENTIALS & RECOGNITION" title="Certificates & achievements." description="Verified certifications, technical milestones, and notable accomplishments." />
        <CertificatesShowcase items={certificateQuery.data} compact />
      </section>}

      {!!blogQuery.data?.length && <section className="portfolio-section public-writing-section">
        <SectionHeading eyebrow="FROM THE BLOG" title="Ideas and insights." description="Recent articles on development and software engineering." />
          <div className="public-writing-grid">{blogQuery.data.slice(0, 3).map((blog) => <WritingCard key={blog._id} blog={blog} interactions={blogInteractions} />)}</div>
      </section>}

      <section className="portfolio-section contact-section" id="contact">
        <motion.div
          className="contact-panel glass-panel"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">HAVE A PROJECT IN MIND?</span>
          <h2>
            Let’s build something
            <span className="gradient-text"> meaningful.</span>
          </h2>
          <p>
            Have an idea, a business challenge, or an opportunity to
            collaborate? I’d love to hear about it.
          </p>

          <Link
            className="primary-button"
            to="/contact"
          >
            <Mail size={18} />
            Get in touch
            <ArrowUpRight size={18} />
          </Link>
        </motion.div>
      </section>
    </main>
  );
}

