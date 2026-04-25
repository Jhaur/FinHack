import { useState } from "react";
import { Lightbulb, Plus, ThumbsUp, MessageCircle, Tag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const INITIAL_IDEAS = [
  {
    id: 1,
    title: "AI-Powered Fraud Detection for P2P Payments",
    description: "Use ML models to detect anomalous transaction patterns in real-time for TNG eWallet P2P transfers. Leverage AWS SageMaker for model training and GCP BigQuery for analytics.",
    tags: ["Security & Fraud", "AI", "Multi-Cloud"],
    votes: 5,
    comments: 2,
    author: "MT Member",
    date: "2026-04-25",
  },
  {
    id: 2,
    title: "Financial Literacy Chatbot for Underserved Communities",
    description: "Build a multilingual chatbot (BM, English, Mandarin, Tamil) using LLMs to educate unbanked users about digital payments, savings, and micro-loans.",
    tags: ["Financial Inclusion", "AI", "Innovation"],
    votes: 3,
    comments: 1,
    author: "Admin",
    date: "2026-04-25",
  },
];

const TAG_COLORS = {
  "Security & Fraud": "bg-red-50 text-red-700",
  "Financial Inclusion": "bg-emerald-50 text-emerald-700",
  "Innovation": "bg-blue-50 text-blue-700",
  "AI": "bg-purple-50 text-purple-700",
  "Multi-Cloud": "bg-amber-50 text-amber-700",
};

export default function IdeasBoard() {
  const [ideas, setIdeas] = useState(INITIAL_IDEAS);
  const [showForm, setShowForm] = useState(false);
  const [newIdea, setNewIdea] = useState({ title: "", description: "", tags: [] });

  const handleVote = (id) => {
    setIdeas((prev) => prev.map((i) => (i.id === id ? { ...i, votes: i.votes + 1 } : i)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newIdea.title.trim()) return;
    setIdeas((prev) => [
      {
        id: Date.now(),
        ...newIdea,
        votes: 0,
        comments: 0,
        author: "You",
        date: new Date().toISOString().split("T")[0],
      },
      ...prev,
    ]);
    setNewIdea({ title: "", description: "", tags: [] });
    setShowForm(false);
  };

  const toggleTag = (tag) => {
    setNewIdea((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <Lightbulb size={24} className="text-yellow-400" /> Ideas Board
          </h1>
          <p className="text-white/50 mt-1">Brainstorm, vote, and refine hackathon ideas</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg cursor-pointer"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? "Cancel" : "New Idea"}
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="glass-medium rounded-2xl p-6 space-y-4 overflow-hidden"
          >
            <input
              type="text"
              placeholder="Idea title..."
              value={newIdea.title}
              onChange={(e) => setNewIdea((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              placeholder="Describe your idea... How does it address the focus areas? What AI/cloud services would you use?"
              value={newIdea.description}
              onChange={(e) => setNewIdea((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">Tags</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(TAG_COLORS).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                      newIdea.tags.includes(tag) ? TAG_COLORS[tag] + " border-current" : "bg-gray-50 text-gray-400 border-gray-200"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Submit Idea
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {ideas.sort((a, b) => b.votes - a.votes).map((idea) => (
          <motion.div
            key={idea.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-medium rounded-2xl p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start gap-4">
              <button
                onClick={() => handleVote(idea.id)}
                className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
              >
                <ThumbsUp size={20} className="text-blue-600" />
                <span className="text-sm font-bold text-blue-600">{idea.votes}</span>
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-gray-900">{idea.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{idea.description}</p>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  {idea.tags.map((tag) => (
                    <span key={tag} className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${TAG_COLORS[tag] || "bg-gray-50 text-gray-600"}`}>
                      {tag}
                    </span>
                  ))}
                  <span className="text-xs text-gray-400 ml-auto">{idea.author} · {idea.date}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
