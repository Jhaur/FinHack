import { useParams, Link, Navigate } from "react-router-dom";
import { Clock, Tag, Globe, MessageCircle, Link2, Mail } from "lucide-react";
import { useContent } from "../share/ContentContext";
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function GuideDetail() {
  const { id } = useParams();
  const { guideArticles } = useContent();
  const article = guideArticles.find((a) => a.id === Number(id));

  if (!article) return <Navigate to="/guides" replace />;

  const popularArticles = guideArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 5);

  const similarTags = [...new Set(guideArticles.flatMap((a) => a.tags))].slice(0, 8);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-white/50 mb-6 flex-wrap">
        <Link to="/properties" className="hover:text-indigo-300">Home</Link>
        <span>/</span>
        <Link to="/guides" className="hover:text-indigo-300">Guides Home</Link>
        <span>/</span>
        <span className="hover:text-indigo-300">{article.category}</span>
        <span>/</span>
        <span className="text-white font-medium line-clamp-1">{article.title}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main content */}
        <article className="flex-1 min-w-0 glass-medium rounded-2xl p-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{article.title}</h1>

          {/* Author info */}
          <div className="flex items-center gap-3 mt-5">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">{article.author.charAt(0)}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{article.author}</p>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span>Updated: {article.date}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {article.readTime}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {article.tags?.map((tag) => (
              <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>

          {/* Share buttons */}
          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs text-gray-500 mr-1">Share:</span>
            {[Globe, MessageCircle, Link2, Mail].map((Icon, i) => (
              <button
                key={i}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-50 flex items-center justify-center text-gray-500 hover:text-blue-600 transition-colors cursor-pointer"
                aria-label="Share"
              >
                <Icon size={14} />
              </button>
            ))}
          </div>

          {/* Image placeholder */}
          <div className="mt-6 aspect-[16/9] bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center">
            <span className="text-gray-400 text-sm">Article image placeholder</span>
          </div>

          {/* Article body */}
          <div className="mt-6 prose prose-sm max-w-none text-gray-700 leading-relaxed">
            <MarkdownRenderer content={article.content} />
          </div>
        </article>

        {/* Sidebar */}
        <aside className="w-full lg:w-80 shrink-0 space-y-6">
          {/* Subscribe card */}
          <div className="glass-medium rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Sign up and stay updated</h3>
            <p className="text-xs text-gray-500 mb-3">
              Get the latest property insights from industry experts and real estate guides in Malaysia.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Email"
                className="flex-1 border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
                Subscribe
              </button>
            </div>
          </div>

          {/* Follow us */}
          <div className="glass-heavy rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-gray-900 font-medium">Follow us on</span>
            <div className="flex gap-2">
              {[Globe, MessageCircle, Link2].map((Icon, i) => (
                <button
                  key={i}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-100 flex items-center justify-center text-gray-900 transition-colors cursor-pointer"
                  aria-label="Social"
                >
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>

          {/* Most Popular */}
          <div className="glass-medium rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Most Popular Stories</h3>
            <div className="space-y-3">
              {popularArticles.map((a, i) => (
                <Link key={a.id} to={`/guides/${a.id}`} className="flex gap-3 group">
                  <span className="text-blue-600 font-bold text-sm mt-0.5">{i + 1}</span>
                  <span className="text-sm text-gray-700 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {a.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Similar Topics */}
          <div className="glass-medium rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Discover Similar Topics</h3>
            <div className="flex flex-wrap gap-2">
              {similarTags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
