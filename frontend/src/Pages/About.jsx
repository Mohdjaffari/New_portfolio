
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  GraduationCap,
  Lightbulb,
  Mail,
  Rocket,
  Target,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import AboutHero from "../components/About_us/AboutHero";
import "./About.css";
import { formatPeriod, usePublicCertificates, usePublicProfile } from "../services/publicPortfolio";
import CertificatesShowcase from "../components/certificates/CertificatesShowcase";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const principles = [
  {
    icon: Target,
    title: "Purpose before complexity",
    description:
      "Choose practical solutions that solve the actual problem instead of adding unnecessary complexity.",
  },
  {
    icon: Lightbulb,
    title: "Thoughtful user experience",
    description:
      "Make applications clear, consistent, accessible, and comfortable to use.",
  },
  {
    icon: CheckCircle2,
    title: "Quality and maintainability",
    description:
      "Prioritize readable code, reusable components, and dependable application behavior.",
  },
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <motion.div
      className="about-section-heading"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
    >
      <span className="about-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );
}



function HighlightCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.article
      className="about-highlight-card about-glass"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6 }}
    >
      <div className="about-card-icon">
        <Icon size={24} />
      </div>

      <h3>{item.title}</h3>
      <p>{item.description}</p>

      <div className="about-tags">
        {item.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </motion.article>
  );
}

function ExpertiseCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.article
      className="about-expertise-card about-glass"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <div className="about-expertise-top">
        <div className="about-card-icon">
          <Icon size={23} />
        </div>
        <span className="about-expertise-number">
          0{index + 1}
        </span>
      </div>

      <h3>{item.title}</h3>
      <p>{item.description}</p>

      <div className="about-expertise-tags">
        {item.technologies.map((technology) => (
          <span key={technology}>{technology}</span>
        ))}
      </div>
    </motion.article>
  );
}

function PrincipleCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.article
      className="about-principle"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.1 }}
    >
      <div className="about-principle-icon">
        <Icon size={22} />
      </div>
      <div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </motion.article>
  );
}

function TimelineItem({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.article
      className="about-timeline-item"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="about-timeline-marker">
        <Icon size={19} />
      </div>

      <div className="about-timeline-card about-glass">
        <span className="about-timeline-period">{item.period}</span>
        <span className="about-timeline-type">{item.type}</span>
        <h3>{item.title}</h3>
        <h4>{item.organization}</h4>
        <p>{item.description}</p>
      </div>
    </motion.article>
  );
}

function ContactCTA({ email }) {
  return (
    <motion.section
      className="about-contact about-glass"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
    >
      <div className="about-contact-orb" aria-hidden="true" />

      <div className="about-contact-copy">
        <span className="about-eyebrow">LET’S CONNECT</span>
        <h2>
          Good ideas deserve
          <span className="about-gradient"> great execution.</span>
        </h2>
        <p>
          Whether you have a product idea, a development challenge, or an
          opportunity to collaborate, let’s talk about what we can build.
        </p>
      </div>

      <a
        href="/contact"
        className="about-primary-button"
      >
        <Mail size={18} />
        Start a conversation
        <ArrowRight size={18} />
      </a>
    </motion.section>
  );
}

export default function About() {
  const { profile } = usePublicProfile();
  const certificateQuery = usePublicCertificates();
  const highlights = (profile?.developmentAreasSection || []).map((area) => ({
    ...area, title: area.name, icon: Code2, tags: area.technologies || [],
  }));
  const expertise = Object.entries((profile?.skillsSection || []).reduce((groups, skill) => {
    const category = skill.category || "Technical skills";
    (groups[category] ||= []).push(skill.name);
    return groups;
  }, {})).map(([title, technologies]) => ({ title, technologies, icon: Braces }));
  const journey = [
    ...(profile?.experienceSection || []).map((item) => ({
      title: item.position, organization: item.company, description: item.description, icon: BriefcaseBusiness,
      period: formatPeriod(item.startDate, item.endDate, item.currentlyWorking), type: "Professional experience",
    })),
    ...(profile?.educationSection || []).map((item) => ({
      title: item.degree, organization: item.institution, description: item.description, icon: GraduationCap,
      period: formatPeriod(item.startDate, item.endDate, item.currentlyStudying), type: "Education",
    })),
  ];
  return (
    <main className="about-page">
      <div className="about-background about-background-one" />
      <div className="about-background about-background-two" />

      <Navbar />

      <div className="about-container">
        <AboutHero/>

        <section className="about-content-section" id="about-overview">
          <SectionHeading
            eyebrow="WHO I AM"
            title="Thoughtful software, built for real work."
            description="I bring product needs and engineering decisions together, with a focus on making useful software clear, dependable, and straightforward to evolve."
          />

          <motion.div
            className="about-story about-glass"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
          >
            <div className="about-story-symbol">
              <Rocket size={28} />
            </div>

            <div>
              <h3>{profile?.title || "Professional overview"}</h3>
              <p>{profile?.description || "Profile details will appear here when available."}</p>
              {profile?.location && <p>{profile.location}</p>}
            </div>
          </motion.div>
        </section>

        <section className="about-content-section" id="what-i-do">
          <SectionHeading
            eyebrow="WHAT I DO"
            title="Development across platforms."
            description="Different platforms, one consistent goal: create useful, well-structured, and dependable software."
          />

          <div className="about-highlights-grid">
            {highlights.map((item, index) => (
              <HighlightCard key={item.title} item={item} index={index} />
            ))}
          </div>
        </section>

        <section className="about-content-section" id="expertise">
          <SectionHeading
            eyebrow="TECHNICAL EXPERTISE"
            title="The skills behind my work."
            description="A practical toolkit covering interface development, backend systems, databases, and application integration."
          />

          <div className="about-expertise-grid">
            {expertise.map((item, index) => (
              <ExpertiseCard key={item.title} item={item} index={index} />
            ))}
          </div>
        </section>

        <section className="about-content-section" id="approach">
          <SectionHeading
            eyebrow="MY APPROACH"
            title="How I approach development."
            description="Good software is not only about what it can do. It is also about how clearly it works and how easily it can evolve."
          />

          <div className="about-principles-list">
            {principles.map((item, index) => (
              <PrincipleCard key={item.title} item={item} index={index} />
            ))}
          </div>
        </section>

        <section className="about-content-section" id="journey">
          <SectionHeading
            eyebrow="MY JOURNEY"
            title="Experience and education."
            description="My professional and academic journey continues to shape the way I learn, collaborate, and build software."
          />

          <div className="about-timeline">
            {journey.map((item, index) => (
              <TimelineItem key={item.title} item={item} index={index} />
            ))}
          </div>
        </section>

        {!!certificateQuery.data?.length && (
          <section className="about-content-section" id="certificates">
            <SectionHeading
              eyebrow="CREDENTIALS & RECOGNITION"
              title="Certificates & achievements."
              description="Verified certifications, specialized coursework, and standout milestones."
            />
            <CertificatesShowcase items={certificateQuery.data} />
          </section>
        )}

        <ContactCTA email={profile?.email} />
      </div>
    </main>
  );
}

