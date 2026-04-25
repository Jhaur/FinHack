import { useState, useCallback } from "react";
import { User, Phone, MapPin, Save } from "lucide-react";
import { useAuth } from "../share/AuthContext";
import Toast from "../components/Toast";

export default function Settings() {
  const { user } = useAuth();
  const [toast, setToast] = useState(null);
  const showToast = useCallback((msg, type = "success") => setToast({ message: msg, type }), []);

  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [bedrooms, setBedrooms] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    showToast("Profile updated successfully!");
  };

  const inputClass = "w-full border border-gray-200 bg-white/50 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div>
        <h1 className="text-2xl font-semibold text-white">User Profile</h1>
        <p className="text-white/60 mt-1">Manage your personal details and property preferences.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Info */}
        <div className="glass-medium rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <User size={20} className="text-blue-600" /> Personal Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
              <input type="email" value={email} disabled className={`${inputClass} bg-gray-50 text-gray-500`} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+60 12-345 6789" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your current address" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Property Preferences */}
        <div className="glass-medium rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MapPin size={20} className="text-blue-600" /> Property Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Preferred Location</label>
              <select value={preferredLocation} onChange={(e) => setPreferredLocation(e.target.value)} className={inputClass}>
                <option value="">Any location</option>
                <option value="Johor">Johor</option>
                <option value="Kuala Lumpur">Kuala Lumpur</option>
                <option value="Selangor">Selangor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Budget Range</label>
              <select value={budget} onChange={(e) => setBudget(e.target.value)} className={inputClass}>
                <option value="">Any budget</option>
                <option value="below500k">Below RM 500,000</option>
                <option value="500k-1m">RM 500,000 – RM 1,000,000</option>
                <option value="1m-2m">RM 1,000,000 – RM 2,000,000</option>
                <option value="2m-5m">RM 2,000,000 – RM 5,000,000</option>
                <option value="above5m">Above RM 5,000,000</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Property Type</label>
              <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={inputClass}>
                <option value="">Any type</option>
                <option value="Condominium">Condominium</option>
                <option value="Bungalow">Bungalow</option>
                <option value="Terrace House">Terrace House</option>
                <option value="Semi-Detached">Semi-Detached</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Flat">Flat</option>
                <option value="Serviced Residence">Serviced Residence</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Bedrooms</label>
              <select value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className={inputClass}>
                <option value="">Any</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5+">5+</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer">
            <Save size={16} /> Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
