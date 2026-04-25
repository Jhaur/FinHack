import { useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, Bath, Maximize2, Car, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { agents } from "../data/mockData";

function formatPrice(price, listingType) {
  const formatted = price.toLocaleString("en-MY");
  if (listingType === "rent") {
    return `RM ${formatted} /mo`;
  }
  return `RM ${formatted}`;
}

export default function PropertyCard({ property, spotlight }) {
  const [imgError, setImgError] = useState(false);
  const agent = agents.find((a) => a.id === property.agentId);
  const agentName = agent ? agent.name : "Unknown Agent";
  const firstImage = property.images?.[0];
  const initial = property.name?.charAt(0) || "P";

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`block rounded-xl overflow-hidden transition-shadow group h-full ${
        spotlight
          ? "bg-gradient-to-b from-indigo-500/10 to-white/80 backdrop-blur-xl border-2 border-indigo-400/40 shadow-lg shadow-indigo-500/10 hover:shadow-xl hover:shadow-indigo-500/20 ring-1 ring-indigo-300/20"
          : "glass-medium hover:shadow-xl hover:shadow-black/15"
      }`}
    >
      <Link to={`/properties/${property.id}`} className="block h-full">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {firstImage && !imgError ? (
          <img
            src={firstImage}
            alt={property.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
            <span className="text-white text-4xl font-bold">{initial}</span>
          </div>
        )}
        {/* Badges — Sale/Rent + Spotlight inline */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              property.listingType === "rent"
                ? "bg-teal-600 text-white"
                : "bg-blue-600 text-white"
            }`}
          >
            {property.listingType === "rent" ? "Rent" : "Sale"}
          </span>
          {spotlight && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500 text-white shadow">
              <Sparkles size={12} /> Spotlight
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        {/* Price */}
        <p className={`text-lg font-bold ${spotlight ? "text-indigo-700" : "text-gray-900"}`}>
          {formatPrice(property.price, property.listingType)}
        </p>

        {/* Name */}
        <h3 className={`text-sm font-semibold mt-1 line-clamp-1 transition-colors ${
          spotlight ? "text-gray-900 group-hover:text-indigo-600" : "text-gray-800 group-hover:text-blue-600"
        }`}>
          {property.name}
        </h3>

        {/* Location */}
        <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">
          {property.location}, {property.state}
        </p>

        {/* Property type */}
        <p className="text-xs text-gray-500 mt-1">{property.type}</p>

        {/* Stats */}
        <div className="flex items-center gap-3 mt-3 text-xs text-gray-700">
          {property.bedrooms != null && (
            <span className="flex items-center gap-1">
              <BedDouble size={14} className="text-gray-500" />
              {property.bedrooms}
            </span>
          )}
          {property.bathrooms != null && (
            <span className="flex items-center gap-1">
              <Bath size={14} className="text-gray-500" />
              {property.bathrooms}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Maximize2 size={14} className="text-gray-500" />
            {property.floorSize?.toLocaleString()} sqft
          </span>
          {property.carpark != null && (
            <span className="flex items-center gap-1">
              <Car size={14} className="text-gray-500" />
              {property.carpark}
            </span>
          )}
        </div>

        {/* Agent */}
        <p className={`text-xs mt-3 pt-2 ${
          spotlight ? "text-gray-500 border-t border-indigo-200" : "text-gray-500 border-t border-gray-200"
        }`}>
          {agentName}
        </p>
      </div>
      </Link>
    </motion.div>
  );
}
