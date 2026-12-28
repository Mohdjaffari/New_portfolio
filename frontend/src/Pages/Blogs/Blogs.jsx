import { mediaUrl, usePublicBlogs } from "../../services/publicPortfolio";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Code2, FileText,
  Search,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import BlogCardActions, { useBlogCardInteractions } from "../../components/blogs/BlogCardActions";
import "./Blogs.css";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

function ArticleVisual({ post, featured = false }) {
  const Icon = post.icon;
  if (post.coverImage) return <div className={`blog-visual blog-photo${featured ? " blog-visual-featured" : ""}`}>
    <img src={mediaUrl(post.coverImage)} alt="" loading="lazy" />
  </div>;

  return (
    <div
      className={`blog-visual blog-visual-${post.theme} ${
        featured ? "blog-visual-featured" : ""
      }`}
      aria-hidden="true"
    >
      <div className="blog-visual-orb blog-visual-orb-one" />
      <div className="blog-visual-orb blog-visual-orb-two" />

      <div className="blog-visual-code">
        <div className="blog-visual-code-header">
          <div className="blog-window-dots">
            <span />
            <span />
            <span />
          </div>
          <span>{post.category}</span>
          <Icon size={16} />
        </div>

        <div className="blog-visual-code-body">
          <span className="blog-code-line short" />
          <span className="blog-code-line medium" />
          <span className="blog-code-line long" />
          <span className="blog-code-line indent medium" />
          <span className="blog-code-line indent short" />
          <span className="blog-code-line long" />
          <span className="blog-code-line medium" />
        </div>

        <div className="blog-visual-code-footer">
          <span className="blog-visual-status" />
          Practical ideas. Thoughtful engineering.
        </div>
      </div>

      <div className="blog-visual-floating-icon">
        <Icon size={23} />
      </div>
    </div>
  );
}

function BlogCard({ post, index, interactions }) {
  return (
    <motion.article
      className="blog-card"
      variants={cardVariants}
      layout
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
    >
      <Link
        to={`/blogs/${encodeURIComponent(post.id)}`}
        className="blog-card-link"
        aria-label={`Read ${post.title}`}
      >
        <ArticleVisual post={post} />

        <div className="blog-card-content">
          <div className="blog-card-meta">
            <span className="blog-category-pill">{post.category}</span>
            <span className="blog-card-number">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <h2>{post.title}</h2>
          <p className="blog-card-excerpt">{post.excerpt}</p>

          <div className="blog-card-tags">
            {post.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="blog-card-footer">
            <span>
              <CalendarDays size={13} />
              {post.date}
            </span>
            <span>
              <Clock3 size={13} />
              {post.readingTime}
            </span>
            <span className="blog-card-read">
              Read <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </Link>
      <BlogCardActions post={post} interactions={interactions} />
    </motion.article>
  );
}

export default function Blogs() {
  const query = usePublicBlogs();
  const posts = useMemo(() => (query.data || []).map((post) => ({
    ...post, id: post.slug || post._id, category: post.category?.name || "General", icon: FileText,
    date: post.publishedAt ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(post.publishedAt)) : "Published",
    readingTime: `${post.readingTime || 1} min read`, tags: post.tags || [],
  })), [query.data]);
  const categories = ["All Posts", ...new Set(posts.map((post) => post.category))];
  const interactions = useBlogCardInteractions(posts);
  const [activeCategory, setActiveCategory] = useState("All Posts");
  const [searchTerm, setSearchTerm] = useState("");

  const featuredPost = posts.find((post) => post.featured);

  const filteredPosts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesCategory =
        activeCategory === "All Posts" ||
        post.category === activeCategory;

      const searchableText = [
        post.title,
        post.excerpt,
        post.category,
        ...post.tags,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        (!normalizedSearch || searchableText.includes(normalizedSearch))
      );
    });
  }, [activeCategory, searchTerm, posts]);

  const visiblePosts = filteredPosts;

  return (
    <div className="blogs-page">
      <Navbar />

      <main className="blogs-main">
        <section className="blogs-hero">
          <motion.div
            className="blogs-hero-copy"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <span className="blogs-eyebrow">
              <span className="blogs-eyebrow-dot" />
              THE DEVELOPER JOURNAL
            </span>

            <h1>
              Ideas worth
              <br />
              <span>building on.</span>
            </h1>

            <p>
              Practical development insights, lessons from real projects,
              and ideas for building better web, mobile, and desktop
              applications.
            </p>

            <a href="#blog-library" className="blogs-explore-link">
              Explore articles <ArrowRight size={16} />
            </a>

            <div className="blogs-hero-stats">
              <div>
                <strong>{String(posts.length).padStart(2, "0")}</strong>
                <span>Articles to explore</span>
              </div>
              <span className="blogs-stats-divider" />
              <div>
                  <strong>{String(Math.max(0, categories.length - 1)).padStart(2, "0")}</strong>
                <span>Technical categories</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="blogs-hero-visual"
            initial={{ opacity: 0, scale: 0.94, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
          >
            <div className="blogs-hero-glow" />

            <div className="blogs-journal-card">
              <div className="blogs-journal-top">
                <span className="blogs-journal-icon">
                  <BookOpen size={18} />
                </span>
                <span>DEVELOPER NOTES / 2026</span>
                <Sparkles size={16} />
              </div>

              <div className="blogs-journal-body">
                <span className="blogs-journal-label">THINK. BUILD. IMPROVE.</span>
                <h2>Better software starts with better thinking.</h2>
                <p>
                  Notes on engineering, product decisions, and the
                  process behind building useful digital experiences.
                </p>

                <div className="blogs-journal-tags">
                  <span>Frontend</span>
                  <span>Backend</span>
                  <span>Mobile</span>
                </div>
              </div>

              <div className="blogs-journal-footer">
                <span><Terminal size={14} /> Muhammad Jaffari</span>
                <span>Knowledge in progress</span>
              </div>
            </div>

            <div className="blogs-floating-chip blogs-floating-chip-one">
              <Code2 size={16} /> Learn by building
            </div>
            <div className="blogs-floating-chip blogs-floating-chip-two">
              <Sparkles size={16} /> Share what works
            </div>
          </motion.div>
        </section>

        {featuredPost && (
          <section className="blogs-featured-section">
            <div className="blogs-section-heading">
              <div>
                <span className="blogs-section-eyebrow">EDITOR'S PICK</span>
                <h2>Featured <span>article.</span></h2>
              </div>
              <span className="blogs-featured-label">
                <Sparkles size={13} /> START HERE
              </span>
            </div>

            <motion.article
              className="blogs-featured-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
            >
              <ArticleVisual post={featuredPost} featured />

              <div className="blogs-featured-content">
                <span className="blog-category-pill">
                  {featuredPost.category}
                </span>
                <h3>{featuredPost.title}</h3>
                <p>{featuredPost.excerpt}</p>

                <div className="blogs-featured-meta">
                  <span><CalendarDays size={14} /> {featuredPost.date}</span>
                  <span><Clock3 size={14} /> {featuredPost.readingTime}</span>
                </div>

                <Link
                  to={`/blogs/${encodeURIComponent(featuredPost.id)}`}
                  className="blogs-read-featured"
                >
                  Read featured article <ArrowRight size={16} />
                </Link>
                <BlogCardActions post={featuredPost} interactions={interactions} />
              </div>
            </motion.article>
          </section>
        )}

        <section className="blogs-library" id="blog-library">
          <div className="blogs-section-heading blogs-library-heading">
            <div>
              <span className="blogs-section-eyebrow">THE KNOWLEDGE BASE</span>
              <h2>Explore the <span>journal.</span></h2>
              <p>
                Tutorials, practical guides, and lessons from software projects.
              </p>
            </div>
            <span className="blogs-total-count">
              {String(visiblePosts.length).padStart(2, "0")} ARTICLES
            </span>
          </div>

          <div className="blogs-toolbar">
            <div className="blogs-categories" aria-label="Filter blog posts">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    activeCategory === category ? "active" : ""
                  }
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                  {activeCategory === category && (
                    <motion.span
                      layoutId="blogs-active-filter"
                      className="blogs-filter-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 28,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>

            <label className="blogs-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search blog articles"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          <motion.div
            className="blogs-grid"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
          >
            <AnimatePresence mode="popLayout">
              {visiblePosts.map((post, index) => (
                <BlogCard key={post.id} post={post} index={index} interactions={interactions} />
              ))}
            </AnimatePresence>
          </motion.div>

          {visiblePosts.length === 0 && (
            <motion.div
              className="blogs-empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Search size={24} />
              <h3>No articles found</h3>
              <p>Try another search term or choose a different category.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All Posts");
                }}
              >
                Clear filters
              </button>
            </motion.div>
          )}
        </section>

        <motion.section
          className="blogs-cta"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="blogs-cta-icon">
            <Sparkles size={21} />
          </div>
          <div className="blogs-cta-copy">
            <span className="blogs-section-eyebrow">LET'S COLLABORATE</span>
            <h2>Building something interesting?</h2>
            <p>
              Let's exchange ideas, discuss a challenge, or work on a
              meaningful digital product.
            </p>
          </div>
          <Link to="/contact" className="blogs-cta-link">
            Get in touch <ArrowUpRight size={16} />
          </Link>
        </motion.section>
      </main>
    </div>
  );
}

