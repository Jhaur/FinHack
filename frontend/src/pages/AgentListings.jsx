/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: properties, listing_actions, listing_credits, spotlight_bookings, auto_repost_schedules, listing_performance
 *
 * Fields to persist:
 *   - properties: all property fields + status (active/draft/past/sold), agent_id, created_at, expires_at, reposted_at
 *   - listing_actions: id, property_id, action_type (repost/spotlight/feature), credits_used, created_at
 *   - listing_credits: agent_id, balance (shared with agent_credits)
 *   - spotlight_bookings: id, property_id, start_date, end_date, auto_renew, credits_per_cycle
 *   - auto_repost_schedules: id, property_id, day_of_week, hour, minute, start_date, end_date, active
 *   - listing_performance: property_id, views_7d, views_30d, leads, impressions, rating, updated_at
 *
 * API endpoints needed:
 *   - GET  /api/agent/listings              → paginated agent listings with filters
 *   - POST /api/listings/repost             → repost one or more listings (deducts credits)
 *   - POST /api/listings/spotlight          → spotlight a listing (deducts credits)
 *   - POST /api/listings/auto-repost        → schedule auto-repost for listings
 *   - PUT  /api/listings/:id/deactivate     → move listing to past/inactive
 *
 * Notes:
 *   - Credits deduction must be atomic (database transaction) to prevent race conditions.
 *   - Spotlight end dates need a cron job to expire bookings and stop auto-renew when credits run out.
 *   - Performance data needs an analytics pipeline for daily aggregation.
 */

import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Plus, MoreVertical, BedDouble, Bath, Maximize2, Pencil,
  TrendingUp, BarChart3, FileText, Star, Clock, XCircle,
  ChevronRight, ExternalLink, Search, ChevronDown,
  RefreshCw, Timer, Sparkles, Award, X, Coins, CheckSquare, Square,
} from "lucide-react";
import { useAuth } from "../share/AuthContext";
import { agents, properties } from "../data/mockData";
import Toast from "../components/Toast";

const PROPERTY_TYPES = [
  "All Properties", "Bungalow", "Condominium", "Serviced Residence",
  "Flat", "Townhouse", "Semi Detached House", "2-Storey Terrace House", "Factory",
];

function mockPerf(id) {
  const seed = id * 7 + 3;
  const r = (min, max) => min + ((seed * 13 + max) % (max - min + 1));
  const rating = ["Below Average", "Average", "Above Average"][id % 3];
  return {
    rating,
    leads: r(2, 28),
    views: r(80, 950),
    impressions: r(400, 5000),
    qualityScore: Math.min(100, r(65, 100)),
    createdDate: "2026-02-" + String(r(1, 28)).padStart(2, "0"),
    expiresDate: "2026-08-" + String(r(1, 28)).padStart(2, "0"),
  };
}

function formatPrice(price, listingType) {
  const formatted = price.toLocaleString("en-MY");
  return listingType === "rent" ? `RM ${formatted} /mo` : `RM ${formatted}`;
}

/* ─── Dropdown helper ─── */
function Dropdown({ value, onChange, options, className = "" }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-white/50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer ${className}`}
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );
}

/* ─── Auto-Repost Modal ─── */
function AutoRepostModal({ listingIds, allProperties, onClose, onConfirm }) {
  const [schedules, setSchedules] = useState([{ day: "Every Monday", hour: "09", minute: "00" }]);
  const [startDate, setStartDate] = useState("2026-04-01");
  const [endDate, setEndDate] = useState("2026-04-30");

  const days = ["Every Monday", "Every Tuesday", "Every Wednesday", "Every Thursday", "Every Friday", "Every Saturday", "Every Sunday"];
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const minutes = ["00", "15", "30", "45"];

  const addSchedule = () => setSchedules((s) => [...s, { day: "Every Monday", hour: "09", minute: "00" }]);
  const removeSchedule = (idx) => setSchedules((s) => s.filter((_, i) => i !== idx));
  const updateSchedule = (idx, field, val) =>
    setSchedules((s) => s.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));

  // Forecast: count weeks between dates × schedules per week × listings × 2 credits
  const weeks = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (7 * 86400000)));
  const totalEvents = weeks * schedules.length * listingIds.length;
  const forecastCredits = totalEvents * 2;

  const selectedNames = allProperties.filter((p) => listingIds.includes(p.id)).map((p) => p.name);

  return (
    <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Auto-Repost Your Listing{listingIds.length > 1 ? "s" : ""}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Close">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* Selected listings */}
          {listingIds.length > 1 && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1.5">Selected Listings ({listingIds.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedNames.map((n) => (
                  <span key={n} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{n}</span>
                ))}
              </div>
            </div>
          )}

          {/* Schedules */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Repost Schedule</p>
            <div className="space-y-2">
              {schedules.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select value={s.day} onChange={(e) => updateSchedule(idx, "day", e.target.value)}
                    className="flex-1 appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {days.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={s.hour} onChange={(e) => updateSchedule(idx, "hour", e.target.value)}
                    className="w-16 appearance-none bg-gray-50 border border-gray-200 rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {hours.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <span className="text-gray-400 text-sm">:</span>
                  <select value={s.minute} onChange={(e) => updateSchedule(idx, "minute", e.target.value)}
                    className="w-16 appearance-none bg-gray-50 border border-gray-200 rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {minutes.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                  {schedules.length > 1 && (
                    <button onClick={() => removeSchedule(idx)} className="p-1 hover:bg-red-50 rounded-lg cursor-pointer" aria-label="Remove schedule">
                      <X size={14} className="text-red-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={addSchedule} className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer">
              + Add Schedule
            </button>
          </div>

          {/* Duration */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Select Duration</p>
            <div className="flex items-center gap-2">
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <span className="text-gray-400 text-sm">—</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* Forecast */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
            <p className="text-sm text-blue-800">
              This Auto-Repost booking is forecast to use <span className="font-bold">{forecastCredits} Ad Credits</span>.
              Ad Credits are deducted only upon each event of listing repost.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 pt-2">
          <button
            onClick={() => onConfirm(schedules, startDate, endDate, forecastCredits)}
            className="w-full bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            Auto-Repost Now
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Deactivate Confirmation Modal ─── */
function DeactivateModal({ count, onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Deactivate Listing{count > 1 ? "s" : ""}?</h3>
        <p className="text-sm text-gray-500 mb-5">
          {count > 1
            ? `${count} listings will be moved to Past listings.`
            : "This listing will be moved to Past listings."}
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer">
            Deactivate
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Credit Action Button ─── */
function CreditButton({ icon: Icon, label, cost, disabled, comingSoon, active, activeLabel, onClick }) {
  return (
    <div className="relative group">
      <button
        onClick={disabled ? undefined : onClick}
        className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
          active
            ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200"
            : disabled
              ? "text-gray-400 cursor-not-allowed opacity-60"
              : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
        }`}
        disabled={disabled || active}
      >
        <Icon size={16} />
        <span className="font-medium">{label}</span>
        {active && activeLabel ? (
          <span className="text-[10px] text-blue-500 font-medium">{activeLabel}</span>
        ) : (
          cost && <span className="text-[10px] text-gray-500">{cost} Credits</span>
        )}
      </button>
      {comingSoon && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-800 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Coming Soon
        </div>
      )}
    </div>
  );
}

/* ─── Spotlight Modal ─── */
function SpotlightModal({ propertyId, credits, onClose, onConfirm }) {
  const [autoSpotlight, setAutoSpotlight] = useState(false);
  const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const endDateStr = endDate.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });

  const benefits = [
    { emoji: "🏆", text: "High listing rank on search result pages" },
    { emoji: "✏️", text: "Customizable headline to grab attention" },
    { emoji: "📸", text: "Large profile photo as personal branding" },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Spotlight Your Listing</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Close">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* Subtitle */}
          <p className="text-sm text-gray-600 font-medium text-center">
            Get 5X Views In Just 7 Days With Spotlight
          </p>

          {/* Benefits */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Top 3 Benefits</p>
            {benefits.map((b, i) => (
              <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                <span className="text-lg">{b.emoji}</span>
                <span className="text-sm text-gray-700">{b.text}</span>
              </div>
            ))}
          </div>

          {/* Learn more */}
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer">
            Learn more about Spotlight &gt;
          </button>

          {/* Info box */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Spotlight: 7 days</span>
              <span className="text-gray-500">Until {endDateStr}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">Ad Credit: 28</span>
              <span className="text-gray-500">You currently have {credits} Credits</span>
            </div>
          </div>

          {/* Auto-Spotlight checkbox */}
          <div className="relative group/tip">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpotlight}
                onChange={(e) => setAutoSpotlight(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-sm text-gray-700">Auto-Spotlight</span>
              <span className="text-gray-400 text-xs ml-1 border-b border-dashed border-gray-300 cursor-help">ⓘ</span>
            </label>
            <div className="absolute bottom-full left-6 mb-1 px-2 py-1 bg-gray-800 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover/tip:opacity-100 transition-opacity pointer-events-none max-w-[250px] whitespace-normal">
              Your listing will be automatically re-Spotlighted every 7 days
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 pt-2">
          <button
            onClick={() => onConfirm(autoSpotlight)}
            disabled={credits < 28}
            className={`w-full text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
              credits < 28 ? "bg-gray-300 cursor-not-allowed" : "bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95"
            }`}
          >
            <Sparkles size={16} />
            Spotlight Now
          </button>
          {credits < 28 && (
            <p className="text-xs text-red-500 text-center mt-2">Not enough credits (need 28)</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════════════════════════ */
export default function AgentListings() {
  const { user } = useAuth();
  const agent = agents.find((a) => a.id === user?.sellerId);
  const agentProperties = properties.filter((p) => p.agentId === agent?.id);

  /* ── State ── */
  const [credits, setCredits] = useState(985);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Active Listings");
  const [filterType, setFilterType] = useState("For Sale and Rent");
  const [filterPropertyType, setFilterPropertyType] = useState("All Properties");
  const [sortBy, setSortBy] = useState("Default");
  const [autoRepostModal, setAutoRepostModal] = useState(null);
  const [deactivateModal, setDeactivateModal] = useState(null);
  const [repostedDates, setRepostedDates] = useState({});
  const [toast, setToast] = useState(null);
  const [spotlightData, setSpotlightData] = useState({});
  const [spotlightModal, setSpotlightModal] = useState(null);

  /* ── Filtering & sorting ── */
  const filtered = useMemo(() => {
    let list = [...agentProperties];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (filterType === "For Sale") list = list.filter((p) => p.listingType === "sale");
    if (filterType === "For Rent") list = list.filter((p) => p.listingType === "rent");
    if (filterPropertyType !== "All Properties") list = list.filter((p) => p.type === filterPropertyType);

    if (sortBy === "Newest") list.sort((a, b) => b.listedDate.localeCompare(a.listedDate));
    if (sortBy === "Price High-Low") list.sort((a, b) => b.price - a.price);
    if (sortBy === "Price Low-High") list.sort((a, b) => a.price - b.price);

    return list;
  }, [agentProperties, searchQuery, filterType, filterPropertyType, sortBy]);

  const activeCount = agentProperties.length;

  /* ── Selection helpers ── */
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const selectAll = () => setSelectedIds(new Set(filtered.map((p) => p.id)));
  const unselectAll = () => setSelectedIds(new Set());

  /* ── Actions ── */
  const handleRepost = (ids) => {
    const cost = ids.length * 2;
    if (credits < cost) {
      setToast({ message: "Not enough credits!", type: "error" });
      return;
    }
    setCredits((c) => c - cost);
    const now = new Date();
    const dateStr = "Today";
    setRepostedDates((prev) => {
      const next = { ...prev };
      ids.forEach((id) => { next[id] = dateStr; });
      return next;
    });
    setToast({
      message: ids.length === 1
        ? "Listing reposted! 2 credits deducted."
        : `${ids.length} listings reposted! ${cost} credits deducted.`,
      type: "success",
    });
    unselectAll();
  };

  const handleAutoRepostConfirm = (schedules, start, end, forecastCredits) => {
    setAutoRepostModal(null);
    setToast({ message: `Auto-Repost scheduled! Forecast: ${forecastCredits} credits.`, type: "success" });
    unselectAll();
  };

  const handleDeactivateConfirm = () => {
    const count = deactivateModal.length;
    setDeactivateModal(null);
    setToast({ message: `${count} listing${count > 1 ? "s" : ""} deactivated.`, type: "success" });
    unselectAll();
  };

  const handleSpotlightConfirm = (autoSpotlight) => {
    const propertyId = spotlightModal.propertyId;
    if (credits < 28) {
      setToast({ message: "Not enough credits!", type: "error" });
      setSpotlightModal(null);
      return;
    }
    setCredits((c) => c - 28);
    const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    setSpotlightData((prev) => ({
      ...prev,
      [propertyId]: { endDate: endDate.toISOString(), autoSpotlight },
    }));
    setSpotlightModal(null);
    setToast({ message: "Listing spotlighted! 28 credits deducted.", type: "success" });
  };

  const getSpotlightLabel = (propertyId) => {
    const data = spotlightData[propertyId];
    if (!data) return null;
    const end = new Date(data.endDate);
    if (end <= new Date()) return null;
    return "ends " + end.toLocaleDateString("en-MY", { day: "numeric", month: "short" });
  };

  const stats = [
    { label: "Draft", count: 0, icon: FileText, color: "text-gray-500", bg: "glass-medium" },
    { label: "Active", count: activeCount, icon: TrendingUp, color: "text-green-600", bg: "glass-medium" },
    { label: "Featured", count: 0, icon: Star, color: "text-amber-500", bg: "glass-medium" },
    { label: "Past", count: 0, icon: Clock, color: "text-gray-500", bg: "glass-medium" },
  ];

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Auto-Repost Modal */}
      {autoRepostModal && (
        <AutoRepostModal
          listingIds={autoRepostModal}
          allProperties={agentProperties}
          onClose={() => setAutoRepostModal(null)}
          onConfirm={handleAutoRepostConfirm}
        />
      )}

      {/* Deactivate Modal */}
      {deactivateModal && (
        <DeactivateModal
          count={deactivateModal.length}
          onClose={() => setDeactivateModal(null)}
          onConfirm={handleDeactivateConfirm}
        />
      )}

      {/* Spotlight Modal */}
      {spotlightModal && (
        <SpotlightModal
          propertyId={spotlightModal.propertyId}
          credits={credits}
          onClose={() => setSpotlightModal(null)}
          onConfirm={handleSpotlightConfirm}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">My Listings</h1>
          <p className="text-sm text-white/70 mt-1">{agentProperties.length} properties listed</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            <Coins size={16} className="text-emerald-600" />
            <span className="text-sm font-semibold text-emerald-700">Ad Credits: {credits}</span>
          </div>
          <Link to="/agent/listings/new"
            className="inline-flex items-center gap-2 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors">
            <Plus size={16} /> Create Listing
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={`${s.bg} rounded-xl p-4`}>
              <div className="flex items-center gap-2">
                <Icon size={16} className={s.color} />
                <span className="text-sm font-medium text-gray-600">{s.label}</span>
              </div>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.count}</p>
            </div>
          );
        })}
      </div>

      {/* Filters bar */}
      <div className="glass-medium rounded-xl p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Listing Name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white/50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <Dropdown value={filterStatus} onChange={setFilterStatus} options={["Active Listings", "Draft", "Past"]} />
        <Dropdown value={filterType} onChange={setFilterType} options={["For Sale and Rent", "For Sale", "For Rent"]} />
        <Dropdown value={filterPropertyType} onChange={setFilterPropertyType} options={PROPERTY_TYPES} />
        <Dropdown value={sortBy} onChange={setSortBy} options={["Default", "Newest", "Price High-Low", "Price Low-High"]} />
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="glass-medium border border-blue-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-blue-700">{selectedIds.size} selected</span>
            <button onClick={unselectAll} className="p-0.5 hover:bg-blue-100 rounded cursor-pointer" aria-label="Clear selection">
              <X size={14} className="text-blue-500" />
            </button>
          </div>
          <span className="text-gray-300">|</span>
          <button onClick={selectAll} className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer">Select All</button>
          <button onClick={unselectAll} className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer">Unselect All</button>
          <span className="text-gray-300">|</span>
          <button onClick={() => handleRepost([...selectedIds])}
            className="inline-flex items-center gap-1.5 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <RefreshCw size={12} /> Repost
          </button>
          <button onClick={() => setAutoRepostModal([...selectedIds])}
            className="inline-flex items-center gap-1.5 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <Timer size={12} /> Auto-Repost
          </button>
          <button onClick={() => setDeactivateModal([...selectedIds])}
            className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
            <XCircle size={12} /> Deactivate
          </button>
        </div>
      )}

      {/* Listing cards */}
      <div className="space-y-3">
        {filtered.map((p) => (
          <ListingCard
            key={p.id}
            property={p}
            perf={mockPerf(p.id)}
            selected={selectedIds.has(p.id)}
            onToggleSelect={() => toggleSelect(p.id)}
            repostedDate={repostedDates[p.id]}
            spotlightLabel={getSpotlightLabel(p.id)}
            onRepost={() => handleRepost([p.id])}
            onAutoRepost={() => setAutoRepostModal([p.id])}
            onSpotlight={() => setSpotlightModal({ propertyId: p.id })}
            onDeactivate={() => setDeactivateModal([p.id])}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">
            {agentProperties.length === 0
              ? "You haven\u0027t listed any properties yet."
              : "No listings match your filters."}
          </p>
          {agentProperties.length === 0 && (
            <Link to="/agent/listings/new"
              className="inline-flex items-center gap-2 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors">
              <Plus size={16} /> Create Your First Listing
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Listing Card
   ═══════════════════════════════════════════════════════════════ */
function ListingCard({ property, perf, selected, onToggleSelect, repostedDate, spotlightLabel, onRepost, onAutoRepost, onSpotlight, onDeactivate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const firstImage = property.images?.[0];

  return (
    <div className={`glass-medium rounded-xl border-2 overflow-hidden transition-colors ${
      selected ? "border-blue-400 ring-1 ring-blue-200" : "border-gray-200/50"
    }`}>
      <div className="flex flex-col lg:flex-row">
        {/* Left: checkbox + image + info */}
        <div className="flex-1 flex gap-3 p-4">
          {/* Checkbox */}
          <button onClick={onToggleSelect} className="shrink-0 mt-1 cursor-pointer" aria-label={selected ? "Deselect listing" : "Select listing"}>
            {selected
              ? <CheckSquare size={18} className="text-blue-600" />
              : <Square size={18} className="text-gray-400 hover:text-gray-500" />
            }
          </button>

          {/* Thumbnail */}
          <div className="w-20 h-[60px] rounded-lg overflow-hidden bg-gray-100 shrink-0">
            {firstImage ? (
              <img src={firstImage} alt={property.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
                <span className="text-white text-lg font-bold">{property.name?.charAt(0)}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{property.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{property.type}</p>
              </div>
              <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                property.listingType === "rent" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
              }`}>
                {property.listingType === "rent" ? "Rent" : "Sale"}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
              {property.bedrooms != null && (
                <span className="flex items-center gap-1"><BedDouble size={12} />{property.bedrooms}</span>
              )}
              {property.bathrooms != null && (
                <span className="flex items-center gap-1"><Bath size={12} />{property.bathrooms}</span>
              )}
              <span className="flex items-center gap-1"><Maximize2 size={12} />{property.floorSize?.toLocaleString()} sqft</span>
            </div>
            <p className="text-sm font-bold text-gray-900 mt-1.5">{formatPrice(property.price, property.listingType)}</p>
          </div>
        </div>

        {/* Right: performance panel */}
        <div className="lg:w-72 border-t lg:border-t-0 lg:border-l border-gray-200 p-4 bg-gray-50/50">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Your Listing Performance</p>
            {/* Three-dot menu */}
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen(!menuOpen)}
                className="p-1 hover:bg-gray-200 rounded-lg cursor-pointer transition-colors"
                aria-label="Listing actions">
                <MoreVertical size={16} className="text-gray-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                  {[
                    { label: "Edit", icon: Pencil },
                    { label: "Mark as Sold/Rented", icon: XCircle },
                    { label: "Live Preview", icon: ExternalLink, to: `/properties/${property.id}` },
                    { label: "Performance Report", icon: BarChart3, to: `/agent/listings/${property.id}/performance` },
                    { label: "Deactivate", icon: XCircle, action: onDeactivate },
                  ].map((item) => {
                    const Icon = item.icon;
                    const Comp = item.to ? Link : "button";
                    return (
                      <Comp key={item.label} to={item.to}
                        onClick={() => { setMenuOpen(false); item.action?.(); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer text-left">
                        <Icon size={14} className="text-gray-400" /> {item.label}
                      </Comp>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mb-2 ${
            perf.rating === "Above Average" ? "bg-green-100 text-green-700" :
            perf.rating === "Average" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
          }`}>
            {perf.rating}
          </span>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-lg font-bold text-gray-900">{perf.leads}</p>
              <p className="text-[10px] text-gray-500">Leads</p>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{perf.views}</p>
              <p className="text-[10px] text-gray-500">Views</p>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{perf.impressions.toLocaleString()}</p>
              <p className="text-[10px] text-gray-500">Impressions</p>
            </div>
          </div>

          <Link to={`/agent/listings/${property.id}/performance`}
            className="mt-3 w-full inline-flex items-center justify-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
            See Details <ChevronRight size={12} />
          </Link>
        </div>
      </div>

      {/* Credit action buttons row */}
      <div className="flex items-center gap-1 px-4 py-2 border-t border-gray-200">
        <CreditButton icon={RefreshCw} label="Repost" cost={2} onClick={onRepost} />
        <CreditButton icon={Timer} label="Auto-Repost" cost={2} onClick={onAutoRepost} />
        <CreditButton
          icon={Sparkles}
          label="Spotlight"
          cost={28}
          active={!!spotlightLabel}
          activeLabel={spotlightLabel}
          onClick={onSpotlight}
        />
        <CreditButton icon={Award} label="Feature It" disabled comingSoon />
      </div>

      {/* Bottom row */}
      <div className="flex items-center gap-4 px-4 py-2.5 border-t border-gray-200 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className={`inline-block w-2 h-2 rounded-full ${perf.qualityScore >= 80 ? "bg-green-500" : perf.qualityScore >= 50 ? "bg-amber-500" : "bg-red-500"}`} />
          Quality {perf.qualityScore}%
        </span>
        <span>ID: {property.listingId}</span>
        <span>Created: {perf.createdDate}</span>
        <span>Expires: {perf.expiresDate}</span>
        {repostedDate && <span className="text-blue-600 font-medium">Reposted: {repostedDate}</span>}
        {spotlightLabel && (
          <span className="inline-flex items-center gap-1 text-blue-600 font-medium">
            <Sparkles size={12} /> Spotlighted
          </span>
        )}
      </div>
    </div>
  );
}
