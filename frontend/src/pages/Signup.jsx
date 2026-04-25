import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Eye, EyeOff, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth, ROLES } from "../share/AuthContext";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: ROLES.MEMBER });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }
    const result = signup(form.name, form.email, form.password, form.role);
    if (result.success) { navigate("/"); } else { setError(result.error); }
  };

  const inputClass = "w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all";

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.25) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.2) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(79,70,229,0.15) 0%, transparent 50%), linear-gradient(135deg, #0f0a2e 0%, #1a1145 50%, #0d0b2e 100%)",
        }} />
        <div className="absolute w-[500px] h-[500px] rounded-full -top-[10%] -right-[5%] bg-gradient-to-br from-violet-600/25 to-indigo-600/25 blur-3xl animate-pulse" />
        <div className="absolute w-[400px] h-[400px] rounded-full -bottom-[10%] -left-[5%] bg-gradient-to-br from-indigo-600/20 to-blue-600/20 blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10 py-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
            className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(59,130,246,0.4)] border border-white/20">
            <Zap size={30} className="text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Join MTsssss</h1>
          <p className="text-white/50 mt-2">Create your team account</p>
        </div>

        {/* Signup Card */}
        <div className="glass-medium rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-100 text-red-700 text-sm px-4 py-3 rounded-xl font-medium border border-red-200">{error}</div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} placeholder="Your full name" className={inputClass} />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} />
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-1.5">Role</label>
              <select id="role" name="role" value={form.role} onChange={handleChange} className={inputClass}>
                <option value={ROLES.MEMBER}>Team Member</option>
                <option value={ROLES.ADMIN}>Admin</option>
              </select>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required value={form.password} onChange={handleChange}
                  placeholder="Min 6 characters" className={`${inputClass} pr-10`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange}
                placeholder="Repeat your password" className={inputClass} />
            </div>

            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/25 cursor-pointer mt-2">
              <UserPlus size={18} /> Create Account
            </motion.button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
