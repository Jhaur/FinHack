/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: agents, agent_services, agent_locations
 *
 * Fields to persist:
 *   - agents: all current fields + job_title, website_url, photo_url
 *   - agent_services: agent_id, service_name (many-to-many)
 *   - agent_locations: agent_id, location_name (many-to-many)
 *
 * API endpoints needed:
 *   - GET  /api/agent/profile              → current agent profile data
 *   - PUT  /api/agent/profile              → update agent profile fields
 *   - POST /api/agent/profile/photo        → multipart upload for profile photo
 *
 * Notes:
 *   - Photo upload needs S3/cloud storage integration with signed URLs.
 *   - Profile changes should reflect on the public agent profile page (/agents/:id) immediately.
 */

import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Building2,
  MapPin,
  Globe,
  Camera,
  Plus,
  X,
  Check,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../share/AuthContext";
import { agents, properties } from "../data/mockData";
import ImageUpload from "../components/ImageUpload";
import Toast from "../components/Toast";

const SERVICES_OPTIONS = [
  "Apartment Rental",
  "Apartment Sales",
  "Landed House Rental",
  "Landed House Sales",
  "Commercial Property",
  "Mortgage Advisory",
  "Official Valuations",
  "Relocation Services",
];

export default function AgentProfileEdit() {
  const { user } = useAuth();
  const agent = agents.find((a) => a.id === user?.sellerId);

  const defaultLocations = useMemo(() => {
    if (!agent) return [];
    const agentProps = properties.filter((p) => p.agentId === agent.id);
    return [...new Set(agentProps.map((p) => p.state))];
  }, [agent]);

  const [activeTab, setActiveTab] = useState("public");
  const [toast, setToast] = useState(null);

  const [agencyName, setAgencyName] = useState(agent?.agencyName || "");
  const [agencyRegNumber, setAgencyRegNumber] = useState(agent?.agencyRegNumber || "");
  const [agencyAddress, setAgencyAddress] = useState(agent?.agencyAddress || "");
  const [renNumber, setRenNumber] = useState(agent?.renNumber || "");
  const [jobTitle, setJobTitle] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(agent?.photo || null);
  const [website, setWebsite] = useState("");
  const [bio, setBio] = useState(agent?.description || "");

  const [services, setServices] = useState([]);

  const [locations, setLocations] = useState(defaultLocations);
  const [locationInput, setLocationInput] = useState("");

  const toggleService = (service) => {
    setServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  const addLocation = () => {
    const trimmed = locationInput.trim();
    if (trimmed && !locations.includes(trimmed)) {
      setLocations((prev) => [...prev, trimmed]);
    }
    setLocationInput("");
  };

  const removeLocation = (loc) => {
    setLocations((prev) => prev.filter((l) => l !== loc));
  };

  const handleLocationKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addLocation();
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setToast({ message: "Profile updated successfully!", type: "success" });
  };

  if (!agent) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400">Agent profile not found.</p>
      </div>
    );
  }

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "public", label: "Public Profile", icon: Globe },
  ];

  const inputClass = "w-full border border-gray-200 bg-white/50 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">Edit Profile</h1>
        <p className="text-sm text-white/70 mt-1">Manage your account and public profile</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === id
                ? "border-indigo-400 text-indigo-300"
                : "border-transparent text-white/50 hover:text-white/80"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* Account Tab */}
      {activeTab === "account" && (
        <div className="glass-medium rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <User size={20} className="text-blue-600" />
            Account Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
              <p className="text-sm text-gray-900 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                {user?.name}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
              <p className="text-sm text-gray-900 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                {user?.email}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Role</label>
              <p className="text-sm text-gray-900 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 capitalize">
                Agent
              </p>
            </div>
          </div>
          <Link
            to={`/agents/${user?.sellerId}`}
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium mt-2"
          >
            <ExternalLink size={14} />
            Switch to consumer view
          </Link>
        </div>
      )}

      {/* Public Profile Tab */}
      {activeTab === "public" && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Agency Information */}
          <div className="glass-medium rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={20} className="text-blue-600" />
              Agency Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Agency Name</label>
                <input type="text" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Agency Registration Number</label>
                <input type="text" value={agencyRegNumber} onChange={(e) => setAgencyRegNumber(e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Agency Address</label>
                <input type="text" value={agencyAddress} onChange={(e) => setAgencyAddress(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">REN Number</label>
                <input type="text" value={renNumber} onChange={(e) => setRenNumber(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Job Title</label>
                <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Senior Negotiator" className={inputClass} />
              </div>
            </div>
          </div>

          {/* Agent Profile */}
          <div className="glass-medium rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Camera size={20} className="text-blue-600" />
              Agent Profile
            </h2>
            <ImageUpload imagePreview={profilePhoto} setImagePreview={setProfilePhoto} />
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Website URL</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="www.yourname.agentweb.my" className={`${inputClass} pl-9`} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Brief Summary / Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={6}
                placeholder="Tell potential clients about yourself, your experience, specialisms, and track record..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Services Offered */}
          <div className="glass-medium rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Check size={20} className="text-blue-600" />
              Services Offered
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SERVICES_OPTIONS.map((service) => (
                <label key={service} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-blue-50/50 cursor-pointer transition-colors">
                  <input type="checkbox" checked={services.includes(service)} onChange={() => toggleService(service)} className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm text-gray-700">{service}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Specialization Locations */}
          <div className="glass-medium rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <MapPin size={20} className="text-blue-600" />
              Specialization Locations
            </h2>
            <div className="flex gap-2">
              <input type="text" value={locationInput} onChange={(e) => setLocationInput(e.target.value)} onKeyDown={handleLocationKeyDown} placeholder="Add a location..." className={`flex-1 ${inputClass}`} />
              <button type="button" onClick={addLocation} className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                <Plus size={16} /> Add
              </button>
            </div>
            {locations.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {locations.map((loc) => (
                  <span key={loc} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    <MapPin size={12} />
                    {loc}
                    <button type="button" onClick={() => removeLocation(loc)} className="p-0.5 hover:bg-blue-200 rounded-full transition-colors cursor-pointer" aria-label={`Remove ${loc}`}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
              <Check size={16} /> Save Changes
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
