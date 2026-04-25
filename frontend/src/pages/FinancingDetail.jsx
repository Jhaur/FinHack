import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Clock, User, Tag } from "lucide-react";
import { useContent } from "../share/ContentContext";
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function FinancingDetail() {
  const { id } = useParams();
  const { financingArticles } = useContent();
  const article = financingArticles.find((a) => a.id === Number(id));

  if (!article) return <Navigate to="/tools/financing" replace />;

  const relatedArticles = financingArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto">
      <nav className="flex items-center gap-2 text-sm text-white/50 mb-4">
        <Link to="/properties" className="hover:text-indigo-300">Home</Link>
        <span>/</span>
        <Link to="/tools/financing" className="hover:text-indigo-300">Financing</Link>
        <span>/</span>
        <span className="text-white font-medium line-clamp-1">{article.title}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        <article className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white leading-tight">{article.title}</h1>
          <div className="flex items-center gap-4 mt-4 text-sm text-white/50">
            {article.author && <span className="flex items-center gap-1"><User size={14} /> {article.author}</span>}
            <span>Updated: {article.date}</span>
            {article.readTime && <span className="flex items-center gap-1"><Clock size={14} /> {article.readTime}</span>}
          </div>
          {article.tags?.length > 0 && (
            <div className="flex items-center gap-2 mt-3">
              {article.tags.map((tag) => (
                <span key={tag} className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                  <Tag size={10} /> {tag}
                </span>
              ))}
            </div>
          )}
          <div className="mt-6 aspect-[16/9] bg-gradient-to-br from-white/5 to-white/10 rounded-xl flex items-center justify-center">
            <span className="text-white/30 text-sm">Article image placeholder</span>
          </div>
          <div className="mt-6 prose prose-sm prose-invert max-w-none text-white/80 leading-relaxed">
            <MarkdownRenderer content={article.content} />
          </div>
          <Link to="/tools/financing" className="inline-flex items-center gap-1 text-sm text-indigo-300 hover:text-indigo-200 mt-8">
            <ArrowLeft size={16} /> Back to Financing
          </Link>
        </article>

        <aside className="w-full lg:w-80 shrink-0 space-y-6">
          <div className="glass-medium rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-1">Sign up and stay updated</h3>
            <p className="text-xs text-white/50 mb-3">Get the latest property financing tips and guides in Malaysia.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Email" className="flex-1 border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">Subscribe</button>
            </div>
          </div>
          {relatedArticles.length > 0 && (
            <div className="glass-medium rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Related Articles</h3>
              <div className="space-y-3">
                {relatedArticles.map((a, i) => (
                  <Link key={a.id} to={`/tools/financing/${a.id}`} className="flex gap-3 group">
                    <span className="text-indigo-300 font-bold text-sm mt-0.5">{i + 1}</span>
                    <span className="text-sm text-white/80 group-hover:text-indigo-300 transition-colors line-clamp-2">{a.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
