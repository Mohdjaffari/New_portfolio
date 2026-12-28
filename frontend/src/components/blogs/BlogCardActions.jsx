import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Heart, Share2 } from "lucide-react";
import { blogRequest } from "../../services/publicPortfolio";
import { getBlogVisitor, getLikeStates, shareArticle } from "../../services/blogInteractions";
import "./BlogCardActions.css";

export function useBlogCardInteractions(posts) {
  const client = useQueryClient();
  const [visitor] = useState(getBlogVisitor);
  const ids = useMemo(() => posts.map((post) => post._id).filter(Boolean).sort(), [posts]);
  const key = useMemo(() => ["blog-like-states", visitor, ids.join(",")], [visitor, ids]);
  const states = useQuery({ queryKey: key, queryFn: ({ signal }) => getLikeStates(visitor, ids, signal), enabled: Boolean(visitor && ids.length), staleTime: 60000 });
  const mutation = useMutation({
    mutationFn: ({ post, liked }) => blogRequest(`${encodeURIComponent(post.slug || post._id)}/engagement`, {
      method: "POST", body: { visitor, liked },
    }),
    onSuccess: (data, { post }) => {
      client.setQueriesData({ queryKey: ["blog-like-states", visitor] }, (previous) => {
        if (!previous) return previous;
        const next = previous.filter((id) => id !== post._id);
        return data.liked ? [...next, post._id] : next;
      });
      client.setQueryData(["public-blogs"], (previous) => previous?.map((item) => item._id === post._id ? { ...item, likes: data.likes, views: data.views } : item));
      client.invalidateQueries({ queryKey: ["blog-engagement"] });
    },
  });
  return { visitor, likedIds: states.data || [], ready: states.isSuccess, pending: mutation.isPending,
    toggle: (post, liked) => mutation.mutate({ post, liked: !liked }),
    error: states.isError || mutation.isError };
}

export default function BlogCardActions({ post, interactions }) {
  const [status, setStatus] = useState("");
  const liked = interactions.likedIds.includes(post._id);
  async function share() { setStatus(await shareArticle(post)); }
  return <div className="blog-engagement">
    <span className="blog-engagement-views" title="Article views"><Eye size={15} /> {post.views || 0} <span>views</span></span>
    <button type="button" aria-label={`${liked ? "Unlike" : "Like"} ${post.title}`} aria-pressed={liked}
      disabled={!interactions.ready || interactions.pending} onClick={() => interactions.toggle(post, liked)}>
      <Heart size={15} fill={liked ? "currentColor" : "none"} /> {post.likes || 0}
    </button>
    <button className="blog-engagement-share" type="button" onClick={share} aria-label={`Share ${post.title}`}><Share2 size={15} /> Share</button>
    {status && <span className="blog-share-status" role="status">{status.startsWith("http") ? <input aria-label="Article link" readOnly value={status} onFocus={(event) => event.target.select()} /> : status}</span>}
    {interactions.error && <span className="blog-share-status" role="alert">Could not update likes. Please refresh.</span>}
  </div>;
}
