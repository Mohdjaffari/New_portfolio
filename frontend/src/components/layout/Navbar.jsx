import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Code2, Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";
import { usePublicProfile } from "../../services/publicPortfolio";

const navLinks = [
  { label: "Home", to: "/", end: true },
  { label: "Projects", to: "/projects" },
  { label: "Blogs", to: "/blogs" },
  { label: "About Us", to: "/about" },
  { label: "Contact Us", to: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { profile } = usePublicProfile();
  const closeMenu = () => setMenuOpen(false);

  return (
    <motion.header
      className="navbar-wrapper"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <nav className="glass-navbar" aria-label="Main navigation">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">
            <Code2 size={23} strokeWidth={2} />
          </span>
          <span className="brand-text">
            <strong>{profile?.title || "Portfolio"}</strong>
            <small>{profile?.heroSection?.stack || "Developer portfolio"}</small>
          </span>
        </Link>

        <div className="desktop-nav">
          {navLinks.map(({ label, to, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {label}
              <span className="active-indicator" aria-hidden="true" />
            </NavLink>
          ))}
        </div>

        <div className="navbar-actions">
          <NavLink to="/contact" className="navbar-cta" onClick={closeMenu}>
            Let’s talk <ArrowUpRight size={16} aria-hidden="true" />
          </NavLink>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              className="mobile-backdrop"
              aria-label="Close navigation menu"
              onClick={closeMenu}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              id="mobile-navigation"
              className="mobile-nav-panel"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
            >
              {navLinks.map(({ label, to, end }, index) => (
                <motion.div
                  key={to}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.035 }}
                >
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}
                    onClick={closeMenu}
                  >
                    {label}<ArrowUpRight size={16} aria-hidden="true" />
                  </NavLink>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
