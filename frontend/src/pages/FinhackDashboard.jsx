import { Link } from "react-router-dom";
import { Brain, Shield, Zap, Cloud, Target, Users, Lightbulb, BarChart3, ArrowRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../share/AuthContext";

const FOCUS_AREAS = [
  {
    title: "Financial Inclusion",
    description: "Empower underserved users including unbanked and low-income communities",
    icon: Users,
    color: "text-emerald-600 bg-emerald-50",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    title: "Security & Fraud",
    description: "Proactively detect scams and fraud with intelligent systems",
    icon: Shield,
    color: "text-red-600 bg-red-50",
    gradient: "from-red-500 to-orange-500",
  },
  {
    title: "Innovation",
    description: "AI-powered products for transparent payments, compliance, and real-time insights",
    icon: Zap,
    color: "text-blue-600 bg-blue-50",
    gradient: "from-blue-500 to-indigo-500",
  },
];

const JUDGING_CRITERIA = [
  { title: "AI & Intelligent Systems", description: "Meaningful AI integration", icon: Brain, weight: "High" },
  { title: "Technical Implementation", description: "Scalability, robustness, security", icon: Zap, weight: "High" },
  { title: "Multi-Cloud Usage", description: "2+ cloud platforms used purposefully", icon: Cloud, weight: "High" },
  { title: "Impact & Feasibility", description: "Real-world relevance & adoption potential", icon: Target, weight: "Medium" },
  { title: "Presentation & Teamwork", description: "Demo clarity, docs, teamwork", icon: Users, weight: "Medium" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 350, damping: 25 } },
};

export default function FinhackDashboard() {
  const { user } = useAuth();

  return (
    <motion.div className="space-y-6" variants={containerVariants} initial="hidden" animate="show">
      {/* Hero Banner */}
      <motion.div variants={itemVariants} className="bg-gradient-to-r from-blue-700/90 via-indigo-600/90 to-yellow-500/80 backdrop-blur-sm rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-yellow-400/20 rounded-full blur-3xl" />
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl font-extrabold tracking-tight">TNG Digital FINHACK 2026</span>
          </div>
          <p className="text-blue-100 text-lg mt-1">Team <span className="font-bold text-yellow-300">MTsssss</span> — Dashboard</p>
          <p className="text-blue-200/80 text-sm mt-2">Welcome back, {user?.name}. Let's build something amazing.</p>
        </div>
      </motion.div>

      {/* Focus Areas */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-bold text-white mb-4">Focus Areas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FOCUS_AREAS.map((area) => (
            <motion.div
              key={area.title}
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-medium rounded-2xl p-6 relative overflow-hidden group cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${area.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${area.color} mb-4`}>
                <area.icon size={24} />
              </div>
              <h3 className="text-base font-bold text-gray-900">{area.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{area.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Judging Criteria + Project Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Judging Criteria */}
        <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 size={20} className="text-indigo-600" /> Judging Criteria
          </h2>
          <div className="space-y-3">
            {JUDGING_CRITERIA.map((c) => (
              <div key={c.title} className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue-50/50 transition-colors">
                <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
                  <c.icon size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900">{c.title}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.weight === "High" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                      {c.weight}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Project Checklist */}
        <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute left-0 bottom-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Target size={20} className="text-emerald-600" /> Project Checklist
          </h2>
          <div className="space-y-2">
            {[
              { label: "Define problem statement & focus area", status: "pending" },
              { label: "Design system architecture (multi-cloud)", status: "pending" },
              { label: "Integrate AI/ML component", status: "pending" },
              { label: "Build frontend prototype", status: "in-progress" },
              { label: "Implement backend APIs", status: "pending" },
              { label: "Cloud deployment (2+ platforms)", status: "pending" },
              { label: "Prepare demo & pitch deck", status: "pending" },
              { label: "Documentation & README", status: "pending" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50/50 transition-colors">
                {item.status === "done" && <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />}
                {item.status === "in-progress" && <Clock size={18} className="text-amber-500 shrink-0" />}
                {item.status === "pending" && <AlertCircle size={18} className="text-gray-300 shrink-0" />}
                <span className={`text-sm ${item.status === "done" ? "text-gray-400 line-through" : "text-gray-700"}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Links */}
      <motion.div variants={itemVariants} className="glass-medium rounded-3xl p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Lightbulb size={20} className="text-yellow-500" /> Quick Links
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: "Ideas Board", to: "/ideas", desc: "Brainstorm and track feature ideas" },
            { label: "Architecture", to: "/architecture", desc: "System design & cloud services" },
            { label: "Team Notes", to: "/notes", desc: "Shared notes & meeting minutes" },
            { label: "Insights & Research", to: "/insights", desc: "Market research & data" },
            { label: "Help & Resources", to: "/help", desc: "Hackathon rules & resources" },
            { label: "Settings", to: "/settings", desc: "Team & account settings" },
          ].map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="flex items-center justify-between p-4 rounded-xl hover:bg-blue-50/80 transition-colors group border border-gray-100"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{link.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{link.desc}</p>
              </div>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
