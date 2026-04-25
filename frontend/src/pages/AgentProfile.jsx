import { useState, useMemo } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Share2, Phone, MapPin, Building2, ArrowLeft } from "lucide-react";
import { agents, properties, propertyTypes } from "../data/mockData";
import { generatePlaceholderColor } from "../share/utils";
import PropertyCard from "../components/PropertyCard";

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "price-low", label: "Price (Low to High)" },
  { value: "price-high", label: "Price (High to Low)" },
  { value: "newest", label: "Newest" },
];

export default function AgentProfile() {
  const { id } = useParams();
  const agent = agents.find((a) => a.id === Number(id));

  const [activeTab, setActiveTab] = useState("sale");
  const [areaFilter, setAreaFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sortBy, setSortBy] = useState("default");

  if (!agent) return <Navigate to="/agents" replace />;

  const agentProperties = properties.filter((p) => p.agentId === agent.id);
  const forSale = agentProperties.filter((p) => p.listingType === "sale");
  const forRent = agentProperties.filter((p) => p.listingType === "rent");
  const areas = [...new Set(agentProperties.map((p) => p.state))];
  const types = [...new Set(agentProperties.map((p) => p.type))];
  const tabProperties = activeTab === "sale" ? forSale : forRent;

  const filteredProperties = useMemo(() => {
    let result = [...tabProperties];
    if (areaFilter) result = result.filter((p) => p.state === areaFilter);
    if (typeFilter) result = result.filter((p) => p.type === typeFilter);
    if (priceMin) result = result.filter((p) => p.price >= Number(priceMin));
    if (priceMax) result = result.filter((p) => p.price <= Number(priceMax));
    if (sortBy === "price-low") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-high") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "newest") result.sort((a, b) => new Date(b.listedDate) - new Date(a.listedDate));
    return result;
  }, [tabProperties, areaFilter, typeFilter, priceMin, priceMax, sortBy]);

  const initial = agent.name.charAt(0);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-white/50">
        <Link to="/properties" className="hover:text-indigo-300 transition-colors">Home</Link>
        <span>/</span>
        <span className="text-white font-medium">{agent.name}</span>
      </nav>

      {/* Agent Profile Header */}
      <div className="glass-medium rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex items-start gap-4 flex-1">
            {agent.photo ? (
              <img src={agent.photo} alt={agent.name} className="w-20 h-20 rounded-2xl object-cover shrink-0" />
            ) : (
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${generatePlaceholderColor(agent.id)} flex items-center justify-center shrink-0`}>
                <span className="text-white text-3xl font-semibold">{initial}</span>
              </div>
            )}
            <div>
              <h1 className="text-2xl font-semibold text-white">{agent.name}</h1>
              <p className="text-sm text-white/50 mt-1">{agent.renNumber}</p>
            </div>
          </div>
          <div className="glass-light rounded-xl p-4 md:max-w-sm">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-white/40" />
              <span className="text-sm font-semibold text-white">{agent.agencyName}</span>
            </div>
            <p className="text-xs text-white/50">Reg: {agent.agencyRegNumber}</p>
            <div className="flex items-start gap-2 mt-2">
              <MapPin size={14} className="text-white/40 mt-0.5 shrink-0" />
              <p className="text-xs text-white/50">{agent.agencyAddress}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button className="inline-flex items-center gap-2 px-4 py-2 glass-light text-white/80 hover:bg-white/15 rounded-lg text-sm font-medium transition-colors cursor-pointer">
            <Share2 size={16} /> Share
          </button>
          <a href={`tel:${agent.phone}`} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white rounded-lg text-sm font-medium transition-colors">
            <Phone size={16} /> Contact Agent
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-medium rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-white">{agentProperties.length}</p>
          <p className="text-xs text-white/50 mt-1">Total Properties</p>
        </div>
        <div className="glass-medium rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-indigo-300">{forSale.length}</p>
          <p className="text-xs text-white/50 mt-1">For Sale</p>
        </div>
        <div className="glass-medium rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-400">{forRent.length}</p>
          <p className="text-xs text-white/50 mt-1">For Rent</p>
        </div>
      </div>

      {/* About */}
      <div className="glass-medium rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-3">About</h2>
        <p className="text-sm text-white/70 leading-relaxed">{agent.description}</p>
      </div>

      {/* Properties */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Properties by {agent.name}</h2>
        <div className="flex gap-1 mb-4 border-b border-white/10">
          <button onClick={() => setActiveTab("sale")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${activeTab === "sale" ? "border-indigo-400 text-indigo-300" : "border-transparent text-white/50 hover:text-white/80"}`}>
            For Sale ({forSale.length})
          </button>
          <button onClick={() => setActiveTab("rent")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${activeTab === "rent" ? "border-indigo-400 text-indigo-300" : "border-transparent text-white/50 hover:text-white/80"}`}>
            For Rent ({forRent.length})
          </button>
        </div>
        <div className="flex flex-wrap gap-3 mb-4">
          <select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} className="border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">All Areas</option>
            {areas.map((area) => <option key={area} value={area}>{area}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="">All Property Types</option>
            {types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <input type="number" placeholder="Min Price" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} className="border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 w-32 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          <input type="number" placeholder="Max Price" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} className="border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 w-32 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border border-white/20 bg-white/5 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ml-auto">
            {SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>Sort: {opt.label}</option>)}
          </select>
        </div>
        <p className="text-sm text-white/50 mb-4">
          Viewing {filteredProperties.length} of {tabProperties.length} properties for {activeTab === "sale" ? "sale" : "rent"}
        </p>
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProperties.map((property) => <PropertyCard key={property.id} property={property} />)}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-white/40">No properties found {activeTab === "sale" ? "for sale" : "for rent"}{areaFilter || typeFilter || priceMin || priceMax ? " matching your filters" : ""}.</p>
          </div>
        )}
      </div>
    </div>
  );
}
