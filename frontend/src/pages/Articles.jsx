import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Clock, User, Plus, Pencil, Trash2, X } from "lucide-react";
import { useContent } from "../share/ContentContext";
import { useAuth } from "../share/AuthContext";
import { CATEGORY_OPTIONS, READ_TIME_OPTIONS } from "../share/formConstants";
import TagMultiSelect from "../components/TagMultiSelect";
import ImageUpload from "../components/ImageUpload";
import ContentEditor from "../components/ContentEditor";

export default function Articles() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { articles, addArticle, updateArticle, deleteArticle } = useContent();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);

  const CATEGORIES = ["All", ...new Set(articles.map((a) => a.category))];

  useEffect(() => {
    if (modal === "edit" && selectedItem) {
      setSelectedTags(selectedItem.tags || []);
      setImagePreview(selectedItem.image || null);
    } else if (modal === "create") {
      setSelectedTags([]);
      setImagePreview(null);
    }
  }, [modal, selectedItem]);

  const filtered = articles.filter((article) => {
    const matchesSearch =
      !search.trim() ||
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "All" || article.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      title: f.elements["f-title"].value.trim(),
      summary: f.elements["f-summary"].value.trim(),
      content: f.elements["f-content"].value.trim(),
      author: f.elements["f-author"].value.trim(),
      category: f.elements["f-category"].value,
      readTime: f.elements["f-readtime"].value,
      tags: selectedTags,
      image: imagePreview,
    };
    if (modal === "create") addArticle("articles", data);
    else updateArticle("articles", selectedItem.id, data);
    setModal(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-sm text-white/50 mb-1">
        <span>Home</span><span>/</span>
        <span className="text-white font-medium">Buying Articles</span>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Property Articles & Insights</h1>
        {isAdmin && (
          <button onClick={() => { setSelectedItem(null); setModal("create"); }}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer">
            <Plus size={15} /> Add New
          </button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Search articles..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 glass-medium rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeCategory === cat ? "bg-blue-600 text-white" : "glass-light text-gray-600 hover:bg-gray-50"
            }`}>{cat}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((article) => (
          <div key={article.id} className="glass-medium rounded-xl overflow-hidden hover:shadow-xl hover:shadow-black/15 transition-shadow group relative">
            <Link to={`/tools/articles/${article.id}`}>
              <div className="aspect-[16/9] bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                {article.image ? (
                  <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-400 text-sm">Image placeholder</span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{article.category}</span>
                  <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={12} /> {article.readTime}</span>
                </div>
                <h2 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">{article.title}</h2>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{article.summary}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                  <User size={12} /> {article.author}<span className="mx-1">·</span>{article.date}
                </div>
              </div>
            </Link>
            {isAdmin && (
              <div className="absolute top-2 right-2 flex gap-1">
                <button onClick={() => { setSelectedItem(article); setModal("edit"); }}
                  className="p-1.5 bg-white/90 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Edit"><Pencil size={14} /></button>
                <button onClick={() => setDeleteTarget(article)}
                  className="p-1.5 bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Delete"><Trash2 size={14} /></button>
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && <p className="text-center text-gray-400 py-10">No articles found.</p>}

      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">{modal === "create" ? "Add Article" : "Edit Article"}</h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Inp id="f-title" label="Title" defaultValue={selectedItem?.title} />
              <Inp id="f-summary" label="Summary" defaultValue={selectedItem?.summary} />
              <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
              <Inp id="f-author" label="Author" defaultValue={selectedItem?.author} />
              <div>
                <label htmlFor="f-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select id="f-category" defaultValue={selectedItem?.category || ""} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select category...</option>
                  {CATEGORY_OPTIONS.articles.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-readtime" className="block text-sm font-medium text-gray-700 mb-1">Read Time</label>
                <select id="f-readtime" defaultValue={selectedItem?.readTime || "5 min read"} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {READ_TIME_OPTIONS.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
                </select>
              </div>
              <TagMultiSelect selectedTags={selectedTags} setSelectedTags={setSelectedTags} />
              <ImageUpload imagePreview={imagePreview} setImagePreview={setImagePreview} />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer">{modal === "create" ? "Create" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={22} className="text-red-500" /></div>
            <h2 className="text-lg font-semibold text-gray-900">Delete Article</h2>
            <p className="text-sm text-gray-500 mt-2">Delete <span className="font-medium text-gray-700">{deleteTarget.title}</span>?</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer">Cancel</button>
              <button onClick={() => { deleteArticle("articles", deleteTarget.id); setDeleteTarget(null); }} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Inp({ id, label, defaultValue, placeholder, type = "text" }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input id={id} type={type} defaultValue={defaultValue || ""} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  );
}