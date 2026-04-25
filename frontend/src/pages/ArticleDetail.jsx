import { useParams, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Clock, User, Share2, Tag } from "lucide-react";
import { useContent } from "../share/ContentContext";
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function ArticleDetail() {
  const { id } = useParams();
  const { articles } = useContent();
  const article = articles.find((a) => a.id === Number(id));

  if (!article) return <Navigate to="/tools/articles" replace />;

  const relatedArticles = articles
    .filter((a) => a.id !== article.id && a.category === article.category)
    .slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-white/50 mb-4">
        <Link to="/properties" className="hover:text-indigo-300">Home</Link>
        <span>/</span>
        <Link to="/tools/articles" className="hover:text-indigo-300">Articles</Link>
        <span>/</span>
        <span className="text-white font-medium line-clamp-1">{article.title}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main content */}
        <article className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{article.title}</h1>

          <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
            <span className="flex items-center gap-1"><User size={14} /> {article.author}</span>
            <span>Updated: {article.date}</span>
            <span className="flex items-center gap-1"><Clock size={14} /> {article.readTime}</span>
          </div>

          <div className="flex items-center gap-2 mt-3">
            {article.tags?.map((tag) => (
              <span key={tag} className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>

          {/* Image placeholder */}
          <div className="mt-6 aspect-[16/9] bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex items-center justify-center">
            <span className="text-gray-400 text-sm">Article image placeholder</span>
          </div>

          {/* Article body */}
          <div className="mt-6 prose prose-sm max-w-none text-gray-700 leading-relaxed">
            <MarkdownRenderer content={article.content} />
          </div>

          <Link
            to="/tools/articles"
            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-8"
          >
            <ArrowLeft size={16} /> Back to all articles
          </Link>
        </article>

        {/* Sidebar */}
        <aside className="w-full lg:w-80 shrink-0 space-y-6">
          {/* Subscribe card */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Sign up and stay updated</h3>
            <p className="text-xs text-gray-500 mb-3">
              Get the latest property insights from industry experts and real estate guides in Malaysia.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Email"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
                Subscribe
              </button>
            </div>
          </div>

          {/* Most Popular */}
          {relatedArticles.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Related Articles</h3>
              <div className="space-y-3">
                {relatedArticles.map((a, i) => (
                  <Link
                    key={a.id}
                    to={`/tools/articles/${a.id}`}
                    className="flex gap-3 group"
                  >
                    <span className="text-blue-600 font-bold text-sm mt-0.5">{i + 1}</span>
                    <span className="text-sm text-gray-700 group-hover:text-blue-700 transition-colors line-clamp-2">
                      {a.title}
                    </span>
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
