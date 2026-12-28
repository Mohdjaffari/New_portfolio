import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  BookOpen,
  FolderKanban,
  LayoutDashboard,
  UserRound,
  X,
  Mail,
} from "lucide-react";
import { getBlogs } from "./blogApi";
import AdminTopbar from "./AdminTopbar";
import AdminSidebar from "./AdminSidebar";
import { getProjects } from "./projectApi";
import { getProfileList } from "./profileApi";
import { useAuth } from "./AuthContext";
import "./admin.css";
import "./adminTheme.css";

const sections = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "blogs", label: "Blog posts", icon: BookOpen },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "inbox", label: "Contact inbox", icon: Mail },
];

export default function AdminWorkspace() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigateTo = useNavigate();
  const { logout } = useAuth();
  const segments = location.pathname.split("/").filter(Boolean);
  const section = segments[1] || "dashboard";
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const [profile, setProfile] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const current = sections.find((entry) => entry.id === section) || sections[0];
  useEffect(
    () => () => {
      for (const key of ["public-profile", "public-projects", "public-blogs", "public-certificates"]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    [queryClient],
  );
  useEffect(() => {
    const controller = new AbortController();
    getProfileList(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setProfile(items[0] || null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  function navigate(id) {
    navigateTo(id === "dashboard" ? "/admin" : `/admin/${id}`);
    setTopSearch("");
    setNotice("");
    setMenuOpen(false);
  }
  useEffect(() => {
    setTopSearch("");
    setNotice("");
    setMenuOpen(false);
  }, [location.pathname]);
  async function exportWorkspace() {
    try {
      const [projects, blogs] = await Promise.all([getProjects(), getBlogs()]);
      const blob = new Blob([JSON.stringify({ projects, blogs }, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "portfolio-content.json";
      link.click();
      URL.revokeObjectURL(url);
      setNotice("Projects and blogs exported.");
    } catch (error) {
      setNotice("Export failed. " + error.message);
    }
  }
  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      navigateTo("/login", {
        replace: true,
        state: { notice: "You have been signed out successfully." },
      });
    } finally {
      setSigningOut(false);
    }
  }
  return (
    <div className="aw-shell">
      <AdminSidebar
        sections={sections}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogout}
      />
      {menuOpen && (
        <button
          className="aw-sidebar-backdrop"
          type="button"
          aria-label="Close workspace navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <main className="aw-main">
        <AdminTopbar
          section={section}
          label={current.label}
          search={topSearch}
          onSearch={setTopSearch}
          menuOpen={menuOpen}
          onMenu={() => setMenuOpen(!menuOpen)}
          onProfile={() => navigate("profile")}
          onNavigate={navigate}
          profile={profile}
        />
        <div className="aw-content">
          {notice && (
            <div className="aw-notice" role="status">
              {notice}
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notice"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <Outlet
            context={{
              profile,
              setProfile,
              search: topSearch,
              navigate,
              exportWorkspace,
            }}
          />
        </div>
      </main>
    </div>
  );
}
