/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: agent_accounts, agent_credits, messages, announcements
 */

import { Link } from "react-router-dom";
import { Building2, Eye, MessageCircle, TrendingUp, ArrowRight, Mail, Coins } from "lucide-react";
import { useAuth } from "../share/AuthContext";
import { useContent } from "../share/ContentContext";
import { agents, properties } from "../data/mockData";

const mockMessages = [
  { id: 1, buyerName: "Ahmad Buyer", propertyName: "Leisure Farm Bungalow", snippet: "Hi, I'm interested in viewing this property. Is it available this weekend?", date: "2026-03-27" },
  { id: 2, buyerName: "Sarah Lim", propertyName: "Senai Idaman Factory", snippet: "Could you provide more details on the land size and ceiling height?", date: "2026-03-26" },
  { id: 3, buyerName: "David Wong", propertyName: "Setia Eco Glades", snippet: "What is the maintenance fee for this unit? Is parking included?", date: "2026-03-25" },
];

export default function AgentHome() {
  const { user } = useAuth();
  const { announcements } = useContent();
  const agent = agents.find((a) => a.id === user?.sellerId);
  const agentProperties = properties.filter((p) => p.agentId === agent?.id);
  const forSale = agentProperties.filter((p) => p.listingType === "sale");
  const forRent = agentProperties.filter((p) => p.listingType === "rent");

  const stats = [
    { label: "Total Listings", value: agentProperties.length, icon: Building2, color: "text-blue-600 bg-blue-50" },
    { label: "For Sale", value: forSale.length, icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
    { label: "For Rent", value: forRent.length, icon: Building2, color: "text-violet-600 bg-violet-50" },
    { label: "Total Views", value: 1247, icon: Eye, color: "text-amber-600 bg-amber-50" },
    { label: "Enquiries", value: 38, icon: MessageCircle, color: "text-red-600 bg-red-50" },
  ];

  const sortedAnnouncements = [...(announcements || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-600/80 to-violet-500/80 backdrop-blur-sm rounded-xl p-6 text-white">
        <h1 className="text-xl font-semibold">Welcome to PropView Agent Portal</h1>
        <p className="text-blue-100 text-sm mt-1">Manage your listings and grow your business</p>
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

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-6">
        {/* Left Sidebar */}
        <div className="space-y-4">
          {/* Account Card */}
          <div className="glass-medium rounded-xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-700 font-bold text-lg">{agent?.name?.charAt(0) || "A"}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{agent?.name || user?.name}</p>
                <p className="text-xs text-gray-500">{agent?.renNumber}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Account Type:</span>
                <span className="font-medium text-gray-900 text-right">Standard Account</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Valid Until:</span>
                <span className="font-medium text-gray-900 text-right">31 Dec 2026</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="glass-medium rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Listings</span>
                <span className="text-lg font-bold text-blue-600">{agentProperties.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 flex items-center gap-1"><Coins size={14} className="text-emerald-600" /> Ad Credits</span>
                <span className="text-lg font-bold text-emerald-600">985</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Main Area */}
        <div className="space-y-6">
          {/* Announcements */}
          <div className="glass-medium rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Announcements</h2>
              <Link to="/agent/announcements" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                View More <ArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {sortedAnnouncements.map((a) => (
                <div key={a.id} className="border-b border-gray-200 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-start gap-2">
                    {a.priority === "high" && (
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-red-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{a.title}</p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {a.content.length > 150 ? a.content.slice(0, 150) + "..." : a.content}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-400">{a.date}</span>
                        <Link to={`/agent/announcements/${a.id}`} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                          Read More &gt;
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {sortedAnnouncements.length === 0 && (
                <p className="text-sm text-gray-400 italic">No announcements at this time.</p>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="glass-medium rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Messages</h2>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                View All <ArrowRight size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {mockMessages.map((m) => (
                <div key={m.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue-50/50 transition-colors">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                    <Mail size={16} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{m.buyerName}</p>
                      <span className="text-xs text-gray-400">{m.date}</span>
                    </div>
                    <p className="text-xs text-blue-600 mt-0.5">{m.propertyName}</p>
                    <p className="text-sm text-gray-600 mt-1 truncate">{m.snippet}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
