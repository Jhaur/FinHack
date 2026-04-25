import { Link } from "react-router-dom";
import { Users, Building2, FileText, Calendar, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useContent } from "../share/ContentContext";
import { properties } from "../data/mockData";

const CATEGORY_MAP = {
  guideArticles: { label: "Guide", color: "bg-green-50 text-green-700", path: "/guides" },
  insightArticles: { label: "Insight", color: "bg-purple-50 text-purple-700", path: "/insights" },
  newsArticles: { label: "News", color: "bg-red-50 text-red-700", path: "/news" },
  articles: { label: "Article", color: "bg-blue-50 text-blue-700", path: "/tools/articles" },
  financingArticles: { label: "Financing", color: "bg-amber-50 text-amber-700", path: "/tools/financing" },
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 350, damping: 25 } }
};

export default function AdminDashboard() {
  const { articles, financingArticles, guideArticles, insightArticles, newsArticles, events } = useContent();

  const collections = { articles, financingArticles, guideArticles, insightArticles, newsArticles };
  const totalArticles = Object.values(collections).reduce((sum, c) => sum + c.length, 0);
  const totalProperties = properties.length;
  const upcomingEvents = events.filter((e) => new Date(e.date) >= new Date()).length;

  // Gather all articles with their collection key, sort by date desc, take 5
  const allArticles = Object.entries(collections).flatMap(([key, list]) =>
    list.map((a) => ({ ...a, _collection: key }))
  );
  allArticles.sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentArticles = allArticles.slice(0, 5);

  const stats = [
    { label: "Total Users", value: 15, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Properties", value: totalProperties, icon: Building2, color: "text-emerald-600 bg-emerald-50" },
    { label: "Total Articles", value: totalArticles, icon: FileText, color: "text-violet-600 bg-violet-50" },
    { label: "Upcoming Events", value: upcomingEvents, icon: Calendar, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>
          <p className="text-white/50 mt-1">Platform overview and quick actions.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/admin/content" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 shadow-blue-500/20 shadow-lg hover:shadow-blue-500/40 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all">
              <FileText size={16} /> Manage Content
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/manage-users" className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-violet-500 shadow-violet-500/20 shadow-lg hover:shadow-violet-500/40 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all">
              <Users size={16} /> Manage Users
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
        {stats.map((s) => (
          <motion.div 
            key={s.label}
            variants={itemVariants}
            whileHover={{ y: -6, scale: 1.02 }}
            className="group relative glass-medium rounded-2xl p-6 flex flex-col gap-4 overflow-hidden cursor-pointer transition-all duration-300"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent mix-blend-overlay pointer-events-none"></div>
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
            
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${s.color}`}>
              <s.icon size={22} className="opacity-90" />
            </div>
            <div>
              <p className="text-3xl font-extrabold text-gray-900 tracking-tight">{s.value}</p>
              <p className="text-xs font-semibold text-gray-500 mt-1 uppercase tracking-wider">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Two Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
        {/* Recent Content */}
        <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
          <h2 className="text-lg font-bold text-gray-900 mb-5 tracking-tight">Recent Content</h2>
          <div className="space-y-3">
            {recentArticles.map((a, i) => {
              const cat = CATEGORY_MAP[a._collection];
              const detailPath = a._collection === "articles" ? `/tools/articles/${a.id}`
                : a._collection === "financingArticles" ? `/tools/financing/${a.id}`
                : a._collection === "guideArticles" ? `/guides/${a.id}`
                : a._collection === "insightArticles" ? `/insights/${a.id}`
                : `/news/${a.id}`;
              return (
                <motion.div key={`${a._collection}-${a.id}`} initial={{opacity: 0, x: -10}} animate={{opacity: 1, x: 0}} transition={{delay: i * 0.1}}>
                  <Link to={detailPath}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-blue-50/80 transition-colors group">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">{a.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${cat.color}`}>{cat.label}</span>
                        <span className="text-xs text-gray-500">{a.date}</span>
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 shrink-0 transition-all" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* User Overview */}
        <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute left-0 bottom-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
          <h2 className="text-lg font-bold text-gray-900 mb-5 tracking-tight">User Overview</h2>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { label: "Active Users", value: 13, color: "text-green-700 bg-green-50" },
              { label: "Suspended Users", value: 2, color: "text-red-700 bg-red-50" },
              { label: "Agents", value: 7, color: "text-amber-700 bg-amber-50" },
              { label: "Buyers", value: 5, color: "text-blue-700 bg-blue-50" },
            ].map((item, i) => (
              <motion.div 
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                key={item.label} 
                className={`rounded-lg p-3 cursor-pointer ${item.color.split(" ")[1]}`}
              >
                <p className={`text-xl font-bold ${item.color.split(" ")[0]}`}>{item.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
              </motion.div>
            ))}
          </div>
          <div className="space-y-2">
            <Link to="/manage-users" className="flex items-center justify-between p-3 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium text-blue-600 group">
              Manage Users <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/admin/content" className="flex items-center justify-between p-3 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium text-blue-600 group">
              Content Management <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </div>


    </motion.div>
  );
}
