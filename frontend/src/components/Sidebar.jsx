import { Link, useLocation } from "react-router-dom";
import { X, LayoutDashboard, Lightbulb, Cloud, FileText, BarChart3, Settings, HelpCircle, ChevronRight } from "lucide-react";
import { useAuth, ROLES } from "../share/AuthContext";

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!open) return null;

  const isActive = (path) => location.pathname === path;

  const sections = [
    {
      title: "Hackathon",
      links: [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/ideas", label: "Ideas Board", icon: Lightbulb },
        { to: "/architecture", label: "Architecture", icon: Cloud },
        { to: "/notes", label: "Team Notes", icon: FileText },
        { to: "/insights", label: "Insights", icon: BarChart3 },
      ],
    },
    {
      title: "Account",
      links: [
        { to: "/settings", label: "Settings", icon: Settings },
        { to: "/help", label: "Help & Resources", icon: HelpCircle },
      ],
    },
  ];

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50 transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-72 glass-heavy backdrop-blur-2xl bg-white/15 z-50 shadow-2xl border-r border-white/20 flex flex-col animate-slide-in-left">
        <div className="bg-gradient-to-r from-blue-700/80 to-yellow-500/80 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">{user?.name?.charAt(0)}</span>
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Team MTsssss</p>
              <p className="text-white/70 text-xs capitalize">{user?.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-white/80 hover:text-white cursor-pointer" aria-label="Close sidebar">
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2" aria-label="Sidebar navigation">
          {sections.map((section, si) => (
            <div key={si}>
              {si > 0 && <hr className="border-white/10 my-1" />}
              <p className="px-5 pt-3 pb-1 text-xs font-semibold text-white/40 uppercase tracking-wider">{section.title}</p>
              {section.links.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={onClose}
                  className={`flex items-center justify-between px-5 py-2.5 text-sm transition-colors ${
                    isActive(to) ? "bg-white/20 text-white font-medium" : "text-white/80 hover:bg-white/10"
                  }`}>
                  <span className="flex items-center gap-3">
                    <Icon size={18} className={isActive(to) ? "text-yellow-300" : "text-white/40"} />
                    {label}
                  </span>
                  <ChevronRight size={14} className="text-white/30" />
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </>
  );
}
