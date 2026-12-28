import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Clock3 } from "lucide-react";
import { mediaUrl, usePublicBlogs } from "../../services/publicPortfolio";
import BlogCardActions, { useBlogCardInteractions } from "../../components/blogs/BlogCardActions";

function RelatedCover({ post }) {
  const [failed, setFailed] = useState(false);
  return <div className={`related-cover related-cover-${post.theme || "purple"}`}>
    {post.coverImage && !failed ? <img src={mediaUrl(post.coverImage)} alt="" loading="lazy" onError={() => setFailed(true)} />
      : <BookOpen size={38} strokeWidth={1.3} />}
    <span>{post.category?.name || "Article"}</span>
  </div>;
}

export default function RelatedArticles({ article }) {
  const query = usePublicBlogs();
  const related = useMemo(() => {
    const tags = new Set((article.tags || []).map((tag) => tag.toLowerCase()));
    const category = article.category?._id || article.category?.name;
    const score = (post) => (category && (post.category?._id || post.category?.name) === category ? 5 : 0)
      + (post.tags || []).filter((tag) => tags.has(tag.toLowerCase())).length * 2;
    return (query.data || []).filter((post) => post._id !== article._id)
      .sort((a, b) => score(b) - score(a) || new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)).slice(0, 3);
  }, [query.data, article]);
  const interactions = useBlogCardInteractions(related);
  return <section className="related-articles" aria-labelledby="related-heading">
    <div className="related-heading"><div><span>KEEP READING</span><h2 id="related-heading">Related blogs</h2>
      <p>Explore more ideas from the developer journal.</p></div>
      <Link to="/blogs">Browse all blogs <ArrowUpRight size={16} /></Link>
    </div>
    {query.isPending ? <p className="related-empty" role="status">Loading related blogs…</p>
      : query.isError ? <p className="related-empty" role="alert">Related blogs are currently unavailable.</p>
      : !related.length ? <div className="related-empty"><BookOpen size={21} /><span>More articles will appear here when they are published.</span></div>
      :
    <div className="related-grid">{related.map((post) => <article className="related-card" key={post._id}>
      <Link className="related-card-link" to={`/blogs/${encodeURIComponent(post.slug || post._id)}`}>
        <RelatedCover post={post} />
        <div className="related-copy"><span><Clock3 size={14} /> {post.readingTime || 1} min read</span>
          <h3>{post.title}</h3><p>{post.excerpt}</p><strong>Read article <ArrowRight size={15} /></strong>
        </div>
      </Link>
      <BlogCardActions post={post} interactions={interactions} />
    </article>)}</div>}
  </section>;
}
