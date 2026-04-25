import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Eye, EyeOff, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../share/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const result = login(email, password);
    if (result.success) {
      navigate("/");
    } else {
      setError(result.error);
    }
  };

  const quickLogin = (em, pw) => {
    setEmail(em);
    setPassword(pw);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* Background matching app theme */}
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.25) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.2) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(79,70,229,0.15) 0%, transparent 50%), linear-gradient(135deg, #0f0a2e 0%, #1a1145 50%, #0d0b2e 100%)",
        }} />
        <div className="absolute w-[500px] h-[500px] rounded-full -top-[10%] -left-[5%] bg-gradient-to-br from-indigo-600/25 to-violet-600/25 blur-3xl animate-pulse" />
        <div className="absolute w-[400px] h-[400px] rounded-full -bottom-[10%] -right-[5%] bg-gradient-to-br from-violet-600/20 to-blue-600/20 blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
            className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(59,130,246,0.4)] border border-white/20"
          >
            <Zap size={30} className="text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tight">MTsssss</h1>
          <p className="text-white/50 mt-2">TNG Digital FINHACK 2026 — Team Dashboard</p>
        </div>

        {/* Login Card */}
        <div className="glass-medium rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-100 text-red-700 text-sm px-4 py-3 rounded-xl font-medium border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                placeholder="you@example.com" />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  placeholder="Enter your password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/25 cursor-pointer">
              <LogIn size={18} /> Sign In
            </motion.button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-semibold">Create one</Link>
          </p>
        </div>

        {/* Demo Accounts */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="mt-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5">
          <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-4 text-center">Demo Accounts</p>
          <div className="space-y-2.5">
            {[
              { role: "Admin", email: "admin@mtsssss.team", pass: "admin123", color: "bg-red-500/20 text-red-300" },
              { role: "Member", email: "member@mtsssss.team", pass: "member123", color: "bg-blue-500/20 text-blue-300" },
            ].map((acc) => (
              <button key={acc.role} onClick={() => quickLogin(acc.email, acc.pass)}
                className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] uppercase tracking-wider ${acc.color} px-2 py-0.5 rounded-md font-bold`}>{acc.role}</span>
                  <span className="text-white/70 text-sm group-hover:text-white transition-colors">{acc.email}</span>
                </div>
                <span className="text-white/30 font-mono text-xs">{acc.pass}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
