import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight, FolderKanban, ImagePlus, Layers, Pencil, Plus, RefreshCw, Trash2, X, Star,
} from "lucide-react";
import { createCategory, createProject, deleteProject, getCategories, getProjects, projectImageUrl, updateProject } from "./projectApi";
import EngagementMetrics from "./EngagementMetrics";
import "./projectsPage.css";

const types = ["web", "mobile", "desktop", "full-stack", "ui-ux", "other"];
const typeLabel = (value) => ({ "full-stack": "Full-stack", "ui-ux": "UI / UX" }[value] || (value ? value[0].toUpperCase() + value.slice(1) : "Project"));

function Modal({ children, onClose, busy, title }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="aw-dialog project-dialog" onCancel={(event) => { if (busy) event.preventDefault(); else onClose(); }}>
    <div className="aw-dialog-head"><div><span className="aw-kicker">Project library</span><h2>{title}</h2></div>
      <button className="aw-icon-button" type="button" onClick={onClose} disabled={busy} aria-label="Close dialog"><X size={18} /></button></div>
    {children}
  </dialog>;
}

function ProjectForm({ project, categories, setCategories, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    title: project?.title ?? "", description: project?.description ?? "", type: project?.type ?? "web",
    technologies: project?.technologies?.join(", ") ?? "", githubLink: project?.githubLink ?? "",
    liveLink: project?.liveLink ?? "", category: project?.category?._id ?? project?.category ?? "",
    icon: project?.icon ?? "", visual: project?.visual ?? "",
  }));
  const [gallery, setGallery] = useState(() => [...new Set([...(project?.images || []), project?.image].filter(Boolean))]
    .map((url) => ({ id: url, url, preview: projectImageUrl(url) })));
  const [cover, setCover] = useState(() => project?.images?.[0] || project?.image || "");
  const objectUrls = useRef(new Set());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  useEffect(() => () => { for (const url of objectUrls.current) URL.revokeObjectURL(url); }, []);
  function addImages(event) {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (gallery.length + files.length > 8) { setError("Choose up to 8 images in total."); return; }
    if (files.some((file) => file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type))) {
      setError("Choose JPG, PNG, WebP or GIF images up to 5 MB each."); return;
    }
    const added = files.map((file) => {
      const preview = URL.createObjectURL(file); objectUrls.current.add(preview);
      return { id: preview, preview, file };
    });
    setGallery((previous) => [...previous, ...added]);
    if (!cover && added.length) setCover(added[0].id);
    setError("");
  }
  function removeImage(id) {
    const remaining = gallery.filter((item) => item.id !== id);
    const item = gallery.find((entry) => entry.id === id);
    if (item?.file) { URL.revokeObjectURL(item.preview); objectUrls.current.delete(item.preview); }
    setGallery(remaining);
    if (cover === id) setCover(remaining[0]?.id || "");
  }
  function update(key, value) { setForm((previous) => ({ ...previous, [key]: value })); }
  function field(label, key, options = {}) {
    return <label className="aw-field"><span>{label}</span>
      {options.multiline ? <textarea rows={4} required={options.required} minLength={options.minLength} maxLength={options.maxLength}
        value={form[key]} onChange={(event) => update(key, event.target.value)} />
        : options.choices ? <select required={options.required} value={form[key]} onChange={(event) => update(key, event.target.value)}>
          {options.choices.map(([value, text]) => <option value={value} key={value}>{text}</option>)}
        </select>
        : <input type={options.type || "text"} required={options.required} minLength={options.minLength} maxLength={options.maxLength}
          placeholder={options.placeholder || ""} value={form[key]} onChange={(event) => update(key, event.target.value)} />}
    </label>;
  }
  async function addCategory() {
    if (!categoryName.trim()) return;
    setBusy(true); setError("");
    try {
      const category = await createCategory(categoryName.trim());
      setCategories((previous) => [...previous, category]);
      update("category", category._id);
      setCategoryName(""); setAddingCategory(false);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function submit(event) {
    event.preventDefault();
    if (!gallery.length) { setError("Please select at least one project image."); return; }
    const technologies = [...new Set(form.technologies.split(",").map((value) => value.trim()).filter(Boolean))];
    if (!technologies.length || technologies.length > 20) { setError("Enter between 1 and 20 technologies."); return; }
    const body = new FormData();
    for (const [key, value] of Object.entries(form)) {
      if (key === "technologies") body.append(key, JSON.stringify(technologies));
      else if (value) body.append(key, value);
    }
    const ordered = [...gallery.filter((item) => !item.file), ...gallery.filter((item) => item.file)];
    body.append("retainedImages", JSON.stringify(ordered.filter((item) => !item.file).map((item) => item.url)));
    body.append("coverIndex", String(ordered.findIndex((item) => item.id === cover)));
    for (const item of ordered) if (item.file) body.append("images", item.file);
    setBusy(true); setError("");
    try { onSaved(project ? await updateProject(project._id, body) : await createProject(body)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <Modal title={project ? "Edit project" : "Add project"} onClose={onClose} busy={busy}>
    <form onSubmit={submit}>
      <div className="aw-dialog-fields project-form-sections">
        <section className="blog-form-section"><h3>Project details</h3>
        {field("Project title", "title", { required: true, minLength: 3, maxLength: 100 })}
        {field("Description", "description", { required: true, multiline: true, minLength: 20, maxLength: 3000 })}
        <div className="aw-field-grid">
          {field("Project type", "type", { required: true, choices: types.map((type) => [type, typeLabel(type)]) })}
          {field("Category", "category", { required: true, choices: [["", "Select category"], ...categories.map((item) => [item._id, item.name])] })}
        </div>
        <button type="button" className="project-inline-button" onClick={() => setAddingCategory(!addingCategory)}>
          <Plus size={14} /> {addingCategory ? "Cancel new category" : "Create category"}
        </button>
        {addingCategory && <div className="project-category-input">
          <input aria-label="New category name" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Category name" maxLength={50} />
          <button className="aw-button aw-secondary" type="button" onClick={addCategory} disabled={busy || !categoryName.trim()}>Add</button>
        </div>}
        {field("Technologies", "technologies", { required: true, placeholder: "React, Node.js, MongoDB" })}
        </section>
        <section className="blog-form-section"><h3>Project gallery</h3>
          <label className="pp-upload"><ImagePlus size={26} /><strong>Add project images</strong>
            <span>{gallery.length} of 8 images · JPG, PNG, WebP or GIF · 5 MB each</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" disabled={gallery.length >= 8} onChange={addImages} />
          </label>
          <div className="project-gallery-edit">{gallery.map((item) => <div key={item.id}>
            <img src={item.preview} alt="Project gallery preview" />
            <div><button type="button" className="project-action" onClick={() => setCover(item.id)} aria-pressed={cover === item.id}>
              <Star size={13} /> {cover === item.id ? "Cover" : "Set cover"}</button>
              <button type="button" className="aw-icon-button aw-delete" onClick={() => removeImage(item.id)} aria-label="Remove image"><X size={15} /></button></div>
          </div>)}</div>
        </section>
        <section className="blog-form-section"><h3>Project links and display</h3>
        {field("GitHub repository", "githubLink", { required: true, type: "url", placeholder: "https://github.com/owner/repository" })}
        {field("Live project URL", "liveLink", { type: "url", placeholder: "https://example.com" })}
        <details className="project-advanced"><summary>Optional display settings</summary>
          {field("Icon identifier", "icon", { maxLength: 60, placeholder: "globe" })}
          {field("Visual identifier", "visual", { maxLength: 100, placeholder: "dashboard-preview" })}
        </details>
        </section>
        {error && <p className="pp-error" role="alert">{error}</p>}
      </div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="aw-button aw-primary" type="submit" disabled={busy}>{busy ? "Saving…" : project ? "Save changes" : "Create project"}</button>
      </div>
    </form>
  </Modal>;
}

function ProjectCard({ project, onOpen, onEdit, onDelete }) {
  const [failed, setFailed] = useState(false);
  const category = project.category?.name || "Uncategorized";
  return <article className="project-card">
    <div className="project-cover">
      {project.image && !failed ? <img src={projectImageUrl(project.image)} alt={`${project.title} preview`} onError={() => setFailed(true)} />
        : <FolderKanban size={36} />}
      <span className="project-type">{typeLabel(project.type)}</span>
    </div>
    <div className="project-card-content">
      <div className="project-category"><Layers size={13} /> {category}</div>
      <h2>{project.title}</h2><p>{project.description}</p>
      <div className="pp-tags">{project.technologies?.map((tech) => <span key={tech}>{tech}</span>)}</div>
      <EngagementMetrics item={project} />
      <div className="project-card-actions">
        <button className="project-detail-button" type="button" onClick={onOpen}>Details <ArrowUpRight size={15} /></button>
        <button className="project-action" type="button" onClick={onEdit} aria-label={`Edit ${project.title}`}><Pencil size={14} /> Edit</button>
        <button className="project-action project-action-delete" type="button" onClick={onDelete} aria-label={`Delete ${project.title}`}><Trash2 size={14} /> Delete</button>
      </div>
    </div>
  </article>;
}

export default function ProjectsPage({ search = "" }) {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [view, setView] = useState(null);
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getProjects(controller.signal), getCategories(controller.signal)])
      .then(([items, groups]) => { if (!controller.signal.aborted) { setProjects(items); setCategories(groups); setLoading(false); } })
      .catch((err) => { if (!controller.signal.aborted) { setError(err.message); setLoading(false); } });
    return () => controller.abort();
  }, [reload]);
  const visible = projects.filter((project) => (filter === "all" || project.type === filter) &&
    (categoryFilter === "all" || (project.category?._id ?? project.category) === categoryFilter) &&
    `${project.title} ${project.description} ${project.category?.name || ""} ${project.technologies?.join(" ") || ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  function refresh() { setError(""); setLoading(true); setReload((value) => value + 1); }
  function saved(project) {
    const categoryId = project.category?._id ?? project.category;
    const category = categories.find((item) => item._id === categoryId) ?? project.category;
    const entry = { ...project, category };
    setProjects((previous) => editing ? previous.map((item) => item._id === project._id ? entry : item) : [entry, ...previous]);
    setNotice(editing ? "Project updated successfully." : "Project created successfully.");
    setAdding(false); setEditing(null); setFilter("all"); setCategoryFilter("all");
  }
  async function confirmDelete() {
    setDeleteBusy(true); setDeleteError("");
    try {
      await deleteProject(deleting._id);
      setProjects((previous) => previous.filter((item) => item._id !== deleting._id));
      setDeleting(null); setNotice("Project deleted successfully.");
    } catch (err) { setDeleteError(err.message); }
    finally { setDeleteBusy(false); }
  }
  return <>
    <div className="aw-heading project-page-heading"><div><span className="aw-kicker">Portfolio library</span>
      <h1>Projects</h1><p>Showcase and organize your portfolio projects.</p></div>
      <div className="project-heading-actions">
        <button className="aw-button aw-secondary" onClick={refresh} disabled={loading}><RefreshCw size={15} /> Refresh</button>
        <button className="aw-button aw-primary" onClick={() => { setNotice(""); setAdding(true); }}><Plus size={17} /> Add project</button>
      </div>
    </div>
    {notice && <div className="aw-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={16} /></button></div>}
    {!loading && !error && categories.length > 0 && <section className="project-categories" aria-label="Project categories">
      <div className="project-category-heading"><h2>Categories</h2><span>{categories.length} created</span></div>
      <div className="project-category-cards">
        <button type="button" className={`project-category-card${categoryFilter === "all" ? " active" : ""}`}
          aria-pressed={categoryFilter === "all"} onClick={() => setCategoryFilter("all")}>
          <span className="project-category-icon"><FolderKanban size={17} /></span>
          <span><strong>All categories</strong><small>{projects.length} projects</small></span>
        </button>
        {categories.map((category) => {
          const count = projects.filter((project) => (project.category?._id ?? project.category) === category._id).length;
          return <button key={category._id} type="button"
            className={`project-category-card${categoryFilter === category._id ? " active" : ""}`}
            aria-pressed={categoryFilter === category._id} onClick={() => setCategoryFilter(category._id)}>
            <span className="project-category-icon"><Layers size={17} /></span>
            <span><strong>{category.name}</strong><small>{count} {count === 1 ? "project" : "projects"}</small></span>
          </button>;
        })}
      </div>
    </section>}
    <div className="project-toolbar">
      <span>{visible.length} {visible.length === 1 ? "project" : "projects"}</span>
      <label>Type <select value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">All types</option>{types.map((type) => <option key={type} value={type}>{typeLabel(type)}</option>)}
      </select></label>
    </div>
    {loading ? <div className="aw-panel aw-empty" role="status">Loading projects…</div>
      : error ? <div className="aw-panel pp-error" role="alert">Could not load projects. {error}</div>
      : visible.length ? <div className="project-card-grid">{visible.map((project) =>
        <ProjectCard key={project._id} project={project} onOpen={() => setView(project)}
          onEdit={() => { setNotice(""); setEditing(project); }}
          onDelete={() => { setNotice(""); setDeleteError(""); setDeleting(project); }} />)}</div>
      : <div className="aw-panel aw-empty">{projects.length ? "No projects match your filters." : "No projects yet. Add your first project to get started."}</div>}
    {(adding || editing) && <ProjectForm project={editing} categories={categories} setCategories={setCategories}
      onClose={() => { setAdding(false); setEditing(null); }} onSaved={saved} />}
    {deleting && <Modal title="Delete project?" onClose={() => setDeleting(null)} busy={deleteBusy}>
      <div className="aw-dialog-fields project-delete-confirm">
        <span className="project-delete-icon"><Trash2 size={22} /></span>
        <p>Delete <strong>{deleting.title}</strong> and its uploaded images? This action cannot be undone.</p>
        {deleteError && <p className="pp-error" role="alert">{deleteError}</p>}
      </div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" type="button" onClick={() => setDeleting(null)} disabled={deleteBusy}>Cancel</button>
        <button className="aw-button project-delete-submit" type="button" onClick={confirmDelete} disabled={deleteBusy}>
          <Trash2 size={15} /> {deleteBusy ? "Deleting…" : "Delete project"}
        </button>
      </div>
    </Modal>}
    {view && <Modal title={view.title} onClose={() => setView(null)}>
      <div className="aw-dialog-fields project-view">
        <div className="project-view-gallery">{[...new Set([view.image, ...(view.images || [])].filter(Boolean))].map((image) =>
          <img key={image} src={projectImageUrl(image)} alt={`${view.title} gallery image`} />)}</div>
        <EngagementMetrics item={view} />
        <span className="project-category">{typeLabel(view.type)} · {view.category?.name || "Uncategorized"}</span>
        <p>{view.description}</p><div className="pp-tags">{view.technologies?.map((tech) => <span key={tech}>{tech}</span>)}</div>
        <div className="project-heading-actions">
          {view.githubLink && <a className="aw-button aw-secondary" href={view.githubLink} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>}
          {view.liveLink && <a className="aw-button aw-secondary" href={view.liveLink} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={15} /></a>}
        </div>
      </div>
    </Modal>}
  </>;
}
