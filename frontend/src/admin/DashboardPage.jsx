import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Download,
  FileCheck2,
  FolderKanban,
  LayoutGrid,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { getDashboard } from "./dashboardApi";
import { projectImageUrl } from "./projectApi";
import { coverUrl } from "./blogApi";
import "./dashboard.css";

const typeNames = {
  web: "Web",
  mobile: "Mobile",
  desktop: "Desktop",
  "full-stack": "Full-stack",
  "ui-ux": "UI / UX",
  other: "Other",
};
const colors = [
  "#a99cff",
  "#72baff",
  "#75d6cb",
  "#e4a1e9",
  "#f4b486",
  "#8694b5",
];

function dateLabel(value) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date)
    : "Date unavailable";
}

function DashboardArt() {
  return (
    <div className="dash-art" aria-hidden="true">
      <div className="dash-art-window dash-art-back" />
      <div className="dash-art-window dash-art-front">
        <div className="dash-art-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="dash-art-code">
          <Code2 size={29} />
        </div>
        <div className="dash-art-lines">
          <i />
          <i />
          <i />
        </div>
      </div>
      <span className="dash-art-spark dash-art-spark-one" />
      <span className="dash-art-spark dash-art-spark-two" />
    </div>
  );
}

function RecentItem({ item, navigate }) {
  const [failed, setFailed] = useState(false);
  const isProject = item.kind === "project";
  const image = isProject
    ? projectImageUrl(item.image)
    : coverUrl(item.coverImage);
  const Icon = isProject ? FolderKanban : BookOpen;
  return (
    <button
      className="dash-recent-row"
      type="button"
      onClick={() => navigate(isProject ? "projects" : "blogs")}
    >
      <span
        className={`dash-thumb ${isProject ? "dash-thumb-project" : "dash-thumb-blog"}`}
      >
        {image && !failed ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          <Icon size={19} />
        )}
      </span>
      <span className="dash-recent-info">
        <strong>{item.title}</strong>
        <small>
          {isProject ? "Project" : "Blog post"} ·{" "}
          {dateLabel(item.updatedAt || item.createdAt)}
        </small>
      </span>
      <ArrowUpRight size={16} className="dash-row-arrow" />
    </button>
  );
}

export default function DashboardPage({ profile, navigate, onExport }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getDashboard(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [reload]);
  function refresh() {
    setError("");
    setLoading(true);
    setReload((value) => value + 1);
  }
  const counts = data?.counts;
  const published = data
    ? (data.statuses.find((entry) => entry._id === "published")?.count ?? 0)
    : null;
  const metrics = [
    ["Projects", counts?.projects, FolderKanban, "Portfolio work", "projects"],
    ["Blog posts", counts?.blogs, BookOpen, "All articles", "blogs"],
    ["Published", published, FileCheck2, "Published articles", "blogs"],
    ["Profiles", counts?.profiles, UserRound, "Portfolio profiles", "profile"],
  ];
  const types = [...(data?.types ?? [])].sort((a, b) => b.count - a.count);
  return (
    <div className="dash-page">
      <div className="dash-heading">
        <div>
          <span className="dash-eyebrow">Portfolio workspace</span>
          <h1>Dashboard</h1>
          <p>Your portfolio at a glance.</p>
        </div>
        <div className="dash-heading-actions">
          <button
            className="aw-button aw-secondary"
            type="button"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            className="aw-button aw-secondary"
            type="button"
            onClick={onExport}
          >
            <Download size={15} /> Export
          </button>
        </div>
      </div>
      <section className="dash-hero">
        <DashboardArt />
        <div className="dash-hero-content">
          <span className="dash-hero-label">
            <LayoutGrid size={13} /> Content workspace
          </span>
          <h2>Portfolio overview</h2>
          <p>
            {profile?.title
              ? `Manage the portfolio for ${profile.title}.`
              : "Manage your projects, articles, and profile in one place."}
          </p>
          <button
            className="dash-hero-button"
            type="button"
            onClick={() => navigate("projects")}
          >
            Manage projects <ArrowRight size={15} />
          </button>
        </div>
      </section>
      {error && (
        <div className="aw-notice" role="alert">
          Dashboard data could not be loaded. {error}
        </div>
      )}
      <div className="dash-metrics" aria-label="Portfolio statistics">
        {metrics.map(([title, count, Icon, caption, section]) => (
          <button
            className="dash-metric"
            type="button"
            key={title}
            onClick={() => navigate(section)}
          >
            <span className="dash-metric-top">
              <span className="dash-metric-icon">
                <Icon size={19} />
              </span>
              <ArrowUpRight size={15} />
            </span>
            <strong>{loading ? "—" : (count ?? "—")}</strong>
            <span className="dash-metric-title">{title}</span>
            <small>{caption}</small>
          </button>
        ))}
      </div>
      <div className="dash-panels">
        <section className="dash-panel dash-recent">
          <div className="dash-panel-head">
            <div>
              <span className="dash-eyebrow">Content activity</span>
              <h2>Recently updated</h2>
            </div>
          </div>
          {loading ? (
            <p className="dash-empty" role="status">
              Loading recent content…
            </p>
          ) : error ? (
            <p className="dash-empty">Refresh to try again.</p>
          ) : data?.recent.length ? (
            data.recent.map((item) => (
              <RecentItem key={item._id} item={item} navigate={navigate} />
            ))
          ) : (
            <p className="dash-empty">No projects or blogs yet.</p>
          )}
        </section>
        <section className="dash-panel dash-breakdown">
          <div className="dash-panel-head">
            <div>
              <span className="dash-eyebrow">Portfolio mix</span>
              <h2>Project types</h2>
            </div>
          </div>
          {loading ? (
            <p className="dash-empty">Loading breakdown…</p>
          ) : error ? (
            <p className="dash-empty">Data unavailable.</p>
          ) : types.length ? (
            <>
              <div
                className="dash-chart"
                role="img"
                aria-label={types
                  .map(
                    (item) =>
                      `${typeNames[item._id] || item._id}: ${item.count}`,
                  )
                  .join(", ")}
              >
                {types.map((item, i) => (
                  <span
                    key={item._id}
                    style={{
                      flex: item.count,
                      background: colors[i % colors.length],
                    }}
                  />
                ))}
              </div>
              <div className="dash-legend">
                {types.map((item, i) => (
                  <div key={item._id}>
                    <i style={{ background: colors[i % colors.length] }} />
                    <span>{typeNames[item._id] || item._id || "Other"}</span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="dash-empty">No project types to display.</p>
          )}
          <div className="dash-shortcuts">
            <h3>Quick navigation</h3>
            {[
              ["Blog posts", "blogs"],
              ["Certificates", "certificates"],
              ["Profile settings", "profile"],
            ].map(([label, section]) => (
              <button
                type="button"
                key={section}
                onClick={() => navigate(section)}
              >
                {label}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
