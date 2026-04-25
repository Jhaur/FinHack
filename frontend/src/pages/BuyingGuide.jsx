import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, Pencil, Trash2, X } from "lucide-react";
import { mockBuyingGuide } from "../data/mockData";
import { useContent } from "../share/ContentContext";
import { useAuth } from "../share/AuthContext";
import ContentEditor from "../components/ContentEditor";

export default function BuyingGuide() {
  const [expandedSection, setExpandedSection] = useState(1);
  const { buyingGuide, addBuyingGuideSection, updateBuyingGuideSection, deleteBuyingGuideSection } = useContent();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggle = (id) => setExpandedSection(expandedSection === id ? null : id);

  const handleSubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      heading: f.elements["f-heading"].value.trim(),
      content: f.elements["f-content"].value.trim(),
    };
    if (modal === "create") addBuyingGuideSection(data);
    else updateBuyingGuideSection(selectedItem.id, data);
    setModal(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-white/50 mb-3">
          <span>Home</span><span>/</span><span>Guides</span><span>/</span>
          <span className="text-white font-medium">Buying Guide</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{mockBuyingGuide.title}</h1>
            <p className="text-sm text-white/50 mt-1">Last updated: {mockBuyingGuide.lastUpdated}</p>
          </div>
          {isAdmin && (
            <button onClick={() => { setSelectedItem(null); setModal("create"); }}
              className="inline-flex items-center gap-1.5 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer shrink-0">
              <Plus size={15} /> Add Section
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {buyingGuide.map((section) => (
          <div key={section.id} className="glass-medium rounded-xl overflow-hidden relative">
            <button onClick={() => toggle(section.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer hover:bg-gray-50 transition-colors">
              <h2 className="text-sm font-semibold text-gray-900 pr-16">{section.heading}</h2>
              {expandedSection === section.id
                ? <ChevronUp size={18} className="text-gray-400 shrink-0" />
                : <ChevronDown size={18} className="text-gray-400 shrink-0" />}
            </button>
            {expandedSection === section.id && (
              <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed whitespace-pre-line border-t border-gray-200 pt-3">
                {section.content}
              </div>
            )}
            {isAdmin && (
              <div className="absolute top-3 right-12 flex gap-1">
                <button onClick={(e) => { e.stopPropagation(); setSelectedItem(section); setModal("edit"); }}
                  className="p-1.5 hover:bg-blue-50 text-gray-400 hover:text-blue-600 rounded-lg transition-colors cursor-pointer" aria-label="Edit"><Pencil size={14} /></button>
                <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(section); }}
                  className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer" aria-label="Delete"><Trash2 size={14} /></button>
              </div>
            )}
          </div>
        ))}
      </div>

      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="glass-heavy rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">{modal === "create" ? "Add Section" : "Edit Section"}</h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="f-heading" className="block text-sm font-medium text-gray-700 mb-1">Heading</label>
                <input id="f-heading" type="text" defaultValue={selectedItem?.heading || ""}
                  className="w-full border border-gray-200 bg-white/60 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2.5 glass-light rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white rounded-lg text-sm font-medium cursor-pointer">{modal === "create" ? "Create" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="glass-heavy rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={22} className="text-red-400" /></div>
            <h2 className="text-lg font-semibold text-gray-900">Delete Section</h2>
            <p className="text-sm text-gray-500 mt-2">Delete <span className="font-medium text-gray-700">{deleteTarget.heading}</span>?</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 glass-light rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer">Cancel</button>
              <button onClick={() => { deleteBuyingGuideSection(deleteTarget.id); setDeleteTarget(null); }} className="flex-1 py-2.5 bg-red-600/80 backdrop-blur-sm hover:bg-red-600/95 text-white rounded-lg text-sm font-medium cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
