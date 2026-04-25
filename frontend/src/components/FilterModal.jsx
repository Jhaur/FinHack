import { useState, useEffect } from "react";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_FILTERS = {
  propertyTypes: [],
  listingType: null,
  category: null,
  priceMin: null,
  priceMax: null,
  bedrooms: null,
  floorSizeMin: null,
  floorSizeMax: null,
  landSizeMin: null,
  landSizeMax: null,
  psfMin: null,
  psfMax: null,
  carpark: null,
  tenure: null,
  buildYear: null,
  floorLevel: null,
  unitType: null,
  furnishing: null,
  features: [],
  facilities: [],
  keyword: "",
};

const FEATURES = [
  "Aircon",
  "Balcony",
  "Bath Tub",
  "Corner Unit",
  "Helper's Room",
  "Private Pool",
  "Renovated",
  "Terrace",
];

const FACILITIES = ["Gym", "Parking", "Swimming Pool", "Tennis Court"];

const FURNISHING_OPTIONS = [
  "Unfurnished",
  "Partially Furnished",
  "Fully Furnished",
];

const FLOOR_LEVELS = ["Low Floor", "Mid Floor", "High Floor"];

const UNIT_TYPES = ["Corner", "Intermediate", "End Lot", "Detached"];

const PROPERTY_TYPE_GROUPS = [
  {
    label: "Apartment / Condo / Service Residence",
    types: ["Condominium", "Serviced Residence", "Flat"],
  },
  {
    label: "Semi-Detached House",
    types: ["Semi Detached House"],
  },
  {
    label: "Terrace / Link House",
    types: ["2-Storey Terrace House", "Townhouse"],
  },
  {
    label: "Bungalow / Villa",
    types: ["Bungalow"],
  },
  {
    label: "Commercial / Industrial",
    types: ["Factory"],
  },
];

export default function FilterModal({ open, onClose, filters, onApply, onClear }) {
  const [local, setLocal] = useState({ ...DEFAULT_FILTERS });

  // Sync internal state from props when modal opens
  useEffect(() => {
    if (open) {
      setLocal({ ...DEFAULT_FILTERS, ...filters });
    }
  }, [open]);

  const set = (key, value) => setLocal((prev) => ({ ...prev, [key]: value }));
  const toggleArrayItem = (key, item) => {
    setLocal((prev) => ({
      ...prev,
      [key]: prev[key].includes(item)
        ? prev[key].filter((i) => i !== item)
        : [...prev[key], item],
    }));
  };
  const handleApply = () => onApply(local);
  const handleClear = () => {
    setLocal({ ...DEFAULT_FILTERS });
    onClear?.();
  };

  const numVal = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/30 backdrop-blur-sm"
        >
          {/* Mobile: full-screen, Desktop: centered overlay */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="glass-heavy backdrop-blur-2xl w-full h-[calc(100vh-4rem)] md:h-auto md:max-h-[80vh] md:max-w-2xl md:rounded-xl md:shadow-xl md:mx-4 flex flex-col"
          >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            aria-label="Close filters"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Buy / Rent toggle */}
          <Section label="Listing Type">
            <ToggleGroup
              options={[
                { value: "buy", label: "Buy" },
                { value: "rent", label: "Rent" },
              ]}
              value={local.listingType}
              onChange={(v) => set("listingType", local.listingType === v ? null : v)}
            />
          </Section>

          {/* Residential / Commercial toggle */}
          <Section label="Category">
            <ToggleGroup
              options={[
                { value: "residential", label: "Residential" },
                { value: "commercial", label: "Commercial" },
              ]}
              value={local.category}
              onChange={(v) => set("category", local.category === v ? null : v)}
            />
          </Section>

          {/* Property Type — grouped checkboxes */}
          <Section label="Property Type">
            <PropertyTypeGroups
              selected={local.propertyTypes}
              onChange={(types) => set("propertyTypes", types)}
            />
          </Section>

          {/* Price Range */}
          <Section label="Price Range (RM)">
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                placeholder="Min"
                value={local.priceMin}
                onChange={(v) => set("priceMin", numVal(v))}
              />
              <NumberInput
                placeholder="Max"
                value={local.priceMax}
                onChange={(v) => set("priceMax", numVal(v))}
              />
            </div>
          </Section>

          {/* Bedrooms */}
          <Section label="Bedrooms">
            <select
              value={local.bedrooms ?? ""}
              onChange={(e) => set("bedrooms", numVal(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n === 10 ? "10+" : n}
                </option>
              ))}
            </select>
          </Section>

          {/* Floor Size */}
          <Section label="Floor Size (sqft)">
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                placeholder="Min"
                value={local.floorSizeMin}
                onChange={(v) => set("floorSizeMin", numVal(v))}
              />
              <NumberInput
                placeholder="Max"
                value={local.floorSizeMax}
                onChange={(v) => set("floorSizeMax", numVal(v))}
              />
            </div>
          </Section>

          {/* Land Size */}
          <Section label="Land Size (sqft)">
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                placeholder="Min"
                value={local.landSizeMin}
                onChange={(v) => set("landSizeMin", numVal(v))}
              />
              <NumberInput
                placeholder="Max"
                value={local.landSizeMax}
                onChange={(v) => set("landSizeMax", numVal(v))}
              />
            </div>
          </Section>

          {/* PSF */}
          <Section label="PSF (RM/sqft)">
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                placeholder="Min"
                value={local.psfMin}
                onChange={(v) => set("psfMin", numVal(v))}
              />
              <NumberInput
                placeholder="Max"
                value={local.psfMax}
                onChange={(v) => set("psfMax", numVal(v))}
              />
            </div>
          </Section>

          {/* Carpark */}
          <Section label="Carpark">
            <select
              value={local.carpark ?? ""}
              onChange={(e) => set("carpark", numVal(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n === 5 ? "5+" : n}
                </option>
              ))}
            </select>
          </Section>

          {/* Tenure */}
          <Section label="Tenure">
            <ToggleGroup
              options={[
                { value: "Freehold", label: "Freehold" },
                { value: "Leasehold", label: "Leasehold" },
              ]}
              value={local.tenure}
              onChange={(v) => set("tenure", local.tenure === v ? null : v)}
            />
          </Section>

          {/* Build Year */}
          <Section label="Build Year">
            <NumberInput
              placeholder="From year (e.g. 2020)"
              value={local.buildYear}
              onChange={(v) => set("buildYear", numVal(v))}
            />
          </Section>

          {/* Floor Level */}
          <Section label="Floor Level">
            <select
              value={local.floorLevel || ""}
              onChange={(e) => set("floorLevel", e.target.value || null)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              {FLOOR_LEVELS.map((fl) => (
                <option key={fl} value={fl}>
                  {fl}
                </option>
              ))}
            </select>
          </Section>

          {/* Unit Type */}
          <Section label="Unit Type">
            <select
              value={local.unitType || ""}
              onChange={(e) => set("unitType", e.target.value || null)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              {UNIT_TYPES.map((ut) => (
                <option key={ut} value={ut}>
                  {ut}
                </option>
              ))}
            </select>
          </Section>

          {/* Unit Features */}
          <Section label="Unit Features">
            <div className="flex flex-wrap gap-2">
              {FEATURES.map((feat) => (
                <ChipToggle
                  key={feat}
                  label={feat}
                  active={local.features.includes(feat)}
                  onClick={() => toggleArrayItem("features", feat)}
                />
              ))}
            </div>
          </Section>

          {/* Facilities */}
          <Section label="Facilities">
            <div className="flex flex-wrap gap-2">
              {FACILITIES.map((fac) => (
                <ChipToggle
                  key={fac}
                  label={fac}
                  active={local.facilities.includes(fac)}
                  onClick={() => toggleArrayItem("facilities", fac)}
                />
              ))}
            </div>
          </Section>

          {/* Furnishing */}
          <Section label="Furnishing">
            <div className="flex flex-wrap gap-2">
              {FURNISHING_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => set("furnishing", local.furnishing === opt ? null : opt)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer border ${
                    local.furnishing === opt
                      ? "bg-blue-600 text-white border-blue-500/50"
                      : "bg-white/60 text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </Section>

          {/* Keyword */}
          <Section label="Keyword">
            <input
              type="text"
              placeholder="Search by keyword..."
              value={local.keyword}
              onChange={(e) => set("keyword", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Section>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200 shrink-0">
          <button
            onClick={handleClear}
            className="glass-light px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Clear
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}


/* ── Helper components ── */

function Section({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {children}
    </div>
  );
}

function ToggleGroup({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer border ${
            value === opt.value
              ? "bg-blue-600 text-white border-blue-500/50"
              : "bg-white/60 text-gray-600 border-gray-200 hover:bg-gray-50"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function NumberInput({ placeholder, value, onChange }) {
  return (
    <input
      type="number"
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white/60 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    />
  );
}

function ChipToggle({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer border ${
        active
          ? "bg-blue-600 text-white border-blue-500/50"
          : "bg-white/60 text-gray-600 border-gray-200 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}

function PropertyTypeGroups({ selected, onChange }) {
  const [expandedGroup, setExpandedGroup] = useState(null);

  const allSelected = selected.length === 0;

  const toggleType = (type) => {
    if (selected.includes(type)) {
      onChange(selected.filter((t) => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  const toggleGroup = (group) => {
    const groupTypes = group.types;
    const allGroupSelected = groupTypes.every((t) => selected.includes(t));
    if (allGroupSelected) {
      onChange(selected.filter((t) => !groupTypes.includes(t)));
    } else {
      const newSelected = [...new Set([...selected, ...groupTypes])];
      onChange(newSelected);
    }
  };

  const selectAll = () => onChange([]);

  const isGroupSelected = (group) => group.types.every((t) => selected.includes(t));
  const isGroupPartial = (group) => group.types.some((t) => selected.includes(t)) && !isGroupSelected(group);

  return (
    <div className="space-y-1">
      {/* All Types option */}
      <button
        onClick={selectAll}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
          allSelected ? "bg-gray-50 text-blue-600 font-medium" : "text-gray-700 hover:bg-gray-50"
        }`}
      >
        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
          allSelected ? "border-blue-500 bg-blue-500" : "border-gray-300"
        }`}>
          {allSelected && <span className="w-2 h-2 bg-white rounded-full" />}
        </span>
        All Types
      </button>

      {/* Grouped types */}
      {PROPERTY_TYPE_GROUPS.map((group) => {
        const isExpanded = expandedGroup === group.label;
        const groupSelected = isGroupSelected(group);
        const groupPartial = isGroupPartial(group);
        const hasSingleType = group.types.length === 1;

        return (
          <div key={group.label} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Group header */}
            <button
              onClick={() => {
                if (hasSingleType) {
                  toggleType(group.types[0]);
                } else {
                  setExpandedGroup(isExpanded ? null : group.label);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                groupSelected || groupPartial ? "bg-gray-50" : "hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  groupSelected ? "border-blue-500 bg-blue-500" : groupPartial ? "border-blue-400 bg-blue-400" : "border-gray-300"
                }`}>
                  {(groupSelected || groupPartial) && <span className="w-2 h-2 bg-white rounded-full" />}
                </span>
                <span className={`${groupSelected || groupPartial ? "text-blue-600 font-medium" : "text-gray-700"}`}>
                  {group.label}
                </span>
              </div>
              {!hasSingleType && (
                isExpanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />
              )}
            </button>

            {/* Expanded sub-types */}
            {isExpanded && !hasSingleType && (
              <div className="border-t border-gray-200 bg-gray-50 px-3 py-2 space-y-1">
                {/* Select all in group */}
                <button
                  onClick={() => toggleGroup(group)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                    groupSelected ? "border-blue-500 bg-blue-500" : "border-gray-300"
                  }`}>
                    {groupSelected && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </span>
                  Select all
                </button>

                {group.types.map((type) => (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      selected.includes(type) ? "border-blue-500 bg-blue-500" : "border-gray-300"
                    }`}>
                      {selected.includes(type) && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}