import { useState, useMemo, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { properties, mockFaqs } from "../data/mockData";
import { useContent } from "../share/ContentContext";
import PropertyCard from "../components/PropertyCard";
import FilterModal from "../components/FilterModal";

const TABS = [
  { key: "all", label: "All" },
  { key: "new", label: "New Projects" },
  { key: "auction", label: "Auction" },
];

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "price-low", label: "Price (Low to High)" },
  { value: "price-high", label: "Price (High to Low)" },
  { value: "newest", label: "Newest" },
];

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

const SPOTLIGHTED_IDS = new Set([1, 3]);

export default function PropertyList() {
  const [searchParams] = useSearchParams();
  const { newsArticles } = useContent();

  // Read URL params for pre-setting filters
  const urlListingType = searchParams.get("listingType") || null;
  const urlCategory = searchParams.get("category") || null;
  const urlTab = searchParams.get("tab") || null;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(
    urlTab === "new" ? "new" : urlTab === "auction" ? "auction" : "all"
  );
  const [sortBy, setSortBy] = useState("default");
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    ...DEFAULT_FILTERS,
    listingType: urlListingType === "buy" || urlListingType === "rent" ? urlListingType : null,
    category: urlCategory === "residential" || urlCategory === "commercial" ? urlCategory : null,
  });
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [saveToast, setSaveToast] = useState(false);

  // Re-sync state when URL params change
  useEffect(() => {
    const newListingType = searchParams.get("listingType") || null;
    const newCategory = searchParams.get("category") || null;
    const newTab = searchParams.get("tab") || null;

    setActiveTab(newTab === "new" ? "new" : newTab === "auction" ? "auction" : "all");
    setAdvancedFilters((prev) => ({
      ...prev,
      listingType: newListingType === "buy" || newListingType === "rent" ? newListingType : null,
      category: newCategory === "residential" || newCategory === "commercial" ? newCategory : null,
    }));
  }, [searchParams]);

  // Determine listing type label for count display
  const listingLabel = advancedFilters.listingType === "rent" ? "Rent" : "Sale/Rent";

  // Filter properties
  const filteredProperties = useMemo(() => {
    let result = [...properties];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.location.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q)
      );
    }

    if (activeTab === "new") {
      result = result.filter((p) => {
        const year = p.buildYear;
        return year && year >= 2024;
      });
    } else if (activeTab === "auction") {
      result = result.filter((p) => p.listingType === "auction");
    }

    if (advancedFilters.listingType) {
      const lt = advancedFilters.listingType === "buy" ? "sale" : advancedFilters.listingType;
      result = result.filter((p) => p.listingType === lt);
    }

    if (advancedFilters.category) {
      result = result.filter((p) => p.category === advancedFilters.category);
    }

    if (advancedFilters.propertyTypes.length > 0) {
      result = result.filter((p) => advancedFilters.propertyTypes.includes(p.type));
    }

    if (advancedFilters.priceMin != null) {
      result = result.filter((p) => p.price >= advancedFilters.priceMin);
    }
    if (advancedFilters.priceMax != null) {
      result = result.filter((p) => p.price <= advancedFilters.priceMax);
    }

    if (advancedFilters.bedrooms != null) {
      result = result.filter((p) => p.bedrooms != null && p.bedrooms >= advancedFilters.bedrooms);
    }

    if (advancedFilters.floorSizeMin != null) {
      result = result.filter((p) => p.floorSize >= advancedFilters.floorSizeMin);
    }
    if (advancedFilters.floorSizeMax != null) {
      result = result.filter((p) => p.floorSize <= advancedFilters.floorSizeMax);
    }

    if (advancedFilters.landSizeMin != null) {
      result = result.filter((p) => p.landSize != null && p.landSize >= advancedFilters.landSizeMin);
    }
    if (advancedFilters.landSizeMax != null) {
      result = result.filter((p) => p.landSize != null && p.landSize <= advancedFilters.landSizeMax);
    }

    if (advancedFilters.psfMin != null) {
      result = result.filter((p) => p.psf >= advancedFilters.psfMin);
    }
    if (advancedFilters.psfMax != null) {
      result = result.filter((p) => p.psf <= advancedFilters.psfMax);
    }

    if (advancedFilters.carpark != null) {
      result = result.filter((p) => p.carpark >= advancedFilters.carpark);
    }

    if (advancedFilters.tenure) {
      result = result.filter((p) => p.tenure === advancedFilters.tenure);
    }

    if (advancedFilters.buildYear != null) {
      result = result.filter((p) => p.buildYear != null && p.buildYear >= advancedFilters.buildYear);
    }

    if (advancedFilters.floorLevel) {
      result = result.filter((p) => p.floorLevel === advancedFilters.floorLevel);
    }

    if (advancedFilters.unitType) {
      result = result.filter((p) => p.unitType === advancedFilters.unitType);
    }

    if (advancedFilters.furnishing) {
      result = result.filter((p) => p.furnishing === advancedFilters.furnishing);
    }

    if (advancedFilters.features.length > 0) {
      result = result.filter((p) =>
        advancedFilters.features.every((f) => p.amenities.includes(f))
      );
    }

    if (advancedFilters.facilities.length > 0) {
      result = result.filter((p) =>
        advancedFilters.facilities.every((f) => p.facilities.includes(f))
      );
    }

    if (advancedFilters.keyword.trim()) {
      const kw = advancedFilters.keyword.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(kw) ||
          p.location.toLowerCase().includes(kw) ||
          p.description.toLowerCase().includes(kw)
      );
    }

    return result;
  }, [searchQuery, activeTab, advancedFilters]);

  // Sort properties
  const sortedProperties = useMemo(() => {
    const sorted = [...filteredProperties];
    switch (sortBy) {
      case "price-low":
        return sorted.sort((a, b) => a.price - b.price);
      case "price-high":
        return sorted.sort((a, b) => b.price - a.price);
      case "newest":
        return sorted.sort((a, b) => new Date(b.listedDate) - new Date(a.listedDate));
      default:
        return sorted;
    }
  }, [filteredProperties, sortBy]);

  const handleApplyFilters = (filters) => {
    setAdvancedFilters(filters);
    setFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    setAdvancedFilters({ ...DEFAULT_FILTERS });
  };

  const handleSaveSearch = () => {
    const searchState = {
      searchQuery,
      activeTab,
      sortBy,
      advancedFilters,
    };
    localStorage.setItem("propview_saved_search", JSON.stringify(searchState));
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Search bar + Filter + Save Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by location, area, or property name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass-medium backdrop-blur-lg rounded-xl text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            aria-label="Search properties"
          />
        </div>
        <button
          onClick={() => setFilterModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 glass-light rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
        <button
          onClick={handleSaveSearch}
          className="flex items-center gap-2 px-4 py-2.5 glass-light rounded-xl text-sm font-medium text-blue-600 hover:bg-gray-50 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Bookmark size={16} />
          Save Search
        </button>
      </div>

      {/* Toast notification */}
      {saveToast && (
        <div className="fixed top-20 right-4 z-50 bg-green-50 backdrop-blur-lg border border-green-200 text-green-600 px-4 py-2 rounded-lg shadow-lg text-sm animate-fade-in">
          Search saved successfully!
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-white/20">
        <div className="flex gap-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-3 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? "text-white border-b-2 border-indigo-400 bg-white/10 px-3 rounded-t-lg"
                  : "text-white/50 hover:text-white/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count + Sort */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-sm text-white/60">
          <span className="font-semibold text-white">
            {sortedProperties.length}
          </span>{" "}
          Properties for {listingLabel} in Malaysia
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/50 font-medium">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm glass-light rounded-lg px-3 py-1.5 text-gray-700 cursor-pointer hover:bg-gray-50 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none pr-8"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: "right 0.5rem center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "1.5em 1.5em",
            }}
            aria-label="Sort properties"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Spotlight Listings Section */}
      {(() => {
        const spotlightListings = sortedProperties.filter((p) => SPOTLIGHTED_IDS.has(p.id));
        const regularListings = sortedProperties.filter((p) => !SPOTLIGHTED_IDS.has(p.id));

        return (
          <>
            {spotlightListings.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-400" />
                  <h2 className="text-sm font-semibold text-white/80 uppercase tracking-wider">Spotlight Listings</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {spotlightListings.map((property) => (
                    <PropertyCard key={property.id} property={property} spotlight />
                  ))}
                </div>
              </div>
            )}

            {/* All Listings */}
            {spotlightListings.length > 0 && regularListings.length > 0 && (
              <div className="flex items-center gap-2 pt-2">
                <h2 className="text-sm font-semibold text-white/80">All Listings</h2>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {regularListings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {sortedProperties.length === 0 && (
              <p className="text-center text-gray-400 py-10">
                No properties found matching your criteria.
              </p>
            )}
          </>
        );
      })()}

      {/* FAQ Section */}
      <section className="mt-12 pt-8 border-t border-white/20">
        <h2 className="text-lg font-semibold text-white mb-4">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          {mockFaqs.map((faq) => (
            <div
              key={faq.id}
              className="glass-medium rounded-lg overflow-hidden"
            >
              <button
                onClick={() => toggleFaq(faq.id)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
                aria-expanded={expandedFaq === faq.id}
              >
                <span>{faq.question}</span>
                {expandedFaq === faq.id ? (
                  <ChevronUp size={16} className="text-gray-400 shrink-0 ml-2" />
                ) : (
                  <ChevronDown size={16} className="text-gray-400 shrink-0 ml-2" />
                )}
              </button>
              {expandedFaq === faq.id && (
                <div className="px-4 pb-3 text-sm text-gray-600 leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Property News Section */}
      <section className="mt-8 pt-8 border-t border-white/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Newspaper size={20} className="text-white/80" />
            <h2 className="text-lg font-semibold text-white">
              Property News
            </h2>
          </div>
          <Link to="/news" className="text-sm text-indigo-300 hover:text-indigo-200 font-medium">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {newsArticles.slice(0, 4).map((article) => (
            <Link
              key={article.id}
              to={`/news/${article.id}`}
              className="glass-medium rounded-lg p-4 hover:shadow-xl hover:shadow-black/15 transition-shadow group"
            >
              <span className="inline-block text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mb-2">
                News
              </span>
              <h3 className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                {article.title}
              </h3>
              <p className="text-xs text-gray-500 mb-2">{article.date}</p>
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                {article.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FilterModal */}
      <FilterModal
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        filters={advancedFilters}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />
    </div>
  );
}