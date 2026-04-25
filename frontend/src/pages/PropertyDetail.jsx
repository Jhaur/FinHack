import { useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  BedDouble,
  Bath,
  Maximize2,
  DollarSign,
  Heart,
  Share2,
  MapPin,
  Check,
  ChevronDown,
  ChevronUp,
  Calendar,
  Hash,
  Home,
  Armchair,
  Clock,
  Train,
  GraduationCap,
  ShoppingBag,
  Stethoscope,
  UtensilsCrossed,
  TreePine,
  ArrowLeft,
} from "lucide-react";
import { properties, agents } from "../data/mockData";
import { useAuth } from "../share/AuthContext";
import ImageGallery from "../components/ImageGallery";
import MortgageCalculator from "../components/MortgageCalculator";
import AgentContactCard from "../components/AgentContactCard";
import PropertyMap from "../components/PropertyMap";

const formatRMFull = (price) =>
  `RM ${price.toLocaleString("en-MY", { minimumFractionDigits: 0 })}`;

const TABS = [
  "Gallery",
  "Overview",
  "Location",
  "Amenities",
  "Mortgage",
  "Price History",
];

const POI_CATEGORIES = [
  { key: "Train", label: "Train", icon: Train },
  { key: "Schools", label: "Schools", icon: GraduationCap },
  { key: "Shopping", label: "Shopping", icon: ShoppingBag },
  { key: "Healthcare", label: "Healthcare", icon: Stethoscope },
  { key: "Food & Drink", label: "Food & Drink", icon: UtensilsCrossed },
  { key: "Parks", label: "Parks", icon: TreePine },
];

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const property = properties.find((p) => p.id === Number(id));

  const [activeTab, setActiveTab] = useState("Overview");
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [activePOICategory, setActivePOICategory] = useState("Train");
  const [shortlisted, setShortlisted] = useState(false);

  const sectionRefs = {
    Gallery: useRef(null),
    Overview: useRef(null),
    Location: useRef(null),
    Amenities: useRef(null),
    Mortgage: useRef(null),
    "Price History": useRef(null),
  };

  const { user } = useAuth();
  const isAgent = user?.role === "seller";

  if (!property) {
    navigate("/properties", { replace: true });
    return null;
  }

  const agent = agents.find((a) => a.id === property.agentId);

  const descriptionLimit = 200;
  const isLongDesc = property.description.length > descriptionLimit;
  const displayedDesc = showFullDesc
    ? property.description
    : property.description.slice(0, descriptionLimit) + (isLongDesc ? "..." : "");

  const visibleAmenities = showAllAmenities
    ? property.amenities
    : property.amenities.slice(0, 4);

  const poiForCategory = property.placesOfInterest.filter(
    (p) => p.category === activePOICategory
  );

  // Find first category that has data if current has none
  const availablePOICategories = POI_CATEGORIES.filter((cat) =>
    property.placesOfInterest.some((p) => p.category === cat.key)
  );

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    sectionRefs[tab]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.name,
          text: `Check out ${property.name} - ${formatRMFull(property.price)}`,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      navigator.clipboard?.writeText(window.location.href);
    }
  };

  const detailItems = [
    { label: "Property Type", value: property.type, icon: Home },
    { label: "Furnishing", value: property.furnishing, icon: Armchair },
    { label: "Tenure", value: property.tenure, icon: Check },
    { label: "Listed Date", value: property.listedDate, icon: Calendar },
    { label: "Listing ID", value: property.listingId, icon: Hash },
    {
      label: "Floor Area",
      value: `${property.floorSize.toLocaleString()} sqft`,
      icon: Maximize2,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Back link */}
      <Link
        to={isAgent ? "/agent/listings" : "/properties"}
        className="inline-flex items-center gap-1 text-sm text-white/60 hover:text-white mb-4"
      >
        <ArrowLeft size={16} /> {isAgent ? "Back to Listings" : "Back to properties"}
      </Link>

      {/* Two-column layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* LEFT COLUMN - Main Content */}
        <div className="flex-1 min-w-0 space-y-6 glass-medium rounded-2xl p-6">
          {/* Image Gallery */}
          <div ref={sectionRefs.Gallery}>
            <ImageGallery images={property.images} propertyName={property.name} />
          </div>

          {/* Property Header + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <MapPin size={14} />
                {property.location}, {property.state}
              </p>
              <p className="text-2xl font-bold text-blue-600 mt-2">
                {formatRMFull(property.price)}
                {property.listingType === "rent" && (
                  <span className="text-sm font-normal text-gray-500"> /month</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShortlisted(!shortlisted)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  shortlisted
                    ? "bg-red-50 border border-red-200 text-red-600"
                    : "glass-light text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Heart size={16} className={shortlisted ? "fill-red-500" : ""} />
                {shortlisted ? "Shortlisted" : "Shortlist"}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg glass-light text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors cursor-pointer"
              >
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>

          {/* Key Stats Bar */}
          <div className="flex flex-wrap gap-4 glass-medium rounded-xl p-4">
            {property.bedrooms != null && (
              <div className="flex items-center gap-2 text-sm text-gray-800">
                <BedDouble size={18} className="text-gray-400" />
                <span className="font-semibold">{property.bedrooms}</span>
                <span className="text-gray-500">Beds</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <Bath size={18} className="text-gray-400" />
              <span className="font-semibold">{property.bathrooms}</span>
              <span className="text-gray-500">Baths</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <Maximize2 size={18} className="text-gray-400" />
              <span className="font-semibold">{property.floorSize.toLocaleString()}</span>
              <span className="text-gray-500">sqft</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-800">
              <DollarSign size={18} className="text-gray-400" />
              <span className="font-semibold">RM {property.psf.toLocaleString()}</span>
              <span className="text-gray-500">PSF</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 overflow-x-auto">
            <div className="flex gap-0 min-w-max">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Overview Section */}
          <div ref={sectionRefs.Overview}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Property Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {detailItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 glass-light rounded-lg p-3"
                >
                  <item.icon size={16} className="text-blue-500 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">{item.label}</p>
                    <p className="text-sm font-medium text-gray-900">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* About / Description */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">About this property</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{displayedDesc}</p>
            {isLongDesc && (
              <button
                onClick={() => setShowFullDesc(!showFullDesc)}
                className="mt-2 text-sm text-blue-600 hover:text-blue-500 font-medium flex items-center gap-1 cursor-pointer"
              >
                {showFullDesc ? "See less" : "See more"}
                {showFullDesc ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>

          {/* Amenities */}
          <div ref={sectionRefs.Amenities}>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Amenities</h2>
            <div className="grid grid-cols-2 gap-2">
              {visibleAmenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 text-sm text-gray-700"
                >
                  <Check size={14} className="text-green-500 shrink-0" />
                  {amenity}
                </div>
              ))}
            </div>
            {property.amenities.length > 4 && (
              <button
                onClick={() => setShowAllAmenities(!showAllAmenities)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-500 font-medium flex items-center gap-1 cursor-pointer"
              >
                {showAllAmenities
                  ? "Show less"
                  : `See all ${property.amenities.length} amenities`}
                {showAllAmenities ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>

          {/* Common Facilities */}
          {property.facilities.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Common Facilities</h2>
              <div className="flex flex-wrap gap-2">
                {property.facilities.map((facility) => (
                  <span
                    key={facility}
                    className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full font-medium"
                  >
                    {facility}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Places of Interest */}
          <div ref={sectionRefs.Location}>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Places of Interest</h2>
            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
              {availablePOICategories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActivePOICategory(cat.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activePOICategory === cat.key
                        ? "bg-blue-600 text-white"
                        : "glass-light text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={14} />
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {/* POI List */}
            <div className="space-y-2">
              {poiForCategory.length > 0 ? (
                poiForCategory.map((poi, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between glass-light rounded-lg p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{poi.name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} />
                        {poi.distance}
                        {poi.walkingTime !== "N/A" && (
                          <>
                            <span className="mx-1">·</span>
                            <Clock size={12} />
                            {poi.walkingTime} walk
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  No places found in this category.
                </p>
              )}
            </div>
          </div>

          {/* Map */}
          <PropertyMap
            location={property.location}
            propertyName={property.name}
            state={property.state}
            pois={property.placesOfInterest}
            activePOICategory={activePOICategory}
          />

          {/* Mortgage Calculator */}
          <div ref={sectionRefs.Mortgage}>
            <MortgageCalculator propertyPrice={property.price} />
          </div>

          {/* Price History Placeholder */}
          <div ref={sectionRefs["Price History"]}>
            <div className="glass-medium rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Price History</h3>
              <p className="text-sm text-gray-400">
                Price history data will be available soon.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Agent Sidebar */}
        <div className="w-full lg:w-80 shrink-0">
          <AgentContactCard agent={agent} />
        </div>
      </div>
    </div>
  );
}