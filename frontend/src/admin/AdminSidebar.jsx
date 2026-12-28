import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Code2, LogOut, X } from "lucide-react";
import "./AdminSidebar.css";

export default function AdminSidebar({
  sections,
  open,
  onClose,
  onLogout,
}) {
  return (
    <aside
      className={`aw-sidebar${open ? " aw-sidebar-open" : ""}`}
      aria-label="Workspace sidebar"
    >
      <button
        className="aw-icon-button aw-sidebar-close"
        type="button"
        onClick={onClose}
        aria-label="Close workspace navigation"
      >
        <X size={18} />
      </button>
      <div className="aw-brand">
        <span className="aw-brand-icon">
          <Code2 size={23} />
        </span>
        <div>
          <strong>Portfolio Studio</strong>
          <small>Content workspace</small>
        </div>
      </div>
      <div className="aw-nav-label">Workspace</div>
      <nav aria-label="Admin navigation">
        {sections.map(({ id, label, icon: Icon }) => (
          <NavLink
            key={id}
            to={id === "dashboard" ? "/admin" : `/admin/${id}`}
            end
            className={({ isActive }) => `aw-nav-item${isActive ? " selected" : ""}`}
          >
            <Icon size={19} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-account-actions">
        <Link className="sidebar-portfolio-link" to="/" onClick={onClose}>
          View portfolio <ArrowUpRight size={16} />
        </Link>
        <button
          className="sidebar-logout"
          type="button"
          onClick={onLogout}
          disabled={!onLogout}
          title={
            onLogout
              ? "Sign out of the workspace"
              : "Sign-out action is unavailable"
          }
        >
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </aside>
  );
}
