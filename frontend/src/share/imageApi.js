// Shared image helpers for product images from /storage

const API_BASE = "http://localhost:8000";

/**
 * Build the image URL for a product.
 * Path: /storage/{sellerName}/{productName}/{filename}
 */
export function getProductImageUrl(sellerName, productName, filename) {
  return `${API_BASE}/storage/${encodeURIComponent(sellerName)}/${encodeURIComponent(productName)}/${encodeURIComponent(filename)}`;
}

/**
 * Fetch the list of images for a product from the backend.
 * Returns array of full URLs.
 */
export async function fetchProductImages(sellerName, productName) {
  try {
    const res = await fetch(
      `${API_BASE}/api/images/${encodeURIComponent(sellerName)}/${encodeURIComponent(productName)}`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.images || []).map((path) => `${API_BASE}${path}`);
  } catch {
    return [];
  }
}
