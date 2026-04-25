import { useState, useCallback } from "react";
import { HelpCircle, Plus, Send, ChevronDown, ChevronUp, MessageCircle, User } from "lucide-react";
import { useAuth, ROLES } from "../share/AuthContext";
import Toast from "../components/Toast";

const INITIAL_FAQ = [
  { id: 1, question: "How do I search for properties?", author: "PropView Team", role: "admin", date: "2026-03-01", replies: [
    { author: "PropView Team", role: "admin", text: "Use the search bar on the Properties page or click Buy/Rent in the navigation. You can filter by location, price range, property type, bedrooms, and more.", date: "2026-03-01" },
  ]},
  { id: 2, question: "How does the Mortgage Calculator work?", author: "PropView Team", role: "admin", date: "2026-03-01", replies: [
    { author: "PropView Team", role: "admin", text: "Open any property detail page and scroll to the Mortgage Calculator section. Adjust the loan amount, interest rate (default 4.5%), and tenure (default 30 years) to estimate monthly repayments.", date: "2026-03-01" },
  ]},
  { id: 3, question: "How do I contact a property agent?", author: "PropView Team", role: "admin", date: "2026-03-02", replies: [
    { author: "PropView Team", role: "admin", text: "Each property listing has an agent contact card. You can reach agents via WhatsApp, phone call, or email directly from the property detail page.", date: "2026-03-02" },
  ]},
  { id: 4, question: "How do I create a new property listing?", author: "Benson Neoh", role: "seller", date: "2026-03-10", replies: [
    { author: "PropView Team", role: "admin", text: "Go to My Listings and click '+ Create Listing'. You'll go through a 4-step wizard: Location, Details, Media, and Summary.", date: "2026-03-10" },
  ]},
  { id: 5, question: "What is the difference between Freehold and Leasehold?", author: "Ahmad Buyer", role: "buyer", date: "2026-03-15", replies: [
    { author: "PropView Team", role: "admin", text: "Freehold means you own the property and land indefinitely. Leasehold means you have the right to use the property for a fixed period (usually 99 years), after which ownership reverts to the state.", date: "2026-03-15" },
    { author: "Benson Neoh", role: "seller", text: "As an agent, I'd add that leasehold properties are generally 10-20% cheaper than freehold. The lease can usually be extended by applying to the state authority.", date: "2026-03-16" },
  ]},
  { id: 6, question: "How do I spotlight my listing?", author: "Chester Tan", role: "seller", date: "2026-03-18", replies: [
    { author: "PropView Team", role: "admin", text: "Go to My Listings, find the listing you want to promote, and click the 'Spotlight' button. It costs 28 ad credits and gives your listing priority placement for 7 days.", date: "2026-03-18" },
  ]},
  { id: 7, question: "How do I shortlist a property?", author: "Ahmad Buyer", role: "buyer", date: "2026-03-20", replies: [
    { author: "PropView Team", role: "admin", text: "Click the heart icon on any property card, or click the 'Shortlist' button on the property detail page. Your shortlisted properties are saved to your account.", date: "2026-03-20" },
  ]},
];

const ROLE_BADGE = {
  admin: { text: "Admin", color: "bg-red-100 text-red-700" },
  seller: { text: "Agent", color: "bg-amber-100 text-amber-700" },
  buyer: { text: "Buyer", color: "bg-blue-100 text-blue-700" },
};

export default function Help() {
  const { user } = useAuth();
  const [faqs, setFaqs] = useState(INITIAL_FAQ);
  const [expandedId, setExpandedId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [replyTexts, setReplyTexts] = useState({});
  const [toast, setToast] = useState({ message: "", type: "success" });
  const showToast = useCallback((msg, type = "success") => setToast({ message: msg, type }), []);
  const clearToast = useCallback(() => setToast({ message: "", type: "success" }), []);

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) { showToast("Please enter a question.", "error"); return; }
    const newFaq = {
      id: faqs.length + 1,
      question: newQuestion.trim(),
      author: user?.name || "Anonymous",
      role: user?.role || "buyer",
      date: new Date().toISOString().split("T")[0],
      replies: [],
    };
    setFaqs((prev) => [newFaq, ...prev]);
    setNewQuestion("");
    setShowAddForm(false);
    showToast("Your question has been posted!");
  };

  const handleReply = (faqId) => {
    const text = replyTexts[faqId]?.trim();
    if (!text) { showToast("Please type a reply.", "error"); return; }
    setFaqs((prev) => prev.map((f) =>
      f.id === faqId ? { ...f, replies: [...f.replies, {
        author: user?.name || "Anonymous",
        role: user?.role || "buyer",
        text,
        date: new Date().toISOString().split("T")[0],
      }]} : f
    ));
    setReplyTexts((prev) => ({ ...prev, [faqId]: "" }));
    showToast("Reply posted!");
  };

  const inputClass = "w-full border border-gray-200 bg-white/50 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Help & FAQ</h1>
          <p className="text-white/60 mt-1">Ask questions, share answers, and help the community.</p>
        </div>
        {!showAddForm && (
          <button onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0">
            <Plus size={16} /> Ask a Question
          </button>
        )}
      </div>

      {/* Add Question Form */}
      {showAddForm && (
        <div className="glass-medium rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <HelpCircle size={20} className="text-blue-600" /> Ask a Question
            </h2>
            <button onClick={() => setShowAddForm(false)} className="text-sm text-gray-400 hover:text-gray-600 cursor-pointer">Cancel</button>
          </div>
          <form onSubmit={handleAddQuestion} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Your Question</label>
              <textarea value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)} rows={3}
                placeholder="What would you like to know?"
                className={`${inputClass} resize-none`} />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400">Posting as {user?.name || "Anonymous"}</p>
              <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
                <Send size={16} /> Post Question
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FAQ List */}
      <div className="space-y-3">
        {faqs.map((faq) => {
          const isExpanded = expandedId === faq.id;
          const badge = ROLE_BADGE[faq.role] || ROLE_BADGE.buyer;
          return (
            <div key={faq.id} className="glass-medium rounded-xl overflow-hidden">
              {/* Question header */}
              <button onClick={() => setExpandedId(isExpanded ? null : faq.id)}
                className="w-full flex items-start justify-between p-4 text-left hover:bg-blue-50/30 transition-colors cursor-pointer gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{faq.question}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-xs text-gray-500">{faq.author}</span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${badge.color}`}>{badge.text}</span>
                    <span className="text-xs text-gray-400">{faq.date}</span>
                    <span className="text-xs text-gray-400">· {faq.replies.length} {faq.replies.length === 1 ? "reply" : "replies"}</span>
                  </div>
                </div>
                {isExpanded ? <ChevronUp size={16} className="text-gray-400 shrink-0 mt-1" /> : <ChevronDown size={16} className="text-gray-400 shrink-0 mt-1" />}
              </button>

              {/* Replies */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-4 space-y-3">
                  {faq.replies.length === 0 && (
                    <p className="text-sm text-gray-400 italic">No replies yet. Be the first to answer!</p>
                  )}
                  {faq.replies.map((reply, i) => {
                    const rBadge = ROLE_BADGE[reply.role] || ROLE_BADGE.buyer;
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                          <User size={14} className="text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-gray-900">{reply.author}</span>
                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${rBadge.color}`}>{rBadge.text}</span>
                            <span className="text-xs text-gray-400">{reply.date}</span>
                          </div>
                          <p className="text-sm text-gray-700 mt-1">{reply.text}</p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Reply input */}
                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <input type="text"
                      value={replyTexts[faq.id] || ""}
                      onChange={(e) => setReplyTexts((prev) => ({ ...prev, [faq.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleReply(faq.id))}
                      placeholder="Write a reply..."
                      className={`flex-1 ${inputClass}`} />
                    <button onClick={() => handleReply(faq.id)}
                      className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer"
                      aria-label="Send reply">
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {faqs.length === 0 && (
        <div className="text-center py-12">
          <HelpCircle size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400">No questions yet. Be the first to ask!</p>
        </div>
      )}
    </div>
  );
}
