import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { generatePlaceholderColor } from "../share/utils";

export default function ImageGallery({ images = [], propertyName = "" }) {
  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState(new Set());
  const thumbnailRef = useRef(null);

  const safeImages = images.length > 0 ? images : [];
  const total = safeImages.length;

  const prev = useCallback(() => {
    setCurrent((c) => (c === 0 ? total - 1 : c - 1));
  }, [total]);

  const next = useCallback(() => {
    setCurrent((c) => (c === total - 1 ? 0 : c + 1));
  }, [total]);

  const handleImageError = (index) => {
    setFailedImages((prev) => new Set(prev).add(index));
  };

  const openLightbox = () => setLightboxOpen(true);
  const closeLightbox = () => setLightboxOpen(false);

  const selectFromLightbox = (index) => {
    setCurrent(index);
    setLightboxOpen(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        prev();
      } else if (e.key === "ArrowRight") {
        next();
      } else if (e.key === "Escape" && lightboxOpen) {
        closeLightbox();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prev, next, lightboxOpen]);

  // Scroll active thumbnail into view
  useEffect(() => {
    if (thumbnailRef.current) {
      const activeThumb = thumbnailRef.current.children[current];
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [current]);

  const placeholderGradient = generatePlaceholderColor(propertyName.length);
  const initial = propertyName.charAt(0) || "P";

  const renderPlaceholder = (className = "") => (
    <div className={`bg-gradient-to-br ${placeholderGradient} flex items-center justify-center ${className}`}>
      <span className="text-white/60 text-7xl font-light">{initial}</span>
    </div>
  );

  // No images — show placeholder
  if (total === 0) {
    return renderPlaceholder("w-full aspect-[16/9] rounded-lg");
  }

  return (
    <div className="w-full">
      {/* Main Image */}
      <div className="relative group w-full aspect-[16/9] bg-gray-900 rounded-lg overflow-hidden">
        {failedImages.has(current) ? (
          renderPlaceholder("w-full h-full")
        ) : (
          <img
            src={safeImages[current]}
            alt={`${propertyName} - Image ${current + 1}`}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={() => handleImageError(current)}
          />
        )}

        {/* Navigation Arrows */}
        {total > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Image Count Indicator */}
        {total > 1 && (
          <span className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">
            {current + 1} / {total}
          </span>
        )}

        {/* Show All Media Button */}
        {total > 1 && (
          <button
            onClick={openLightbox}
            className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Images size={14} />
            Show all media
          </button>
        )}
      </div>

      {/* Thumbnail Strip */}
      {total > 1 && (
        <div
          ref={thumbnailRef}
          className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-thin"
        >
          {safeImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`flex-shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                i === current
                  ? "border-blue-500 opacity-100"
                  : "border-transparent opacity-60 hover:opacity-90"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              {failedImages.has(i) ? (
                <div className={`w-full h-full bg-gradient-to-br ${placeholderGradient} flex items-center justify-center`}>
                  <span className="text-white/60 text-sm font-light">{initial}</span>
                </div>
              ) : (
                <img
                  src={img}
                  alt={`${propertyName} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={() => handleImageError(i)}
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Overlay */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col overflow-y-auto">
          {/* Lightbox Header */}
          <div className="flex items-center justify-between p-4 sticky top-0 bg-black/80 z-10">
            <h3 className="text-white text-lg font-medium">
              {propertyName} — {total} photos
            </h3>
            <button
              onClick={closeLightbox}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 p-4">
            {safeImages.map((img, i) => (
              <button
                key={i}
                onClick={() => selectFromLightbox(i)}
                className="aspect-[4/3] rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                aria-label={`Select image ${i + 1}`}
              >
                {failedImages.has(i) ? (
                  <div className={`w-full h-full bg-gradient-to-br ${placeholderGradient} flex items-center justify-center`}>
                    <span className="text-white/60 text-2xl font-light">{initial}</span>
                  </div>
                ) : (
                  <img
                    src={img}
                    alt={`${propertyName} - Image ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={() => handleImageError(i)}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
