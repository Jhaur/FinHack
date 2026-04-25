import { X, Upload } from "lucide-react";

export default function ImageUpload({ imagePreview, setImagePreview }) {
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemove = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
      {imagePreview ? (
        <div className="relative inline-block">
          <img
            src={imagePreview}
            alt="Preview"
            className="h-[120px] rounded-lg object-cover border border-gray-200"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow cursor-pointer"
            aria-label="Remove image"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label className="flex items-center gap-2 border border-dashed border-gray-300 rounded-lg px-4 py-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors">
          <Upload size={16} className="text-gray-400" />
          <span className="text-sm text-gray-500">Choose an image...</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
