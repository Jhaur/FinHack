import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Clock, User, Plus, Pencil, Trash2, X } from "lucide-react";
import { useContent } from "../share/ContentContext";
import { useAuth } from "../share/AuthContext";
import { CATEGORY_OPTIONS, READ_TIME_OPTIONS } from "../share/formConstants";
import TagMultiSelect from "../components/TagMultiSelect";
import ImageUpload from "../components/ImageUpload";
import ContentEditor from "../components/ContentEditor";

const CATEGORIES = [
  "Property Guides",
  "Buying",
  "Selling",
  "Renting",
  "Legal & Tax",
  "Home Finance",
  "Home Improvement",
];

export default function Guides() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Property Guides");
  const { guideArticles, addArticle, updateArticle, deleteArticle } = useContent();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (modal === "edit" && selectedItem) {
      setSelectedTags(selectedItem.tags || []);
      setImagePreview(selectedItem.image || null);
    } else if (modal === "create") {
      setSelectedTags([]);
      setImagePreview(null);
    }
  }, [modal, selectedItem]);

  const filtered = guideArticles.filter((article) => {
    const matchesSearch =
      !search.trim() ||
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "Property Guides" || article.category === activeCategory;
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
    if (modal === "create") addArticle("guideArticles", data);
    else updateArticle("guideArticles", selectedItem.id, data);
    setModal(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-white/20 -mx-4 sm:-mx-6 px-4 sm:px-6">
        <div className="flex gap-1 overflow-x-auto pb-0">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeCategory === cat ? "border-indigo-400 text-white" : "border-transparent text-white/50 hover:text-white/80 hover:border-white/30"
              }`}>{cat}</button>
          ))}
        </div>
      </div>

      <nav className="flex items-center gap-2 text-sm text-white/50">
        <Link to="/properties" className="hover:text-indigo-300">Home</Link>
        <span>/</span>
        <span className="text-white font-medium">Guides Home</span>
      </nav>

      <div className="flex items-center gap-3">
        <div className="relative max-w-md flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search articles..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 glass-medium rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {isAdmin && (
          <button onClick={() => { setSelectedItem(null); setModal("create"); }}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0">
            <Plus size={15} /> Add New
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((article) => (
          <div key={article.id} className="glass-medium rounded-xl overflow-hidden hover:shadow-xl hover:shadow-black/15 transition-shadow group relative">
            <Link to={`/guides/${article.id}`}>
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
                  {article.author?.includes("Sponsored") && (
                    <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">Sponsored</span>
                  )}
                </div>
                <h2 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">{article.title}</h2>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{article.summary}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                  <User size={12} /> {article.author}
                  <span className="mx-1">·</span>
                  <Clock size={12} /> {article.date}
                </div>
              </div>
            </Link>
            {isAdmin && (
              <div className="absolute top-2 right-2 flex gap-1">
                <button onClick={(e) => { e.preventDefault(); setSelectedItem(article); setModal("edit"); }}
                  className="p-1.5 bg-white/90 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Edit">
                  <Pencil size={14} />
                </button>
                <button onClick={(e) => { e.preventDefault(); setDeleteTarget(article); }}
                  className="p-1.5 bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Delete">
                  <Trash2 size={14} />
                </button>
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
              <h2 className="text-lg font-semibold text-gray-900">{modal === "create" ? "Add Guide Article" : "Edit Guide Article"}</h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="f-title" label="Title" defaultValue={selectedItem?.title} />
              <FormField id="f-summary" label="Summary" defaultValue={selectedItem?.summary} />
              <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
              <FormField id="f-author" label="Author" defaultValue={selectedItem?.author} />
              <div>
                <label htmlFor="f-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select id="f-category" defaultValue={selectedItem?.category || ""} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select category...</option>
                  {CATEGORY_OPTIONS.guideArticles.map((c) => <option key={c} value={c}>{c}</option>)}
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
              <button onClick={() => { deleteArticle("guideArticles", deleteTarget.id); setDeleteTarget(null); }} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ id, label, defaultValue, placeholder, type = "text" }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input id={id} type={type} defaultValue={defaultValue || ""} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  );
}

function FormTextArea({ id, label, defaultValue }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <textarea id={id} rows={5} defaultValue={defaultValue || ""}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y" />
    </div>
  );
}