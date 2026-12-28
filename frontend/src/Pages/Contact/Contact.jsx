
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  Send,
  Sparkles,
  Globe,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import EmailAction from "../../components/contact/EmailAction";
import "./Contact.css";
import { usePublicProfile } from "../../services/publicPortfolio";
import { contactRequest } from "../../services/contactApi";

const initialForm = {
  name: "",
  email: "",
  subject: "Web Development",
  budget: "",
  message: "",
};

const formFields = [
  { value: "Web Development", label: "Web Development" },
  { value: "Mobile App Development", label: "Mobile App Development" },
  { value: "Desktop Application", label: "Desktop Application" },
  { value: "Full-Stack Development", label: "Full-Stack Development" },
  { value: "Portfolio / Other", label: "Other / Let's Discuss" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

function ContactDetailCard({ item }) {
  const Icon = item.icon;

  const content = (
    <>
      <span className="contact-detail-icon">
        <Icon size={19} />
      </span>

      <span className="contact-detail-copy">
        <span className="contact-detail-label">{item.label}</span>
        <strong>{item.value}</strong>
        <span className="contact-detail-description">
          {item.description}
        </span>
      </span>

      {(item.href || item.email) && (
        <ArrowUpRight className="contact-detail-arrow" size={17} />
      )}
    </>
  );

  return (
    <motion.div
      className="contact-detail-card glass-contact-card"
      variants={itemVariants}
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2 }}
    >
      {item.email ? <EmailAction email={item.email} className="contact-detail-link" aria-label={`Email ${item.value}`}>{content}</EmailAction> : item.href ? (
        <a
          href={item.href}
          className="contact-detail-link"
          aria-label={`${item.label}: ${item.value}`}
        >
          {content}
        </a>
      ) : (
        <div className="contact-detail-link">{content}</div>
      )}
    </motion.div>
  );
}

function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSent(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true); setError(""); setSent(false);
    try { await contactRequest("", { method: "POST", body: form }); setForm(initialForm); setSent(true); }
    catch (err) { setError(err.message); }
    finally { setPending(false); }
  };

  return (
    <motion.div
      className="contact-form-panel glass-contact-card"
      variants={itemVariants}
    >
      <div className="contact-form-heading">
        <div>
          <span className="contact-form-eyebrow">
            <span className="contact-live-dot" />
            PROJECT INQUIRY
          </span>
          <h2>Tell me about your <span>idea.</span></h2>
          <p>
            Share a few details, and let's explore how we can bring
            your project to life.
          </p>
        </div>

        <span className="contact-form-icon">
          <MessageCircle size={22} />
        </span>
      </div>

      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="contact-form-row">
          <div className="contact-field">
            <label htmlFor="contact-name">Your name *</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
              maxLength={100}
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">Email address *</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="john@company.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              maxLength={150}
            />
          </div>
        </div>

        <div className="contact-form-row">
          <div className="contact-field">
            <label htmlFor="contact-subject">Project type *</label>
            <select
              id="contact-subject"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              required
            >
              {formFields.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </select>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-budget">Estimated budget</label>
            <select
              id="contact-budget"
              name="budget"
              value={form.budget}
              onChange={handleChange}
            >
              <option value="">Prefer to discuss</option>
              <option value="Under $250">Under $250</option>
              <option value="$250 - $500">$250 – $500</option>
              <option value="$500 - $1,000">$500 – $1,000</option>
              <option value="$1,000+">$1,000+</option>
            </select>
          </div>
        </div>

        <div className="contact-field">
          <label htmlFor="contact-message">Project details *</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="What are you looking to build? Tell me about your goals, features, and timeline..."
            value={form.message}
            onChange={handleChange}
            required
            minLength={10}
            maxLength={3000}
            rows={5}
          />
          <span className="contact-character-count">
            {form.message.length}/3000
          </span>
        </div>

        {error && (
          <p className="contact-form-error" role="alert">
            {error}
          </p>
        )}
        {sent && <p className="contact-form-success" role="status"><CheckCircle2 size={16} /> Your inquiry was sent successfully.</p>}

        <button className="contact-submit-button" type="submit" disabled={pending}>
          <span>{pending ? "Sending…" : "Send project inquiry"}</span>
          <span className="contact-submit-icon">
            <Send size={16} />
          </span>
        </button>

        <p className="contact-form-note">
          <CheckCircle2 size={14} />
          Your inquiry will be delivered to the portfolio inbox.
        </p>
      </form>
    </motion.div>
  );
}

export default function Contact() {
  const { profile, isPending, isError } = usePublicProfile();
  const contactInfo = [
    ...(profile?.email ? [{ icon: Mail, label: "Email me", value: profile.email, email: profile.email, description: "For project inquiries and collaborations" }] : []),
    ...(profile?.location ? [{ icon: MapPin, label: "Location", value: profile.location, description: "Portfolio location" }] : []),
    ...(profile?.mobileNo ? [{ icon: Phone, label: "Phone", value: profile.mobileNo, href: `tel:${profile.mobileNo}`, description: "Contact by phone" }] : []),
  ];
  const socialLinks = (profile?.socialMediaLinks || []).map((link) => ({
    label: link.platform, href: link.url, handle: link.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    icon: link.platform?.toLowerCase() === "github" ? Github : link.platform?.toLowerCase() === "linkedin" ? Linkedin : Globe,
  }));
  return (
    <div className="contact-page">
      <Navbar />

      <main className="contact-main">
        <section className="contact-hero">
          <motion.div
            className="contact-hero-copy"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <span className="contact-eyebrow">
              <span className="contact-live-dot" />
              LET'S BUILD SOMETHING
            </span>

            <h1>
              Have an idea?
              <br />
              <span>Let's make it real.</span>
            </h1>

            <p className="contact-hero-description">
              Whether you're planning a web application, mobile app,
              desktop solution, or a full-stack product, I'd love to hear
              what you're working on.
            </p>

            <div className="contact-availability">
              <span className="contact-availability-icon">
                <Sparkles size={17} />
              </span>
              <div>
                <strong>Let's start a conversation</strong>
                <span>
                  Tell me your goals. We'll work out the next steps together.
                </span>
              </div>
            </div>

            <div className="contact-socials">
              <span className="contact-socials-label">
                FIND ME ONLINE
              </span>

              <div className="contact-social-links">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="contact-social-link"
                      aria-label={social.label}
                    >
                      <span className="contact-social-icon">
                        <Icon size={18} />
                      </span>
                      <span className="contact-social-copy">
                        <strong>{social.label}</strong>
                        <small>{social.handle}</small>
                      </span>
                      <ArrowUpRight size={15} />
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>

          <motion.div className="contact-hero-visual contact-profile-card glass-contact-card"
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <span className="contact-form-eyebrow"><span className="contact-live-dot" /> PORTFOLIO CONTACT</span>
            <h2>{profile?.title || "Contact information"}</h2>
            <p>{profile?.description || (isPending ? "Loading profile details…" : "Get in touch using the inquiry form.")}</p>
            <div className="contact-profile-facts">
              {profile?.email && <EmailAction email={profile.email}><Mail size={17} /><span><small>Email</small><strong>{profile.email}</strong></span><ArrowUpRight size={15} /></EmailAction>}
              {profile?.mobileNo && <a href={`tel:${profile.mobileNo}`}><Phone size={17} /><span><small>Phone</small><strong>{profile.mobileNo}</strong></span><ArrowUpRight size={15} /></a>}
              {profile?.location && <div><MapPin size={17} /><span><small>Location</small><strong>{profile.location}</strong></span></div>}
            </div>
          </motion.div>
        </section>

        <section className="contact-workspace">
          <motion.div
            className="contact-details-column"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            <div className="contact-section-heading">
              <span className="contact-section-eyebrow">
                CONTACT INFORMATION
              </span>
              <h2>Let's connect <span>directly.</span></h2>
              <p>
                Choose the best way to reach me. For project inquiries,
                email is a great place to start.
              </p>
            </div>

            <div className="contact-details-list">
              {isPending && <p role="status">Loading contact details…</p>}
              {isError && <p role="alert">Contact details are currently unavailable.</p>}
              {contactInfo.map((item, index) => (
                <ContactDetailCard
                  key={item.label}
                  item={item}
                  index={index}
                />
              ))}
            </div>

            <motion.div
              className="contact-note glass-contact-card"
              variants={itemVariants}
            >
              <div className="contact-note-icon">
                <ArrowDownRight size={21} />
              </div>
              <div>
                <h3>Not sure where to start?</h3>
                <p>
                  Just explain the problem you're trying to solve.
                  We can discuss the right technology and approach together.
                </p>
              </div>
            </motion.div>
          </motion.div>

          <ContactForm />
        </section>

        <motion.section
          className="contact-bottom-cta"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
        >
          <div className="contact-cta-glow" />
          <span className="contact-cta-icon">
            <Sparkles size={20} />
          </span>
          <div>
            <span className="contact-section-eyebrow">
              THE NEXT STEP STARTS HERE
            </span>
            <h2>Good things start with a conversation.</h2>
            <p>
              Let's turn your next idea into something people can use.
            </p>
          </div>
          {profile?.email ? <EmailAction email={profile.email}>Email me <ArrowUpRight size={17} /></EmailAction>
            : <a href="#contact-name">Contact form <ArrowUpRight size={17} /></a>}
        </motion.section>
      </main>
    </div>
  );
}


