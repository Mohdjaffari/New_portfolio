import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Clock3, Eye, Heart, MessageCircle, Share2, Check, Link2 } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import { blogRequest, mediaUrl } from "../../services/publicPortfolio";
import { getBlogVisitor } from "../../services/blogInteractions";
import RelatedArticles from "./RelatedArticles";
import "./BlogArticle.css";

export default function BlogArticle() {
  const { slug } = useParams();
  return <Article key={slug} identifier={slug} />;
}

function Article({ identifier }) {
  const client = useQueryClient();
  const [visitor] = useState(getBlogVisitor);
  const [page, setPage] = useState(1);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const path = encodeURIComponent(identifier);
  const articleKey = ["blog-article", identifier];
  const engagementKey = ["blog-engagement", identifier, visitor];
  const commentsKey = ["blog-comments", identifier, page];
  const article = useQuery({ queryKey: articleKey, queryFn: ({ signal }) => blogRequest(path, { signal }), retry: 1 });
  const engagement = useQuery({
    queryKey: engagementKey, enabled: Boolean(article.data && visitor),
    queryFn: ({ signal }) => blogRequest(path + "/engagement", { method: "POST", body: { visitor }, signal }),
    staleTime: Infinity,
  });
  const comments = useQuery({
    queryKey: commentsKey, enabled: Boolean(article.data),
    queryFn: ({ signal }) => blogRequest(path + "/comments?page=" + page, { signal }),
  });
  const like = useMutation({
    mutationFn: (liked) => blogRequest(path + "/engagement", { method: "POST", body: { visitor, liked } }),
    onSuccess: (data) => {
      client.setQueryData(engagementKey, data);
      client.invalidateQueries({ queryKey: ["public-blogs"] });
      client.invalidateQueries({ queryKey: ["blog-like-states"] });
    },
  });
  const comment = useMutation({
    mutationFn: () => blogRequest(path + "/comments", { method: "POST", body: { name, message } }),
    onSuccess: () => {
      setMessage(""); setPage(1);
      client.invalidateQueries({ queryKey: ["blog-comments", identifier] });
      client.setQueryData(engagementKey, (old) => old ? { ...old, comments: old.comments + 1 } : old);
    },
  });

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: article.data.title, url: window.location.href });
        setShareStatus("Shared");
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareStatus("Link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") setShareStatus("Copy the address from your browser to share.");
    }
  }

  const blog = article.data;
  const stats = engagement.data || blog || {};

  useEffect(() => {
    if (!blog) return undefined;
    const previousTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const previousDesc = metaDesc?.getAttribute("content") ?? "";

    document.title = blog.metaTitle?.trim() || `${blog.title} — Portfolio Studio`;
    if (metaDesc) {
      metaDesc.setAttribute("content", blog.metaDescription?.trim() || blog.excerpt || previousDesc);
    }

    return () => {
      document.title = previousTitle;
      if (metaDesc) metaDesc.setAttribute("content", previousDesc);
    };
  }, [blog]);

  return <div className="public-article-page">
    <Navbar />
    <main className="public-article">
      <Link to="/blogs" className="public-article-back"><ArrowLeft size={16} /> All articles</Link>
      {article.isPending ? <p role="status">Loading article…</p> : article.isError ? <p role="alert">{article.error.message}</p> : <>
        <div className="public-article-meta">
          <span>{blog.category?.name || "Article"}</span>
          <span><Clock3 size={15} /> {blog.readingTime || 1} min read</span>
          <span><Eye size={15} /> {stats.views || 0} views</span>
        </div>
        <h1>{blog.title}</h1>
        <p className="public-article-excerpt">{blog.excerpt}</p>
        {blog.coverImage && <img className="public-article-cover" src={mediaUrl(blog.coverImage)} alt={blog.title + " cover"} />}
        {(blog.content || []).map((section, index) => <section className="public-article-section" key={index}>
          <h2>{section.heading}</h2>{(section.paragraphs || []).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </section>)}
        <div className="public-article-tags">{(blog.tags || []).map((tag) => <span key={tag}>{tag}</span>)}</div>
        <div className="article-actions">
          <button type="button" aria-pressed={Boolean(stats.liked)} disabled={!visitor || engagement.isPending || like.isPending}
            onClick={() => like.mutate(!stats.liked)}><Heart size={17} fill={stats.liked ? "currentColor" : "none"} /> {stats.liked ? "Liked" : "Like"} · {stats.likes || 0}</button>
          <a href="#article-comments"><MessageCircle size={17} /> {stats.comments || 0} comments</a>
          <button type="button" onClick={share}><Share2 size={17} /> Share</button>
          <span role="status">{shareStatus === "Link copied" && <Check size={15} />}{shareStatus === "Link copied" && <Link2 size={15} />}{shareStatus}</span>
        </div>
        {(like.isError || engagement.isError) && <p role="alert">Could not update engagement. Please try again.</p>}
        <section id="article-comments" className="article-comments">
          <h2>Discussion <span>({stats.comments || 0})</span></h2>
          <p>Share a thoughtful question or perspective on this article.</p>
          <form onSubmit={(event) => { event.preventDefault(); comment.mutate(); }}>
            <label>Your name<input required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Display name" /></label>
            <label>Comment<textarea required maxLength={2000} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Add to the discussion…" /></label>
            <button disabled={comment.isPending || !name.trim() || !message.trim()}>{comment.isPending ? "Posting…" : "Post comment"}</button>
            {comment.isError && <p role="alert">{comment.error.message}</p>}
            {comment.isSuccess && <p role="status">Comment posted.</p>}
          </form>
          {comments.isPending ? <p>Loading discussion…</p> : comments.isError ? <p role="alert">Could not load comments.</p> :
            comments.data?.comments.length === 0 ? <p>Be the first to comment.</p> :
              comments.data?.comments.map((item) => <article className="article-comment" key={item._id}>
                <div className="article-comment-avatar" aria-hidden="true">{item.name[0].toUpperCase()}</div>
                <div><strong>{item.name}</strong><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time><p>{item.message}</p></div>
              </article>)}
          {comments.data && (page > 1 || comments.data.hasMore) && <div className="article-pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page}</span><button disabled={!comments.data.hasMore} onClick={() => setPage(page + 1)}>Next</button>
          </div>}
        </section>
      </>}
    </main>
    {blog && !article.isError && <RelatedArticles article={blog} />}
  </div>;
}
