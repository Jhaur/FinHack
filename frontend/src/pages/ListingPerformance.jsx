/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: listing_performance, listing_leads, listing_engagements, price_insights
 *
 * Fields to persist:
 *   - listing_performance: property_id, period (7d/30d), views, leads, impressions, rating
 *   - listing_leads: property_id, lead_type (whatsapp/call/sms/message/phone_reveal), count, period
 *   - listing_engagements: property_id, engagement_type (views/gallery/price_insights/map/description/shortlist/share), count, period
 *   - price_insights: property_id, psf, area_avg_psf, comparison_pct
 *
 * API endpoints needed:
 *   - GET /api/listings/:id/performance?range=7d|30d   → performance stats for a single listing
 *   - GET /api/listings/:id/price-insights             → PSF comparison and market context
 *
 * Notes:
 *   - Performance data needs daily aggregation via cron job into 7d and 30d rollups.
 *   - Price insights need an area-level market data pipeline (average PSF per property type per location).
 */

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft, BedDouble, Bath, Maximize2, TrendingUp, Eye, Users,
  BarChart3, MessageSquare, Phone, Mail, Share2, Heart, MapPin,
  FileText, Sparkles, ArrowUpRight,
} from "lucide-react";
import { properties } from "../data/mockData";

const TABS = ["Overview", "Performance Insights", "Price Insights"];

function mockPerfData(id, range) {
  const seed = id * 7 + (range === "7d" ? 1 : 2);
  const r = (min, max) => min + ((seed * 13 + max) % (max - min + 1));
  const mult = range === "30d" ? 4 : 1;
  return {
    rating: ["Below Average", "Average", "Above Average"][id % 3],
    views: r(40, 220) * mult,
    leads: r(2, 15) * mult,
    impressions: r(200, 1200) * mult,
    whatsapp: r(1, 8) * mult,
    calls: r(0, 5) * mult,
    sms: r(0, 3) * mult,
    messages: r(0, 4) * mult,
    phoneReveals: r(1, 10) * mult,
    galleryActions: r(10, 80) * mult,
    priceInsights: r(5, 40) * mult,
    mapActivity: r(3, 25) * mult,
    descExpansion: r(8, 50) * mult,
    shortlists: r(2, 20) * mult,
    shares: r(1, 12) * mult,
  };
}

function formatPrice(price, listingType) {
  const formatted = price.toLocaleString("en-MY");
  return listingType === "rent" ? `RM ${formatted} /mo` : `RM ${formatted}`;
}

export default function ListingPerformance() {
  const { id } = useParams();
  const property = properties.find((p) => String(p.id) === id);
  const [tab, setTab] = useState(0);
  const [range, setRange] = useState("7d");

  if (!property) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400">Listing not found.</p>
        <Link to="/agent/listings" className="text-blue-600 text-sm mt-2 inline-block">Back to listings</Link>
      </div>
    );
  }

  const perf = mockPerfData(property.id, range);

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link to="/agent/listings" className="inline-flex items-center gap-1 text-sm text-white/60 hover:text-white transition-colors">
        <ChevronLeft size={16} /> Back to Listings
      </Link>

      {/* Property header */}
      <div className="glass-medium rounded-xl p-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">
            {property.images?.[0] ? (
              <img src={property.images[0]} alt={property.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-600" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">{property.name}</h1>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                property.listingType === "rent" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
              }`}>
                {property.listingType === "rent" ? "Rent" : "Sale"}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{property.type} · {property.location}</p>
            <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-500">
              {property.bedrooms != null && <span className="flex items-center gap-1"><BedDouble size={12} />{property.bedrooms} bed</span>}
              {property.bathrooms != null && <span className="flex items-center gap-1"><Bath size={12} />{property.bathrooms} bath</span>}
              <span className="flex items-center gap-1"><Maximize2 size={12} />{property.floorSize?.toLocaleString()} sqft</span>
              <span className="font-semibold text-gray-900">{formatPrice(property.price, property.listingType)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass-medium rounded-lg p-1">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === i ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 0 && <OverviewTab perf={perf} />}
      {tab === 1 && <PerformanceTab perf={perf} range={range} setRange={setRange} />}
      {tab === 2 && <PriceInsightsTab property={property} />}
    </div>
  );
}

/* ─── Overview Tab ─── */
function OverviewTab({ perf }) {
  const ratingColor = perf.rating === "Above Average" ? "text-green-600 bg-green-50 border-green-200"
    : perf.rating === "Average" ? "text-amber-600 bg-amber-50 border-amber-200"
    : "text-red-600 bg-red-50 border-red-200";

  const suggestions = [
    { text: "Add more high-quality photos to attract more views", icon: Sparkles, boost: "+15% views" },
    { text: "Update your description with nearby amenities", icon: FileText, boost: "+8% engagement" },
    { text: "Consider adjusting price to match market trends", icon: TrendingUp, boost: "+10% leads" },
  ];

  return (
    <div className="space-y-5">
      {/* Rating card */}
      <div className={`rounded-xl border p-5 ${ratingColor}`}>
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 size={18} />
          <span className="text-sm font-semibold">Performance Rating</span>
        </div>
        <p className="text-2xl font-bold">{perf.rating}</p>
        <p className="text-sm mt-1 opacity-80">
          {perf.rating === "Above Average"
            ? "Your listing is performing well compared to similar properties."
            : perf.rating === "Average"
            ? "Your listing is performing on par with similar properties in the area."
            : "Your listing could use some improvements to attract more interest."}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Views", value: perf.views, icon: Eye, color: "text-blue-600" },
          { label: "Total Leads", value: perf.leads, icon: Users, color: "text-green-600" },
          { label: "Impressions", value: perf.impressions.toLocaleString(), icon: BarChart3, color: "text-purple-600" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass-medium rounded-xl p-4">
              <Icon size={16} className={s.color} />
              <p className="text-2xl font-bold text-gray-900 mt-2">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Suggestions */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-1.5">
          <Sparkles size={14} className="text-amber-400" /> Improvement Suggestions
        </h3>
        <div className="space-y-2">
          {suggestions.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="flex items-center justify-between glass-medium rounded-lg px-4 py-3">
                <div className="flex items-center gap-3">
                  <Icon size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-700">{s.text}</span>
                </div>
                <span className="text-xs font-semibold text-blue-600 flex items-center gap-0.5">
                  {s.boost} <ArrowUpRight size={12} />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Performance Insights Tab ─── */
function PerformanceTab({ perf, range, setRange }) {
  // Generate mock daily data for the chart
  const days = range === "7d" ? 7 : 30;
  const labels = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toLocaleDateString("en-MY", { day: "numeric", month: "short" });
  });
  const seed = perf.views + perf.leads;
  const dailyViews = labels.map((_, i) => Math.floor((perf.views / days) * (0.5 + Math.abs(Math.sin(seed + i * 1.3)))));
  const dailyLeads = labels.map((_, i) => Math.floor((perf.leads / days) * (0.3 + Math.abs(Math.cos(seed + i * 0.9)))));
  const maxVal = Math.max(...dailyViews, 1);

  return (
    <div className="space-y-5">
      {/* Range toggle */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[{ key: "7d", label: "7 Days" }, { key: "30d", label: "30 Days" }].map((r) => (
          <button key={r.key} onClick={() => setRange(r.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              range === r.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}>
            {r.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-medium rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">Views & Leads</h3>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Views</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Leads</span>
          </div>
        </div>
        {(() => {
          const chartW = 600;
          const chartH = 200;
          const padL = 40;
          const padR = 10;
          const padT = 10;
          const padB = 30;
          const plotW = chartW - padL - padR;
          const plotH = chartH - padT - padB;
          const maxView = Math.max(...dailyViews, 1);
          const maxLead = Math.max(...dailyLeads, 1);
          const maxY = Math.max(maxView, maxLead);

          const xStep = plotW / Math.max(days - 1, 1);
          const toX = (i) => padL + i * xStep;
          const toY = (v) => padT + plotH - (v / maxY) * plotH;

          const viewPoints = dailyViews.map((v, i) => `${toX(i)},${toY(v)}`).join(" ");
          const leadPoints = dailyLeads.map((v, i) => `${toX(i)},${toY(v)}`).join(" ");

          const viewArea = `${toX(0)},${toY(0)} ${viewPoints} ${toX(days - 1)},${toY(0)}`;
          const leadArea = `${toX(0)},${toY(0)} ${leadPoints} ${toX(days - 1)},${toY(0)}`;

          const gridLines = [0, 0.25, 0.5, 0.75, 1];

          return (
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full" preserveAspectRatio="xMidYMid meet">
              {/* Y-axis grid + labels */}
              {gridLines.map((pct) => {
                const y = padT + plotH - pct * plotH;
                return (
                  <g key={pct}>
                    <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                    <text x={padL - 6} y={y + 3} textAnchor="end" fill="#4b5563" style={{ fontSize: "9px" }}>
                      {Math.round(maxY * pct)}
                    </text>
                  </g>
                );
              })}

              {/* Area fills */}
              <polygon points={viewArea} fill="url(#viewGrad)" />
              <polygon points={leadArea} fill="url(#leadGrad)" />

              {/* Lines */}
              <polyline points={viewPoints} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              <polyline points={leadPoints} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

              {/* Dots */}
              {dailyViews.map((v, i) => (
                <circle key={`v${i}`} cx={toX(i)} cy={toY(v)} r="3" fill="#3b82f6" stroke="white" strokeWidth="1.5" />
              ))}
              {dailyLeads.map((v, i) => (
                <circle key={`l${i}`} cx={toX(i)} cy={toY(v)} r="3" fill="#10b981" stroke="white" strokeWidth="1.5" />
              ))}

              {/* X-axis labels */}
              {labels.map((label, i) => {
                const show = days <= 7 || i % Math.ceil(days / 7) === 0 || i === days - 1;
                return show ? (
                  <text key={i} x={toX(i)} y={chartH - 4} textAnchor="middle" fill="#4b5563" style={{ fontSize: "9px" }}>
                    {label}
                  </text>
                ) : null;
              })}

              {/* Gradients */}
              <defs>
                <linearGradient id="viewGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
              </defs>
            </svg>
          );
        })()}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Views", value: perf.views, icon: Eye },
          { label: "Leads", value: perf.leads, icon: Users },
          { label: "Impressions", value: perf.impressions.toLocaleString(), icon: BarChart3 },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass-medium rounded-xl p-4 text-center">
              <Icon size={16} className="mx-auto text-gray-600" />
              <p className="text-xl font-bold text-gray-900 mt-1">{s.value}</p>
              <p className="text-xs text-gray-600">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* All Leads breakdown */}
      <div className="glass-medium rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">All Leads</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {[
            { label: "WhatsApp", value: perf.whatsapp, icon: MessageSquare, color: "text-green-600" },
            { label: "Calls", value: perf.calls, icon: Phone, color: "text-blue-600" },
            { label: "SMS", value: perf.sms, icon: Mail, color: "text-purple-600" },
            { label: "Messages", value: perf.messages, icon: MessageSquare, color: "text-amber-600" },
            { label: "Phone Reveals", value: perf.phoneReveals, icon: Phone, color: "text-gray-600" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Icon size={14} className={item.color} />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* All Engagements breakdown */}
      <div className="glass-medium rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">All Engagements</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {[
            { label: "Views", value: perf.views, icon: Eye },
            { label: "Gallery Actions", value: perf.galleryActions, icon: BarChart3 },
            { label: "Price Insights", value: perf.priceInsights, icon: TrendingUp },
            { label: "Location (Map Activity)", value: perf.mapActivity, icon: MapPin },
            { label: "Description Expansion", value: perf.descExpansion, icon: FileText },
            { label: "Shortlists", value: perf.shortlists, icon: Heart },
            { label: "Shares", value: perf.shares, icon: Share2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Icon size={14} className="text-gray-500" />
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Price Insights Tab ─── */
function PriceInsightsTab({ property }) {
  const psf = property.floorSize ? Math.round(property.price / property.floorSize) : 0;
  const areaAvgPsf = Math.round(psf * (0.85 + Math.random() * 0.3));
  const diff = psf - areaAvgPsf;
  const diffPct = areaAvgPsf ? ((diff / areaAvgPsf) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-5">
      <div className="glass-medium rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Price Comparison</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-xs text-gray-500">Your PSF</p>
            <p className="text-xl font-bold text-blue-700">RM {psf.toLocaleString()}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-500">Area Average PSF</p>
            <p className="text-xl font-bold text-gray-700">RM {areaAvgPsf.toLocaleString()}</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-3">
          Your listing is priced <span className={`font-semibold ${diff > 0 ? "text-amber-600" : "text-green-600"}`}>
            {diff > 0 ? `${diffPct}% above` : `${Math.abs(Number(diffPct))}% below`}
          </span> the area average for {property.type} properties in {property.state}.
        </p>
      </div>

      <div className="glass-medium rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Market Context</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <p>Properties in {property.location} have seen moderate demand over the past 30 days with steady enquiry volumes.</p>
          <p>Similar {property.type} listings in {property.state} are typically priced between RM {Math.round(areaAvgPsf * 0.9).toLocaleString()} — RM {Math.round(areaAvgPsf * 1.1).toLocaleString()} PSF.</p>
          <p className="text-xs text-gray-500 italic">Price insights are based on mock data for demonstration purposes.</p>
        </div>
      </div>
    </div>
  );
}
