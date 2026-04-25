import { useState } from "react";
import { FileText, Plus, Trash2, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const INITIAL_NOTES = [
  {
    id: 1,
    title: "Kickoff Meeting Notes",
    content: "Discussed focus areas. Team leaning towards Financial Inclusion + AI. Need to finalize by Day 1 end.\n\nAction items:\n- Research TNG eWallet API capabilities\n- Explore AWS Bedrock vs GCP Vertex AI\n- Draft initial architecture diagram",
    updatedAt: "2026-04-25 09:00",
    author: "Admin",
  },
  {
    id: 2,
    title: "Cloud Strategy",
    content: "Must use 2+ cloud platforms. Proposed split:\n- AWS: Core backend (Lambda, DynamoDB, S3, Bedrock)\n- GCP: Analytics & secondary AI (BigQuery, Vertex AI, Cloud Functions)\n\nThis gives us clear separation of concerns and genuine multi-cloud usage.",
    updatedAt: "2026-04-25 10:30",
    author: "MT Member",
  },
];

export default function TeamNotes() {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [activeNote, setActiveNote] = useState(notes[0]?.id || null);
  const [editing, setEditing] = useState(false);

  const active = notes.find((n) => n.id === activeNote);

  const addNote = () => {
    const newNote = {
      id: Date.now(),
      title: "Untitled Note",
      content: "",
      updatedAt: new Date().toLocaleString(),
      author: "You",
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveNote(newNote.id);
    setEditing(true);
  };

  const updateNote = (field, value) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote ? { ...n, [field]: value, updatedAt: new Date().toLocaleString() } : n
      )
    );
  };

  const deleteNote = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeNote === id) setActiveNote(notes.find((n) => n.id !== id)?.id || null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <FileText size={24} className="text-blue-400" /> Team Notes
          </h1>
          <p className="text-white/50 mt-1">Shared notes, meeting minutes, and brainstorms</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addNote}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg cursor-pointer"
        >
          <Plus size={16} /> New Note
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 min-h-[500px]">
        {/* Note List */}
        <div className="glass-medium rounded-2xl p-3 space-y-1 overflow-y-auto max-h-[600px]">
          {notes.map((note) => (
            <button
              key={note.id}
              onClick={() => { setActiveNote(note.id); setEditing(false); }}
              className={`w-full text-left p-3 rounded-xl transition-colors cursor-pointer group ${
                activeNote === note.id ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50"
              }`}
            >
              <p className="text-sm font-semibold text-gray-900 truncate">{note.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <Clock size={12} className="text-gray-400" />
                <span className="text-xs text-gray-400">{note.updatedAt}</span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                className="hidden group-hover:block absolute right-3 top-3 text-gray-400 hover:text-red-500 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </button>
          ))}
          {notes.length === 0 && (
            <p className="text-sm text-gray-400 italic text-center py-8">No notes yet</p>
          )}
        </div>

        {/* Note Editor */}
        <div className="glass-medium rounded-2xl p-6">
          {active ? (
            <div className="space-y-4">
              <input
                type="text"
                value={active.title}
                onChange={(e) => updateNote("title", e.target.value)}
                className="w-full text-xl font-bold text-gray-900 bg-transparent border-none outline-none focus:ring-0"
                placeholder="Note title..."
              />
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>{active.author}</span>
                <span>·</span>
                <span>{active.updatedAt}</span>
              </div>
              <textarea
                value={active.content}
                onChange={(e) => updateNote("content", e.target.value)}
                className="w-full min-h-[400px] text-sm text-gray-700 bg-transparent border-none outline-none focus:ring-0 resize-none leading-relaxed"
                placeholder="Start writing..."
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Select a note or create a new one
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
