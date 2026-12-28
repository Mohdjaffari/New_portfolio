import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Trash2 } from "lucide-react";
import { getBlogComments, deleteBlogComment } from "./blogApi";

export default function BlogDiscussion() {
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const client = useQueryClient();
  const comments = useQuery({ queryKey: ["admin-blog-comments"], queryFn: ({ signal }) => getBlogComments(signal), enabled: open });
  const remove = useMutation({
    mutationFn: deleteBlogComment,
    onSuccess: () => {
      setRemoving(null);
      client.invalidateQueries({ queryKey: ["admin-blog-comments"] });
      client.invalidateQueries({ queryKey: ["blog-comments"] });
      client.invalidateQueries({ queryKey: ["blog-engagement"] });
    },
  });
  return <section className="blog-discussion-admin">
    <button type="button" className="aw-button aw-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
      <MessageCircle size={16} /> {open ? "Close discussions" : "Manage discussions"}
    </button>
    {open && <div className="blog-discussion-list">
      <h2>Recent comments</h2><p>Review the latest 100 comments across your articles.</p>
      {comments.isPending ? <p>Loading comments…</p> : comments.isError ? <p role="alert">{comments.error.message}</p> :
        !comments.data?.length ? <p>No comments yet.</p> : comments.data.map((item) => <article key={item._id}>
          <strong>{item.name}</strong> <small>· {item.blog?.title || "Article"} · {new Date(item.createdAt).toLocaleDateString()}</small>
          <p>{item.message}</p>
          {removing === item._id ? <div className="project-card-actions">
            <button className="project-action project-action-delete" disabled={remove.isPending} onClick={() => remove.mutate(item._id)}>Confirm removal</button>
            <button className="project-action" disabled={remove.isPending} onClick={() => setRemoving(null)}>Cancel</button>
          </div> : <button className="project-action project-action-delete" onClick={() => { remove.reset(); setRemoving(item._id); }}><Trash2 size={14} /> Remove</button>}
        </article>)}
      {remove.isError && <p role="alert">{remove.error.message}</p>}
    </div>}
  </section>;
}
