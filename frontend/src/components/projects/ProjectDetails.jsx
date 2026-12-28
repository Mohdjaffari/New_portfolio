import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Eye, Heart, MessageCircle, X } from "lucide-react";
import { getBlogVisitor } from "../../services/blogInteractions";
import { mediaUrl } from "../../services/publicPortfolio";
import { API_BASE_URL } from "../../config/api";
import "./ProjectDetails.css";

const api = API_BASE_URL;
async function request(id, path, body, signal) {
  const response = await fetch(`${api}/projects/projects/${id}/${path}`, {
    signal, ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.message || "Request failed.");
  return result.data;
}

export default function ProjectDetails({ project, onClose }) {
  const dialog = useRef(null);
  const client = useQueryClient();
  const [visitor] = useState(getBlogVisitor);
  const [image, setImage] = useState(0);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const images = [...new Set([...(project.images || []), project.image].filter(Boolean))];
  const key = ["project-activity", project.id, visitor];
  useEffect(() => {
    const element = dialog.current; element.showModal();
    return () => element.close();
  }, []);
  const activity = useQuery({ queryKey: key, enabled: Boolean(visitor), staleTime: Infinity,
    queryFn: ({ signal }) => request(project.id, "activity", { visitor }, signal) });
  const comments = useQuery({ queryKey: ["project-comments", project.id, page],
    queryFn: ({ signal }) => request(project.id, `comments?page=${page}`, null, signal) });
  const like = useMutation({ mutationFn: (liked) => request(project.id, "activity", { visitor, liked }),
    onSuccess: (data) => client.setQueryData(key, data) });
  const comment = useMutation({ mutationFn: () => request(project.id, "comments", { name, message }), onSuccess: () => {
    setMessage(""); setPage(1); client.invalidateQueries({ queryKey: ["project-comments", project.id] });
    client.invalidateQueries({ queryKey: key });
  } });
  const stats = activity.data || project;
  return <dialog className="project-details-dialog" ref={dialog} onCancel={onClose}>
    <header><div><span>PROJECT OVERVIEW</span><h2>{project.title}</h2></div>
      <button onClick={onClose} aria-label="Close project details"><X size={20} /></button></header>
    {images.length > 0 && <div className="project-details-gallery">
      <img src={mediaUrl(images[image])} alt={`${project.title} image ${image + 1}`} />
      {images.length > 1 && <div><button onClick={() => setImage((image + images.length - 1) % images.length)} aria-label="Previous image"><ChevronLeft size={18} /></button>
        <span>{image + 1} / {images.length}</span><button onClick={() => setImage((image + 1) % images.length)} aria-label="Next image"><ChevronRight size={18} /></button></div>}
    </div>}
    <p>{project.description}</p>
    <div className="project-details-stats"><span><Eye size={16} /> {stats.views || 0} views</span>
      <button disabled={!visitor || activity.isPending || like.isPending} aria-pressed={Boolean(stats.liked)} onClick={() => like.mutate(!stats.liked)}><Heart size={16} /> {stats.likes || 0} likes</button>
      <span><MessageCircle size={16} /> {comments.data?.total ?? stats.comments ?? 0} comments</span></div>
    {(activity.isError || like.isError) && <p role="alert">Could not update project activity.</p>}
    <div className="project-details-discussion"><h3>Discussion</h3>
      <form onSubmit={(event) => { event.preventDefault(); comment.mutate(); }}>
        <label>Name<input required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Comment<textarea required maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} /></label>
        <button disabled={comment.isPending || !name.trim() || !message.trim()}>{comment.isPending ? "Posting…" : "Post comment"}</button>
        {comment.isError && <p role="alert">{comment.error.message}</p>}
      </form>
      {comments.isPending ? <p>Loading comments…</p> : comments.isError ? <p>Could not load comments.</p> :
        comments.data?.comments.map((item) => <article key={item._id}><strong>{item.name}</strong><small>{new Date(item.createdAt).toLocaleDateString()}</small><p>{item.message}</p></article>)}
      {comments.data && (page > 1 || comments.data.hasMore) && <div><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button disabled={!comments.data.hasMore} onClick={() => setPage(page + 1)}>Next</button></div>}
    </div>
  </dialog>;
}
