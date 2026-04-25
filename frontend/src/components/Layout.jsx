import { useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, LogOut, Settings, HelpCircle, ChevronDown, LayoutDashboard, Lightbulb, Cloud, FileText, BarChart3, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth, ROLES } from "../share/AuthContext";
import Sidebar from "./Sidebar";
import ChatWidget from "./ChatWidget";

const NAV_LINKS = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Ideas", to: "/ideas" },
  { label: "Architecture", to: "/architecture" },
  { label: "Notes", to: "/notes" },
  { label: "Insights", to: "/insights" },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage = ["/login", "/signup"].includes(location.pathname);
  if (isAuthPage) return <>{children}</>;

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate("/login");
  };

  const roleLabel = {
    [ROLES.ADMIN]: { text: "Admin", color: "bg-red-50 text-red-700" },
    [ROLES.MEMBER]: { text: "Member", color: "bg-blue-50 text-blue-700" },
  };

  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 20% 50%, var(--glass-gradient-3) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, var(--glass-gradient-2) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, var(--glass-gradient-1) 0%, transparent 50%), var(--glass-gradient-4)',
          }}
        />
        <div className="absolute w-[600px] h-[600px] rounded-full orb-1 -top-[10%] -left-[5%] bg-gradient-to-br from-indigo-600/30 to-violet-600/30" />
        <div className="absolute w-[500px] h-[500px] rounded-full orb-2 -bottom-[10%] -right-[5%] bg-gradient-to-br from-violet-600/25 to-blue-600/25" />
        <div className="absolute w-[400px] h-[400px] rounded-full orb-3 hidden md:block top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-indigo-600/20 to-slate-600/20" />
      </div>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 300, damping: 25 }}
        className="bg-slate-900/70 backdrop-blur-2xl border-b border-white/10 text-white sticky top-0 z-50 shadow-md relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Left: Hamburger + Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer md:hidden"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
              <Link to="/" className="flex items-center gap-2 group">
                <motion.div
                  whileHover={{ rotate: 15, scale: 1.05 }}
                  className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-yellow-400 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)] border border-white/20 transition-all"
                >
                  <span className="text-white font-bold text-sm tracking-tighter">MT</span>
                </motion.div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-yellow-300 hidden sm:block tracking-tight">MTsssss</span>
              </Link>
            </div>

            {/* Center: Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? "text-white bg-white/15"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label="User menu"
                  >
                    <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">{user.name.charAt(0)}</span>
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-white/90 max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown size={14} className="text-white/60" />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-56 rounded-xl shadow-lg backdrop-blur-2xl bg-slate-900/95 border border-white/15 z-50 py-2"
                        >
                          <div className="px-4 py-2 border-b border-white/10">
                            <p className="text-sm font-medium text-white truncate">{user.name}</p>
                            <p className="text-xs text-white/60 truncate">{user.email}</p>
                            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1.5 ${roleLabel[user.role]?.color}`}>
                              {roleLabel[user.role]?.text}
                            </span>
                          </div>
                          <Link to="/settings" onClick={() => setUserMenuOpen(false)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 transition-colors">
                            <Settings size={16} /> Settings
                          </Link>
                          <Link to="/help" onClick={() => setUserMenuOpen(false)} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 transition-colors">
                            <HelpCircle size={16} /> Help & Resources
                          </Link>
                          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer">
                            <LogOut size={16} /> Sign out
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link to="/login" className="text-sm font-medium text-white hover:text-white/80">Sign in</Link>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      <main className="relative z-10 min-h-[calc(100vh-4rem)] max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <ChatWidget />
    </div>
  );
}
