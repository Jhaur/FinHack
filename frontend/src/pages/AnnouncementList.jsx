import { Link } from "react-router-dom";
import { useContent } from "../share/ContentContext";

export default function AnnouncementList() {
  const { announcements } = useContent();
  const sorted = [...(announcements || [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold text-white">Announcements</h1>

      {sorted.length === 0 && (
        <p className="text-sm text-gray-400 italic">No announcements at this time.</p>
      )}

      <div className="space-y-4">
        {sorted.map((a) => (
          <div
            key={a.id}
            className="glass-medium rounded-xl p-5 hover:border-blue-300/50 transition-colors"
          >
            <div className="flex items-start gap-2">
              {a.priority === "high" && (
                <span className="mt-1.5 w-2 h-2 rounded-full bg-red-500 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold text-gray-900">{a.title}</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-500">{a.date}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      a.priority === "high"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {a.priority === "high" ? "High Priority" : "Normal"}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                  {a.content.length > 200 ? a.content.slice(0, 200) + "..." : a.content}
                </p>
                <Link
                  to={`/agent/announcements/${a.id}`}
                  className="inline-block mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Read More &gt;
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
