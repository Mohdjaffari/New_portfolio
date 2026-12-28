import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Code2, ExternalLink, Eye, Github, Heart, MessageCircle, Layers3, Images } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import { getBlogVisitor } from "../../services/blogInteractions";
import { mediaUrl } from "../../services/publicPortfolio";
import { API_BASE_URL } from "../../config/api";
import "./ProjectDetails.css";

const api = API_BASE_URL;
async function request(id, path, body, signal) {
  const response = await fetch(`${api}/projects/projects/${encodeURIComponent(id)}${path ? "/" + path : ""}`, {
    signal, ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.message || "Project request failed.");
  return result.data;
}

export default function ProjectDetails() {
  const { id } = useParams();
  return <ProjectPage key={id} id={id} />;
}

function ProjectPage({ id }) {
  const client = useQueryClient();
  const [visitor] = useState(getBlogVisitor);
  const [image, setImage] = useState(0);
  const [page, setPage] = useState(1);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const project = useQuery({ queryKey: ["project-detail", id], queryFn: ({ signal }) => request(id, "", null, signal) });
  const activityKey = ["project-activity", id, visitor];
  const activity = useQuery({ queryKey: activityKey, enabled: Boolean(project.data && visitor), staleTime: Infinity,
    queryFn: ({ signal }) => request(id, "activity", { visitor }, signal) });
  const comments = useQuery({ queryKey: ["project-comments", id, page], enabled: Boolean(project.data),
    queryFn: ({ signal }) => request(id, "comments?page=" + page, null, signal) });
  const like = useMutation({ mutationFn: (liked) => request(id, "activity", { visitor, liked }), onSuccess: (data) => {
    client.setQueryData(activityKey, data); client.invalidateQueries({ queryKey: ["public-projects"] });
  } });
  const comment = useMutation({ mutationFn: () => request(id, "comments", { name, message }), onSuccess: () => {
    setMessage(""); setPage(1); client.invalidateQueries({ queryKey: ["project-comments", id] });
    client.invalidateQueries({ queryKey: activityKey }); client.invalidateQueries({ queryKey: ["public-projects"] });
  } });
  const item = project.data;
  const images = [...new Set([...(item?.images || []), item?.image].filter(Boolean))];
  const stats = activity.data || {};
  return <div className="project-story-page"><Navbar />
    <main className="project-story">
      <nav className="project-story-breadcrumb" aria-label="Breadcrumb"><Link to="/projects"><ArrowLeft size={15} /> Projects</Link><span>/</span><span>Case study</span></nav>
      {project.isPending ? <p role="status">Loading project…</p> : project.isError ? <p role="alert">{project.error.message}</p> : <>
        <header className="project-story-hero"><div className="project-story-heading"><span className="project-story-kicker"><span /> PROJECT CASE STUDY</span>
          <h1>{item.title}</h1>
          <div className="project-story-meta"><span><Layers3 size={14} /> {item.category?.name || "Project"}</span><span>{item.type}</span></div>
          <div className="project-story-links">
            {item.liveLink && <a className="project-story-primary" href={item.liveLink} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Live project</a>}
            {item.githubLink && <a href={item.githubLink} target="_blank" rel="noreferrer"><Github size={16} /> Source code</a>}
          </div>
        </div><div className="project-story-hero-mark" aria-hidden="true"><Layers3 size={42} strokeWidth={1.1} /></div></header>
        {images.length > 0 && <section className="project-story-gallery" aria-label="Project gallery">
          <div className="project-story-gallery-label"><span><Images size={16} /> Project gallery</span><small>{images.length} {images.length === 1 ? "image" : "images"}</small></div>
          <div className="project-story-image"><img src={mediaUrl(images[image])} alt={item.title + " screenshot " + (image + 1)} />
            {images.length > 1 && <div className="project-story-controls">
              <button onClick={() => setImage((image + images.length - 1) % images.length)} aria-label="Previous image"><ChevronLeft size={18} /></button>
              <span>{image + 1} / {images.length}</span>
              <button onClick={() => setImage((image + 1) % images.length)} aria-label="Next image"><ChevronRight size={18} /></button>
            </div>}
          </div>
          {images.length > 1 && <div className="project-story-thumbs">{images.map((src, index) =>
            <button key={src} aria-label={"Show image " + (index + 1)} aria-pressed={index === image} onClick={() => setImage(index)}>
              <img src={mediaUrl(src)} alt="" /></button>)}</div>}
        </section>}
        <div className="project-story-body"><div className="project-story-reading">
          <section className="project-story-overview"><span className="project-story-kicker">01 / OVERVIEW</span>
            <h2>About the project</h2><p>{item.description}</p></section>
          <section className="project-story-discussion"><h2>Discussion</h2><p>Share a question or feedback about this project.</p>
            <form onSubmit={(event) => { event.preventDefault(); comment.mutate(); }}>
              <label>Your name<input required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} /></label>
              <label>Comment<textarea required rows={4} maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} /></label>
              <button disabled={comment.isPending || !name.trim() || !message.trim()}>{comment.isPending ? "Posting…" : "Post comment"}</button>
              {comment.isError && <p role="alert">{comment.error.message}</p>}
            </form>
            {comments.isPending ? <p>Loading comments…</p> : comments.isError ? <p role="alert">Could not load comments.</p> :
              !comments.data?.comments.length ? <p>Be the first to comment.</p> : comments.data.comments.map((entry) =>
                <article className="project-story-comment" key={entry._id}><strong>{entry.name}</strong>
                  <time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleDateString()}</time><p>{entry.message}</p></article>)}
            {comments.data && (page > 1 || comments.data.hasMore) && <div className="project-story-links">
              <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              <button disabled={!comments.data.hasMore} onClick={() => setPage(page + 1)}>Next</button></div>}
          </section></div>
          <aside className="project-story-aside"><span className="project-story-kicker">PROJECT SNAPSHOT</span><h2>At a glance</h2>
            <div className="project-story-stats"><span><Eye size={16} /> {stats.views || 0} views</span>
              <button disabled={!visitor || activity.isPending || like.isPending} aria-pressed={Boolean(stats.liked)}
                onClick={() => like.mutate(!stats.liked)}><Heart size={16} /> {stats.likes || 0} likes</button>
              <span><MessageCircle size={16} /> {comments.data?.total || 0} comments</span></div>
            {(activity.isError || like.isError) && <p role="alert">Could not update activity.</p>}
            <h3><Code2 size={16} /> Technologies</h3>
            <div className="project-story-tags">{(item.technologies || []).map((tech) => <span key={tech}>{tech}</span>)}</div>
            <Link className="project-story-back" to="/projects">Explore projects <ArrowRight size={15} /></Link>
          </aside>
        </div>
      </>}
    </main>
  </div>;
}
