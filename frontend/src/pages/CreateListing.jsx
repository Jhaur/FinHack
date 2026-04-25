/**
 * DATABASE TRACKING REQUIREMENTS
 * ================================
 * Tables needed: properties, property_images
 *
 * Fields to persist:
 *   - properties: id, agent_id, name/headline, description, listing_type, price, negotiable,
 *                 property_type, category, bedrooms, bathrooms, built_up, land_size, floor,
 *                 furnished, tenure, build_year, carpark, location, state,
 *                 status (draft/active), quality_score, created_at, updated_at
 *   - property_images: id, property_id, image_url, sort_order, is_cover, caption
 *
 * API endpoints needed:
 *   - POST /api/listings                   → create a new listing (draft or active)
 *   - POST /api/listings/:id/images        → multipart upload for property images
 *   - PUT  /api/listings/:id               → update an existing listing
 *
 * Notes:
 *   - Multi-step wizard should auto-save as draft on each step transition.
 *   - Image upload needs S3/cloud storage with signed URLs and thumbnail generation.
 *   - Quality score should be calculated server-side based on field completeness and image count.
 */

import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin, FileText, Image, CheckCircle, ChevronLeft, ChevronRight,
  Save, Upload, X, BedDouble, Bath, Maximize2, Car, Sparkles,
} from "lucide-react";
import Toast from "../components/Toast";

const STEPS = [
  { label: "Location", icon: MapPin },
  { label: "Details", icon: FileText },
  { label: "Media", icon: Image },
  { label: "Summary", icon: CheckCircle },
];

const STATES = [
  "Johor", "Kedah", "Kelantan", "Kuala Lumpur", "Labuan", "Melaka",
  "Negeri Sembilan", "Pahang", "Penang", "Perak", "Perlis", "Putrajaya",
  "Sabah", "Sarawak", "Selangor", "Terengganu",
];

const PROPERTY_TYPES = [
  "Condominium", "Serviced Residence", "Flat", "Bungalow",
  "Semi Detached House", "2-Storey Terrace House", "Townhouse", "Factory",
];

const FLOOR_OPTIONS = ["Low Floor", "Mid Floor", "High Floor"];
const FURNISHED_OPTIONS = ["Unfurnished", "Partially Furnished", "Fully Furnished"];

const INITIAL_FORM = {
  location: "", state: "",
  listingType: "sale", price: "", negotiable: false,
  propertyType: "", category: "residential",
  bedrooms: "", bathrooms: "", builtUp: "", landSize: "",
  floor: "", furnished: "", tenure: "Freehold",
  buildYear: "", carpark: "", headline: "", description: "",
};

const TOTAL_FIELDS = 16;

function calcQuality(form, images) {
  let filled = 0;
  if (form.location) filled++;
  if (form.state) filled++;
  if (form.price) filled++;
  if (form.propertyType) filled++;
  if (form.bedrooms) filled++;
  if (form.bathrooms) filled++;
  if (form.builtUp) filled++;
  if (form.landSize) filled++;
  if (form.floor) filled++;
  if (form.furnished) filled++;
  if (form.buildYear) filled++;
  if (form.carpark) filled++;
  if (form.headline) filled++;
  if (form.description) filled++;
  if (images.length > 0) filled++;
  if (images.length >= 5) filled++;
  return Math.round((filled / TOTAL_FIELDS) * 100);
}

function getSuggestions(form, images) {
  const suggestions = [];
  if (images.length < 5) suggestions.push({ text: "Add more photos (at least 5)", boost: "+5%" });
  if (!form.furnished) suggestions.push({ text: "Add furnished info", boost: "+2%" });
  if (!form.floor) suggestions.push({ text: "Add floor level", boost: "+2%" });
  if (!form.landSize) suggestions.push({ text: "Add land size", boost: "+2%" });
  if (!form.buildYear) suggestions.push({ text: "Add build year", boost: "+2%" });
  if (!form.description) suggestions.push({ text: "Add a description", boost: "+3%" });
  if (form.headline.length < 20) suggestions.push({ text: "Write a longer headline", boost: "+1%" });
  return suggestions;
}

export default function CreateListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const quality = calcQuality(form, images);
  const suggestions = getSuggestions(form, images);

  const handleImages = (e) => {
    const files = Array.from(e.target.files || []);
    const newPreviews = files.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    setImages((prev) => [...prev, ...newPreviews]);
    e.target.value = "";
  };

  const removeImage = (idx) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[idx].url);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSave = () => {
    setToast("Listing saved successfully!");
    setTimeout(() => navigate("/agent/listings"), 2000);
  };

  const formatPrice = (p) => p ? `RM ${Number(p).toLocaleString("en-MY")}` : "RM —";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      {/* Step indicator */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-4">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = i === step;
          const done = i < step;
          return (
            <button key={s.label} onClick={() => setStep(i)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active ? "bg-blue-50 text-blue-700" : done ? "text-blue-600" : "text-gray-400"
              }`}>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                active ? "bg-blue-600 text-white" : done ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
              }`}>
                {done ? "✓" : i + 1}
              </span>
              <Icon size={16} />
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {step === 0 && <StepLocation form={form} set={set} />}
        {step === 1 && <StepDetails form={form} set={set} />}
        {step === 2 && <StepMedia images={images} fileRef={fileRef} handleImages={handleImages} removeImage={removeImage} />}
        {step === 3 && (
          <StepSummary form={form} images={images} quality={quality}
            suggestions={suggestions} formatPrice={formatPrice} />
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={() => step > 0 && setStep(step - 1)} disabled={step === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-white/30 text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors">
          <ChevronLeft size={16} /> Back
        </button>
        <div className="flex gap-2">
          {step === 3 ? (
            <button onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white cursor-pointer transition-colors">
              <Save size={16} /> Save &amp; Exit
            </button>
          ) : (
            <button onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600/80 backdrop-blur-sm hover:bg-blue-600/95 text-white cursor-pointer transition-colors">
              Next <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Step 1: Location ─── */
function StepLocation({ form, set }) {
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-gray-900">Property Location</h2>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Location / Address</label>
        <div className="relative">
          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={form.location} onChange={(e) => set("location", e.target.value)}
            placeholder="e.g. Mont Kiara, Kuala Lumpur"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
        <select value={form.state} onChange={(e) => set("state", e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">Select state</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

/* ─── Step 2: Details ─── */
function StepDetails({ form, set }) {
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-gray-900">Property Details</h2>

      {/* Listing Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Listing Type</label>
        <div className="flex gap-2">
          {["sale", "rent"].map((t) => (
            <button key={t} onClick={() => set("listingType", t)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer transition-colors ${
                form.listingType === t ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}>
              {t === "sale" ? "For Sale" : "For Rent"}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Price (RM)</label>
        <div className="flex items-center gap-3">
          <input type="number" value={form.price} onChange={(e) => set("price", e.target.value)}
            placeholder="e.g. 500000"
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={form.negotiable} onChange={(e) => set("negotiable", e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
            Negotiable
          </label>
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
        <select value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">Select type</option>
          {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <div className="flex gap-2">
          {["residential", "commercial"].map((c) => (
            <button key={c} onClick={() => set("category", c)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer transition-colors capitalize ${
                form.category === c ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Bedrooms / Bathrooms */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
          <select value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">Select</option>
            {[...Array(10)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
            <option value="10+">10+</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
          <select value={form.bathrooms} onChange={(e) => set("bathrooms", e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">Select</option>
            {[...Array(10)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
            <option value="10+">10+</option>
          </select>
        </div>
      </div>

      {/* Built Up / Land Size */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Built Up (sqft)</label>
          <input type="number" value={form.builtUp} onChange={(e) => set("builtUp", e.target.value)}
            placeholder="e.g. 1200"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Land Size (sqft) <span className="text-gray-400 font-normal">optional</span></label>
          <input type="number" value={form.landSize} onChange={(e) => set("landSize", e.target.value)}
            placeholder="e.g. 2000"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      {/* Floor / Furnished */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
          <select value={form.floor} onChange={(e) => set("floor", e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">Select</option>
            {FLOOR_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Furnished</label>
          <select value={form.furnished} onChange={(e) => set("furnished", e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">Select</option>
            {FURNISHED_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>

      {/* Tenure */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tenure</label>
        <div className="flex gap-2">
          {["Freehold", "Leasehold"].map((t) => (
            <button key={t} onClick={() => set("tenure", t)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer transition-colors ${
                form.tenure === t ? "bg-blue-600 text-white border-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Build Year / Carpark */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Build Year</label>
          <input type="number" value={form.buildYear} onChange={(e) => set("buildYear", e.target.value)}
            placeholder="e.g. 2020"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Carpark</label>
          <select value={form.carpark} onChange={(e) => set("carpark", e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">Select</option>
            {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            <option value="5+">5+</option>
          </select>
        </div>
      </div>

      {/* Headline */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Headline / Title</label>
        <input type="text" value={form.headline} onChange={(e) => set("headline", e.target.value.slice(0, 70))}
          placeholder="e.g. Spacious Corner Unit with Stunning Views"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <p className="text-xs text-gray-400 mt-1 text-right">{form.headline.length}/70</p>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea value={form.description} onChange={(e) => set("description", e.target.value.slice(0, 2000))}
          rows={5} placeholder="Describe your property..."
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        <p className="text-xs text-gray-400 mt-1 text-right">{form.description.length}/2000</p>
      </div>
    </div>
  );
}

/* ─── Step 3: Media ─── */
function StepMedia({ images, fileRef, handleImages, removeImage }) {
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-gray-900">Property Photos</h2>
      <p className="text-sm text-gray-500">Listings with sharp, bright and unobscured property images perform best.</p>

      <button onClick={() => fileRef.current?.click()}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-dashed border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer transition-colors">
        <Upload size={16} /> Add Photos
      </button>
      <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200">
              <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 text-[10px] font-semibold bg-blue-600 text-white px-1.5 py-0.5 rounded">
                  Cover
                </span>
              )}
              <button onClick={() => removeImage(i)}
                className="absolute top-1.5 right-1.5 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                aria-label="Remove image">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
          <Image size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400">No photos uploaded yet</p>
        </div>
      )}
    </div>
  );
}

/* ─── Step 4: Summary ─── */
function StepSummary({ form, images, quality, suggestions, formatPrice }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Listing Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quality Score */}
        <div className="bg-gray-50 rounded-xl p-5 flex flex-col items-center">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" fill="none" stroke={quality >= 80 ? "#22c55e" : quality >= 50 ? "#f59e0b" : "#ef4444"}
                strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${quality * 2.64} 264`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-gray-900">
              {quality}%
            </span>
          </div>
          <p className="text-sm font-medium text-gray-700 mt-3">Quality Score</p>
        </div>

        {/* Suggestions */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-500" /> Improvement Suggestions
          </p>
          {suggestions.length === 0 ? (
            <p className="text-sm text-green-600">Your listing is looking great!</p>
          ) : (
            suggestions.map((s, i) => (
              <div key={i} className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                <span className="text-sm text-gray-700">{s.text}</span>
                <span className="text-xs font-semibold text-amber-600">{s.boost}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Search Results Preview */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Search Results Preview</p>
        <div className="max-w-sm bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
            {images.length > 0 ? (
              <img src={images[0].url} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
                <span className="text-white text-4xl font-bold">{form.headline?.charAt(0) || "P"}</span>
              </div>
            )}
            <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
              form.listingType === "rent" ? "bg-emerald-500 text-white" : "bg-blue-600 text-white"
            }`}>
              {form.listingType === "rent" ? "Rent" : "Sale"}
            </span>
          </div>
          <div className="p-4">
            <p className="text-lg font-bold text-gray-900">
              {formatPrice(form.price)}{form.listingType === "rent" ? " /mo" : ""}
            </p>
            <h3 className="text-sm font-semibold text-gray-800 mt-1 line-clamp-1">
              {form.headline || "Your Property Title"}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
              {form.location || "Location"}, {form.state || "State"}
            </p>
            <p className="text-xs text-gray-400 mt-1">{form.propertyType || "Property Type"}</p>
            <div className="flex items-center gap-3 mt-3 text-xs text-gray-600">
              {form.bedrooms && (
                <span className="flex items-center gap-1"><BedDouble size={14} className="text-gray-400" />{form.bedrooms}</span>
              )}
              {form.bathrooms && (
                <span className="flex items-center gap-1"><Bath size={14} className="text-gray-400" />{form.bathrooms}</span>
              )}
              {form.builtUp && (
                <span className="flex items-center gap-1"><Maximize2 size={14} className="text-gray-400" />{Number(form.builtUp).toLocaleString()} sqft</span>
              )}
              {form.carpark && (
                <span className="flex items-center gap-1"><Car size={14} className="text-gray-400" />{form.carpark}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
