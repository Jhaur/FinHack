import { useState, useCallback } from "react";
import { Headphones, Phone, Mail, MapPin, Send, MessageCircle } from "lucide-react";
import { useAuth } from "../share/AuthContext";
import Toast from "../components/Toast";

const FEEDBACK_CATEGORIES = ["General Feedback", "Bug Report", "Feature Request", "Property Inquiry", "Account Issue", "Other"];

export default function CustomerSupport() {
  const { user } = useAuth();
  const [toast, setToast] = useState({ message: "", type: "success" });
  const showToast = useCallback((msg, type = "success") => setToast({ message: msg, type }), []);
  const clearToast = useCallback(() => setToast({ message: "", type: "success" }), []);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const handleFeedback = (e) => {
    e.preventDefault();
    const f = e.target;
    const category = f.elements["fb-category"].value;
    const message = f.elements["fb-message"].value.trim();
    if (!category || !message) { showToast("Please fill in all fields.", "error"); return; }
    showToast("Thank you for your feedback! Our team will review it shortly.");
    f.reset();
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailBody.trim()) { showToast("Please fill in subject and message.", "error"); return; }
    showToast("Email sent to PropView Support! We'll get back to you within 24 hours.");
    setEmailSubject("");
    setEmailBody("");
  };

  const inputClass = "w-full border border-gray-200 bg-white/50 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      <div>
        <h1 className="text-2xl font-semibold text-white">Customer Support</h1>
        <p className="text-white/60 mt-1">Get in touch with our team or send us your feedback.</p>
      </div>

      {/* Contact PropView Support */}
      <div className="glass-medium rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Headphones size={20} className="text-blue-600" /> Contact PropView Support
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <Mail size={18} className="text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">support@propview.my</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
            <Phone size={18} className="text-green-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium text-gray-900">+60 3-1234 5678</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-violet-50 rounded-lg">
            <MapPin size={18} className="text-violet-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-gray-500">Office</p>
              <p className="text-sm font-medium text-gray-900">Kuala Lumpur, Malaysia</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">Support hours: Mon–Fri, 9:00 AM – 6:00 PM MYT</p>
      </div>

      {/* Send Us Email */}
      <div className="glass-medium rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Mail size={20} className="text-blue-600" /> Send Us Email
        </h2>
        <form onSubmit={handleSendEmail} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">From</label>
              <input type="text" value={user?.email || ""} disabled className={`${inputClass} bg-gray-50 text-gray-500`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">To</label>
              <input type="text" value="support@propview.my" disabled className={`${inputClass} bg-gray-50 text-gray-500`} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Subject</label>
            <input type="text" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="What do you need help with?" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Message</label>
            <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={5} placeholder="Describe your issue or question in detail..." className={`${inputClass} resize-none`} />
          </div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
            <Send size={16} /> Send Email
          </button>
        </form>
      </div>

      {/* Drop Us Feedback */}
      <div className="glass-medium rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <MessageCircle size={20} className="text-emerald-600" /> Drop Us Feedback
        </h2>
        <form onSubmit={handleFeedback} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
            <select name="fb-category" className={inputClass}>
              <option value="">Select category</option>
              {FEEDBACK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Your Feedback</label>
            <textarea name="fb-message" rows={4} placeholder="Tell us what's on your mind..." className={`${inputClass} resize-none`} />
          </div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
            <Send size={16} /> Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
}
