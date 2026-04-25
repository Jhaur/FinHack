/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: listing_performance, agent_analytics
 *
 * Fields to persist:
 *   - agent_analytics: agent_id, profile_views_365d, profile_views_30d, total_listing_views_365d,
 *                      total_listing_views_30d, messages_365d, messages_30d
 *   - listing_performance: property_id, views_30d, views_7d, messages_365d
 *
 * API endpoints needed:
 *   - GET /api/agent/insights/overall                → aggregated agent-level stats (profile views, listing views, messages)
 *   - GET /api/agent/insights/listings?page=X&perPage=Y → per-listing stats with pagination
 *
 * Notes:
 *   - Analytics data should be pre-aggregated daily via cron job to avoid expensive real-time queries.
 *   - Per-listing stats need server-side pagination for agents with many listings.
 */

import { useState } from "react";
import { Building2, Eye, MessageCircle, TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "../share/AuthContext";
import { agents, properties } from "../data/mockData";

export default function AgentInsights() {
  const { user } = useAuth();
  const agent = agents.find((a) => a.id === user?.sellerId);
  const agentProperties = properties.filter((p) => p.agentId === agent?.id);
  const forSale = agentProperties.filter((p) => p.listingType === "sale");
  const forRent = agentProperties.filter((p) => p.listingType === "rent");

  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const stats = [
    { label: "Total Listings", value: agentProperties.length, icon: Building2, color: "text-blue-600 bg-blue-50" },
    { label: "For Sale", value: forSale.length, icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
    { label: "For Rent", value: forRent.length, icon: Building2, color: "text-violet-600 bg-violet-50" },
    { label: "Total Views", value: 1247, icon: Eye, color: "text-amber-600 bg-amber-50" },
    { label: "Enquiries", value: 38, icon: MessageCircle, color: "text-red-600 bg-red-50" },
  ];

  const overallStats = [
    { metric: "Agent Profile Views", last365: "3,605", last30: "0" },
    { metric: "Views (Active Listings)", last365: "953,867", last30: "34,491" },
    { metric: "Messages (Active & Past)", last365: "0", last30: "0" },
  ];

  const listingStats = agentProperties.map((p, i) => ({
    id: p.id,
    name: p.name,
    views30: Math.floor(Math.random() * 5000) + 500,
    views7: Math.floor(Math.random() * 1500) + 100,
    messages365: Math.floor(Math.random() * 20),
  }));

  const totalPages = Math.max(1, Math.ceil(listingStats.length / perPage));
  const paginated = listingStats.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Insights</h1>
        <p className="text-sm text-white/70 mt-1">Track your listing performance and analytics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-medium rounded-xl p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color} mb-3`}>
              <s.icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Overall Statistics */}
      <div className="glass-medium rounded-xl p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Overall Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">Metric</th>
                <th className="text-center px-5 py-3 font-medium text-gray-500">Last 365 Days</th>
                <th className="text-center px-5 py-3 font-medium text-gray-500">Last 30 Days</th>
              </tr>
            </thead>
            <tbody>
              {overallStats.map((row) => (
                <tr key={row.metric} className="border-b border-gray-200 last:border-0">
                  <td className="px-5 py-3.5 font-medium text-gray-900">{row.metric}</td>
                  <td className="px-5 py-3.5 text-center text-gray-700">{row.last365}</td>
                  <td className="px-5 py-3.5 text-center text-gray-700">{row.last30}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Listings Statistics */}
      <div className="glass-medium rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Active Listings Statistics</h2>
            <p className="text-xs text-gray-400 mt-0.5">Data is updated at 9:00 daily</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="perPage" className="text-sm text-gray-500">Per page:</label>
            <select
              id="perPage"
              value={perPage}
              onChange={(e) => { setPerPage(Number(e.target.value)); setCurrentPage(1); }}
              className="border border-gray-200 bg-white/50 rounded-lg px-2 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={10}>10</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">Listing ID</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Property Name</th>
                <th className="text-center px-5 py-3 font-medium text-gray-500">Views (Last 30 Days)</th>
                <th className="text-center px-5 py-3 font-medium text-gray-500">Views (Last 7 Days)</th>
                <th className="text-center px-5 py-3 font-medium text-gray-500">Messages (Last 365 Days)</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((row) => (
                <tr key={row.id} className="border-b border-gray-200 last:border-0 hover:bg-blue-50/30">
                  <td className="px-5 py-3.5 text-gray-500">#{row.id}</td>
                  <td className="px-5 py-3.5 font-medium text-gray-900">{row.name}</td>
                  <td className="px-5 py-3.5 text-center text-gray-700">{row.views30.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-center text-gray-700">{row.views7.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-center text-gray-700">{row.messages365}</td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-400">No active listings.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
