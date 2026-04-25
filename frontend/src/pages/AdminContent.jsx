import { useState, useCallback, useEffect } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { useContent } from "../share/ContentContext";
import Toast from "../components/Toast";
import { CATEGORY_OPTIONS, READ_TIME_OPTIONS } from "../share/formConstants";
import TagMultiSelect from "../components/TagMultiSelect";
import ImageUpload from "../components/ImageUpload";
import ContentEditor from "../components/ContentEditor";

const TABS = [
  { key: "buyingGuide", label: "Buying Guide" },
  { key: "articles", label: "Buying Articles" },
  { key: "financingArticles", label: "Financing" },
  { key: "guideArticles", label: "Guides" },
  { key: "insightArticles", label: "Insights" },
  { key: "newsArticles", label: "News" },
  { key: "events", label: "Events" },
  { key: "announcements", label: "Announcements" },
];

const ARTICLE_COLLECTIONS = ["articles", "financingArticles", "guideArticles", "insightArticles", "newsArticles"];

export default function AdminContent() {
  const content = useContent();
  const [activeTab, setActiveTab] = useState("buyingGuide");
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [selectedTags, setSelectedTags] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);

  const showToast = useCallback((message, type = "success") => setToast({ message, type }), []);
  const clearToast = useCallback(() => setToast({ message: "", type: "success" }), []);

  useEffect(() => {
    if (modal === "edit" && selectedItem) {
      setSelectedTags(selectedItem.tags || []);
      setImagePreview(selectedItem.image || null);
    } else if (modal === "create") {
      setSelectedTags([]);
      setImagePreview(null);
    }
  }, [modal, selectedItem]);

  const getData = () => {
    if (activeTab === "buyingGuide") return content.buyingGuide;
    if (activeTab === "events") return content.events;
    if (activeTab === "announcements") return content.announcements;
    return content[activeTab] || [];
  };

  const isArticle = ARTICLE_COLLECTIONS.includes(activeTab);
  const categoryOptions = CATEGORY_OPTIONS[activeTab] || [];

  const handleCreate = (e) => {
    e.preventDefault();
    const form = e.target;
    if (activeTab === "buyingGuide") {
      content.addBuyingGuideSection({
        heading: form.elements["f-heading"].value.trim(),
        content: form.elements["f-content"].value.trim(),
      });
      showToast("Section created.");
    } else if (activeTab === "events") {
      content.addEvent({
        title: form.elements["f-title"].value.trim(),
        description: form.elements["f-description"].value.trim(),
        date: form.elements["f-date"].value,
        time: form.elements["f-time"].value.trim(),
        location: form.elements["f-location"].value.trim(),
        type: form.elements["f-type"].value,
        registrationUrl: "#",
        image: imagePreview,
      });
      showToast("Event created.");
    } else if (activeTab === "announcements") {
      content.addAnnouncement({
        title: form.elements["f-title"].value.trim(),
        content: form.elements["f-content"].value.trim(),
        date: form.elements["f-date"].value,
        priority: form.elements["f-priority"].value,
      });
      showToast("Announcement created.");
    } else {
      content.addArticle(activeTab, {
        title: form.elements["f-title"].value.trim(),
        summary: form.elements["f-summary"].value.trim(),
        content: form.elements["f-content"].value.trim(),
        author: form.elements["f-author"].value.trim(),
        category: form.elements["f-category"]?.value || "",
        readTime: form.elements["f-readtime"]?.value || "5 min read",
        tags: selectedTags,
        image: imagePreview,
      });
      showToast("Article created.");
    }
    setModal(null);
  };

  const handleEdit = (e) => {
    e.preventDefault();
    const form = e.target;
    if (activeTab === "buyingGuide") {
      content.updateBuyingGuideSection(selectedItem.id, {
        heading: form.elements["f-heading"].value.trim(),
        content: form.elements["f-content"].value.trim(),
      });
      showToast("Section updated.");
    } else if (activeTab === "events") {
      content.updateEvent(selectedItem.id, {
        title: form.elements["f-title"].value.trim(),
        description: form.elements["f-description"].value.trim(),
        date: form.elements["f-date"].value,
        time: form.elements["f-time"].value.trim(),
        location: form.elements["f-location"].value.trim(),
        type: form.elements["f-type"].value,
        image: imagePreview,
      });
      showToast("Event updated.");
    } else if (activeTab === "announcements") {
      content.updateAnnouncement(selectedItem.id, {
        title: form.elements["f-title"].value.trim(),
        content: form.elements["f-content"].value.trim(),
        date: form.elements["f-date"].value,
        priority: form.elements["f-priority"].value,
      });
      showToast("Announcement updated.");
    } else {
      content.updateArticle(activeTab, selectedItem.id, {
        title: form.elements["f-title"].value.trim(),
        summary: form.elements["f-summary"].value.trim(),
        content: form.elements["f-content"].value.trim(),
        author: form.elements["f-author"].value.trim(),
        category: form.elements["f-category"]?.value || "",
        readTime: form.elements["f-readtime"]?.value || "5 min read",
        tags: selectedTags,
        image: imagePreview,
      });
      showToast("Article updated.");
    }
    setModal(null);
  };

  const handleDelete = () => {
    if (activeTab === "buyingGuide") {
      content.deleteBuyingGuideSection(selectedItem.id);
    } else if (activeTab === "events") {
      content.deleteEvent(selectedItem.id);
    } else if (activeTab === "announcements") {
      content.deleteAnnouncement(selectedItem.id);
    } else {
      content.deleteArticle(activeTab, selectedItem.id);
    }
    showToast("Item deleted.", "warning");
    setModal(null);
  };

  const data = getData();

  return (
    <div className="space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Content Management</h1>
          <p className="text-white/50 mt-1">Manage all content pages on the platform.</p>
        </div>
        <button
          onClick={() => { setSelectedItem(null); setModal("create"); }}
          className="inline-flex items-center gap-2 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} /> Create New
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-white/20 overflow-x-auto">
        <div className="flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? "border-indigo-400 text-white"
                  : "border-transparent text-white/50 hover:text-white/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-medium rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">
                  {activeTab === "buyingGuide" ? "Heading" : "Title"}
                </th>
                {activeTab !== "buyingGuide" && (
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Date</th>
                )}
                {isArticle && (
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Category</th>
                )}
                {activeTab === "announcements" && (
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Priority</th>
                )}
                <th className="text-right px-5 py-3 font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-gray-900 line-clamp-1">
                      {item.heading || item.title}
                    </p>
                  </td>
                  {activeTab !== "buyingGuide" && (
                    <td className="px-5 py-3.5 text-gray-500">{item.date}</td>
                  )}
                  {isArticle && (
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                        {item.category || "—"}
                      </span>
                    </td>
                  )}
                  {activeTab === "announcements" && (
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        item.priority === "high" ? "text-red-600 bg-red-50" : "text-gray-600 bg-gray-100"
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                  )}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setSelectedItem(item); setModal("edit"); }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        aria-label="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => { setSelectedItem(item); setModal("delete"); }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && (
          <p className="text-center text-gray-400 py-8">No items yet.</p>
        )}
      </div>

      {/* Create / Edit Modal */}
      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                {modal === "create" ? "Create" : "Edit"} {TABS.find((t) => t.key === activeTab)?.label}
              </h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={modal === "create" ? handleCreate : handleEdit} className="space-y-4">
              {activeTab === "buyingGuide" ? (
                <>
                  <Field id="f-heading" label="Heading" defaultValue={selectedItem?.heading} />
                  <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
                </>
              ) : activeTab === "events" ? (
                <>
                  <Field id="f-title" label="Title" defaultValue={selectedItem?.title} />
                  <ContentEditor id="f-description" label="Description" defaultValue={selectedItem?.description} />
                  <Field id="f-date" label="Date" type="date" defaultValue={selectedItem?.date} />
                  <Field id="f-time" label="Time" defaultValue={selectedItem?.time} placeholder="e.g. 10:00 AM - 6:00 PM" />
                  <Field id="f-location" label="Location" defaultValue={selectedItem?.location} />
                  <div>
                    <label htmlFor="f-type" className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select id="f-type" defaultValue={selectedItem?.type || "self-hosted"} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="self-hosted">Self-hosted</option>
                      <option value="collaboration">Collaboration</option>
                    </select>
                  </div>
                  <ImageUpload imagePreview={imagePreview} setImagePreview={setImagePreview} />
                </>
              ) : activeTab === "announcements" ? (
                <>
                  <Field id="f-title" label="Title" defaultValue={selectedItem?.title} />
                  <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
                  <Field id="f-date" label="Date" type="date" defaultValue={selectedItem?.date} />
                  <div>
                    <label htmlFor="f-priority" className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select id="f-priority" defaultValue={selectedItem?.priority || "normal"} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <Field id="f-title" label="Title" defaultValue={selectedItem?.title} />
                  <Field id="f-summary" label="Summary" defaultValue={selectedItem?.summary} />
                  <ContentEditor id="f-content" label="Content" defaultValue={selectedItem?.content} />
                  <Field id="f-author" label="Author" defaultValue={selectedItem?.author} />
                  <div>
                    <label htmlFor="f-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select id="f-category" defaultValue={selectedItem?.category || ""} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select category...</option>
                      {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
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
                </>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2.5 glass-light rounded-lg text-sm font-medium text-white/70 hover:bg-white/20 transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                  {modal === "create" ? "Create" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {modal === "delete" && selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Delete Item</h2>
            <p className="text-sm text-gray-500 mt-2">
              Are you sure you want to delete <span className="font-medium text-gray-700">{selectedItem.heading || selectedItem.title}</span>?
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 glass-light rounded-lg text-sm font-medium text-white/70 hover:bg-white/20 transition-colors cursor-pointer">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600/80 backdrop-blur-sm hover:bg-red-600/95 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ id, label, defaultValue, type = "text", placeholder }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input id={id} type={type} defaultValue={defaultValue || ""} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
    </div>
  );
}

function TextArea({ id, label, defaultValue }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <textarea id={id} rows={5} defaultValue={defaultValue || ""}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y" />
    </div>
  );
}
