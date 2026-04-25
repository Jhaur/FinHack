import { useParams, Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useContent } from "../share/ContentContext";
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function AnnouncementDetail() {
  const { id } = useParams();
  const { announcements } = useContent();
  const announcement = announcements?.find((a) => String(a.id) === id);

  if (!announcement) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400">Announcement not found.</p>
        <Link to="/agent/dashboard" className="text-blue-600 text-sm mt-2 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-white/60">
        <Link to="/agent/dashboard" className="hover:text-white transition-colors">Home</Link>
        <ChevronRight size={14} />
        <Link to="/agent/announcements" className="hover:text-white transition-colors">Announcements</Link>
        <ChevronRight size={14} />
        <span className="text-white font-medium truncate max-w-[200px]">{announcement.title}</span>
      </nav>

      {/* Article */}
      <article className="glass-medium rounded-xl p-6 space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">{announcement.title}</h1>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{announcement.date}</span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              announcement.priority === "high"
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {announcement.priority === "high" ? "High Priority" : "Normal"}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <MarkdownRenderer content={announcement.content} />
        </div>
      </article>

      <Link
        to="/agent/dashboard"
        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        ← Back to Dashboard
      </Link>
    </div>
  );
}
