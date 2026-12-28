import { useEffect, useRef, useState } from "react";
import { BookOpen, Clock3, ImagePlus, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { coverUrl, createBlogCategory, deleteBlog, getBlogCategories, getBlogs, saveBlog } from "./blogApi";
import BlogDiscussion from "./BlogDiscussion";
import EngagementMetrics from "./EngagementMetrics";
import "./blogsPage.css";

const themes = ["purple", "blue", "green", "orange", "pink", "dark"];
const statuses = ["draft", "published", "archived"];
const emptySection = () => ({ heading: "", paragraphs: [""] });
const label = (text) => text ? text[0].toUpperCase() + text.slice(1) : "";

function BlogDialog({ title, children, onClose, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="aw-dialog blog-dialog" ref={ref} onCancel={(event) => { if (busy) event.preventDefault(); else onClose(); }}>
    <div className="aw-dialog-head"><div><span className="aw-kicker">Blog library</span><h2>{title}</h2></div>
      <button type="button" className="aw-icon-button" onClick={onClose} disabled={busy} aria-label="Close dialog"><X size={18} /></button></div>
    {children}
  </dialog>;
}

function BlogEditor({ blog, categories, setCategories, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    title: blog?.title ?? "", excerpt: blog?.excerpt ?? "", category: blog?.category?._id ?? blog?.category ?? "",
    status: blog?.status ?? "draft", featured: !!blog?.featured, theme: blog?.theme ?? "purple",
    icon: blog?.icon ?? "FileText", tags: blog?.tags?.join(", ") ?? "", coverImage: blog?.coverImage ?? "",
    metaTitle: blog?.metaTitle ?? "", metaDescription: blog?.metaDescription ?? "",
    content: blog?.content?.length ? blog.content.map((section) => ({ ...section, paragraphs: [...section.paragraphs] })) : [emptySection()],
  }));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newCategory, setNewCategory] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function update(key, value) { setForm((previous) => ({ ...previous, [key]: value })); }
  function updateSection(index, change) {
    update("content", form.content.map((section, i) => i === index ? { ...section, ...change } : section));
  }
  function field(name, key, options = {}) {
    return <label className="aw-field"><span>{name}</span>
      {options.choices ? <select value={form[key]} required={options.required} onChange={(event) => update(key, event.target.value)}>
        {options.choices.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
        : options.multiline ? <textarea value={form[key]} rows={options.rows || 3} required={options.required}
          minLength={options.min} maxLength={options.max} onChange={(event) => update(key, event.target.value)} />
        : <input value={form[key]} type={options.type || "text"} required={options.required} minLength={options.min}
          maxLength={options.max} placeholder={options.placeholder || ""} onChange={(event) => update(key, event.target.value)} />}
    </label>;
  }
  async function addCategory() {
    if (!categoryName.trim()) return;
    setBusy(true); setError("");
    try {
      const category = await createBlogCategory(categoryName.trim());
      setCategories((previous) => [...previous, category]); update("category", category._id);
      setNewCategory(false); setCategoryName("");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function submit(event) {
    event.preventDefault();
    const content = form.content.map((section) => ({
      heading: section.heading.trim(), paragraphs: section.paragraphs.map((text) => text.trim()).filter(Boolean),
    }));
    if (content.some((section) => !section.heading || !section.paragraphs.length)) {
      setError("Each section needs a heading and at least one paragraph."); return;
    }
    const body = new FormData();
    for (const [key, value] of Object.entries(form)) {
      body.append(key, key === "content" ? JSON.stringify(content)
        : key === "tags" ? JSON.stringify(value.split(",").map((tag) => tag.trim()).filter(Boolean)) : String(value));
    }
    if (file) body.append("cover", file);
    setBusy(true); setError("");
    try { onSaved(await saveBlog(blog?._id, body)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const image = preview || coverUrl(form.coverImage);
  return <BlogDialog title={blog ? "Edit blog" : "Create blog"} onClose={onClose} busy={busy}>
    <form onSubmit={submit}>
      <div className="aw-dialog-fields blog-form">
        <div className="blog-form-section"><h3>Article details</h3>
          {field("Title", "title", { required: true, min: 3, max: 100 })}
          {field("Excerpt", "excerpt", { required: true, multiline: true, min: 10, max: 300 })}
          <div className="aw-field-grid">
            {field("Category", "category", { required: true, choices: [["", "Select category"], ...categories.map((item) => [item._id, item.name])] })}
            {field("Status", "status", { choices: statuses.map((value) => [value, label(value)]) })}
          </div>
          <button className="project-inline-button" type="button" onClick={() => setNewCategory(!newCategory)}>
            <Plus size={14} /> {newCategory ? "Cancel category" : "Create category"}</button>
          {newCategory && <div className="project-category-input">
            <input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} aria-label="New category name" placeholder="Category name" maxLength={50} />
            <button className="aw-button aw-secondary" type="button" disabled={busy || !categoryName.trim()} onClick={addCategory}>Add</button>
          </div>}
          {field("Tags", "tags", { placeholder: "React, Architecture, Frontend" })}
        </div>
        <div className="blog-form-section"><h3>Cover and appearance</h3>
          <label className="pp-upload">
            {image ? <img src={image} alt="Cover preview" /> : <ImagePlus size={26} />}
            <strong>{file ? file.name : "Choose a cover image"}</strong><span>JPG, PNG, WebP or GIF · Up to 5 MB</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => {
              const next = event.target.files?.[0];
              if (next && next.size > 5 * 1024 * 1024) { setError("Cover must be 5 MB or smaller."); event.target.value = ""; setFile(null); setPreview(""); }
              else { setError(""); setFile(next ?? null); if (!next) setPreview(""); }
            }} />
          </label>
          {field("Or use a cover URL", "coverImage", { placeholder: "https://example.com/cover.jpg" })}
          <div className="aw-field-grid">
            {field("Theme", "theme", { choices: themes.map((value) => [value, label(value)]) })}
            {field("Icon name", "icon", { placeholder: "FileText" })}
          </div>
          <label className="aw-check"><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /> Featured article</label>
        </div>
        <div className="blog-form-section"><h3>Article content</h3>
          {form.content.map((section, index) => <div className="blog-content-block" key={index}>
            <div className="pp-edit-heading"><strong>Section {index + 1}</strong>
              <button className="aw-icon-button aw-delete" type="button" disabled={form.content.length === 1} aria-label={`Remove section ${index + 1}`}
                onClick={() => update("content", form.content.filter((_, i) => i !== index))}><Trash2 size={15} /></button></div>
            <label className="aw-field"><span>Heading</span><input required maxLength={150} value={section.heading}
              onChange={(event) => updateSection(index, { heading: event.target.value })} /></label>
            {section.paragraphs.map((paragraph, p) => <div className="blog-paragraph" key={p}>
              <label className="aw-field"><span>Paragraph {p + 1}</span><textarea rows={4} required value={paragraph}
                onChange={(event) => updateSection(index, { paragraphs: section.paragraphs.map((text, i) => i === p ? event.target.value : text) })} /></label>
              {section.paragraphs.length > 1 && <button type="button" className="aw-icon-button aw-delete" aria-label={`Remove paragraph ${p + 1}`}
                onClick={() => updateSection(index, { paragraphs: section.paragraphs.filter((_, i) => i !== p) })}><X size={15} /></button>}
            </div>)}
            <button className="project-inline-button" type="button" onClick={() => updateSection(index, { paragraphs: [...section.paragraphs, ""] })}>
              <Plus size={14} /> Add paragraph</button>
          </div>)}
          <button className="aw-button aw-secondary" type="button" onClick={() => update("content", [...form.content, emptySection()])}><Plus size={15} /> Add section</button>
        </div>
        <div className="blog-form-section"><h3>Search appearance</h3>
          {field("Meta title", "metaTitle", { max: 70 })}
          {field("Meta description", "metaDescription", { multiline: true, max: 160 })}
        </div>
        {error && <p className="pp-error" role="alert">{error}</p>}
      </div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="aw-button aw-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save blog"}</button>
      </div>
    </form>
  </BlogDialog>;
}

function BlogCard({ blog, onEdit, onDelete }) {
  const [failed, setFailed] = useState(false);
  const image = coverUrl(blog.coverImage);
  return <article className="blog-card">
    <div className={`blog-card-cover blog-cover-${blog.theme || "purple"}`}>
      {image && !failed ? <img src={image} alt={`${blog.title} cover`} onError={() => setFailed(true)} /> : <BookOpen size={34} />}
      <span className={`blog-status blog-status-${blog.status}`}>{label(blog.status)}</span>
    </div>
    <div className="blog-card-content">
      <div className="blog-card-meta"><span>{blog.category?.name || "Uncategorized"}</span><span><Clock3 size={13} /> {blog.readingTime || 1} min read</span></div>
      <h2>{blog.title}</h2><p>{blog.excerpt}</p>
      <div className="pp-tags">{blog.tags?.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <EngagementMetrics item={blog} />
      <div className="project-card-actions">
        {blog.featured && <span className="blog-featured">Featured</span>}
        <button className="project-action blog-edit-action" type="button" onClick={onEdit} aria-label={`Edit ${blog.title}`}><Pencil size={14} /> Edit</button>
        <button className="project-action project-action-delete" type="button" onClick={onDelete} aria-label={`Delete ${blog.title}`}><Trash2 size={14} /> Delete</button>
      </div>
    </div>
  </article>;
}

export default function BlogsPage({ search = "" }) {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [status, setStatus] = useState("all");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getBlogs(controller.signal), getBlogCategories(controller.signal)])
      .then(([items, groups]) => { if (!controller.signal.aborted) { setBlogs(items); setCategories(groups); setLoading(false); } })
      .catch((err) => { if (!controller.signal.aborted) { setError(err.message); setLoading(false); } });
    return () => controller.abort();
  }, [reload]);
  const visible = blogs.filter((blog) => (status === "all" || blog.status === status) &&
    `${blog.title} ${blog.excerpt} ${blog.category?.name || ""} ${blog.tags?.join(" ") || ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  function saved(blog) {
    setBlogs((previous) => editor?.blog ? previous.map((item) => item._id === blog._id ? blog : item) : [blog, ...previous]);
    setNotice(editor?.blog ? "Blog updated successfully." : "Blog created successfully.");
    setEditor(null); setStatus("all");
  }
  async function confirmDelete() {
    setBusy(true); setDeleteError("");
    try {
      await deleteBlog(deleting._id);
      setBlogs((previous) => previous.filter((item) => item._id !== deleting._id));
      setDeleting(null); setNotice("Blog deleted successfully.");
    } catch (err) { setDeleteError(err.message); }
    finally { setBusy(false); }
  }
  return <>
    <div className="aw-heading project-page-heading"><div><span className="aw-kicker">Editorial library</span>
      <h1>Blog posts</h1><p>Manage articles, covers, and publishing details.</p></div>
      <div className="project-heading-actions">
        <button className="aw-button aw-secondary" disabled={loading} onClick={() => {
          setError(""); setLoading(true); setReload((value) => value + 1);
        }}><RefreshCw size={15} /> Refresh</button>
        <button className="aw-button aw-primary" onClick={() => { setNotice(""); setEditor({}); }}><Plus size={17} /> New blog</button>
      </div>
    </div>
    <BlogDiscussion />
    {notice && <div className="aw-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={16} /></button></div>}
    <div className="project-toolbar"><span>{visible.length} {visible.length === 1 ? "article" : "articles"}</span>
      <label>Status <select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="all">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{label(value)}</option>)}
      </select></label></div>
    {loading ? <div className="aw-panel aw-empty" role="status">Loading blogs…</div>
      : error ? <div className="aw-panel pp-error" role="alert">Could not load blogs. {error}</div>
      : visible.length ? <div className="blog-card-grid">{visible.map((blog) =>
        <BlogCard key={blog._id} blog={blog} onEdit={() => { setNotice(""); setEditor({ blog }); }}
          onDelete={() => { setNotice(""); setDeleteError(""); setDeleting(blog); }} />)}</div>
      : <div className="aw-panel aw-empty">{blogs.length ? "No articles match your filters." : "No blogs yet. Create your first article."}</div>}
    {editor && <BlogEditor blog={editor.blog} categories={categories} setCategories={setCategories}
      onClose={() => setEditor(null)} onSaved={saved} />}
    {deleting && <BlogDialog title="Delete blog?" busy={busy} onClose={() => setDeleting(null)}>
      <div className="aw-dialog-fields project-delete-confirm"><span className="project-delete-icon"><Trash2 size={22} /></span>
        <p>Delete <strong>{deleting.title}</strong> and its uploaded cover? This action cannot be undone.</p>
        {deleteError && <p className="pp-error" role="alert">{deleteError}</p>}</div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
        <button className="aw-button project-delete-submit" disabled={busy} onClick={confirmDelete}>
          <Trash2 size={15} /> {busy ? "Deleting…" : "Delete blog"}</button>
      </div>
    </BlogDialog>}
  </>;
}
