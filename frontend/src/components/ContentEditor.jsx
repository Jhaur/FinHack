import { useState } from "react";
import { Upload, Eye, EyeOff, FileText } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

export default function ContentEditor({ id, label, defaultValue, rows = 8 }) {
  const [preview, setPreview] = useState(false);
  const [value, setValue] = useState(defaultValue || "");

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text === "string") {
        setValue(text);
        // Also update the hidden textarea
        const textarea = document.getElementById(id);
        if (textarea) {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
          nativeInputValueSetter.call(textarea, text);
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="flex items-center gap-1.5">
          {/* Upload .md file */}
          <label className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 cursor-pointer px-2 py-1 rounded hover:bg-blue-50 transition-colors">
            <Upload size={12} />
            <span>.md file</span>
            <input type="file" accept=".md,.txt,.markdown" onChange={handleFileUpload} className="hidden" />
          </label>
          {/* Preview toggle */}
          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors cursor-pointer ${
              preview ? "text-blue-700 bg-blue-50" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            {preview ? <EyeOff size={12} /> : <Eye size={12} />}
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
      </div>

      {preview ? (
        <div className="border border-gray-200 rounded-lg px-4 py-3 min-h-[120px] bg-white overflow-auto max-h-[400px]">
          {value ? (
            <MarkdownRenderer content={value} />
          ) : (
            <p className="text-sm text-gray-400 italic">Nothing to preview</p>
          )}
        </div>
      ) : (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Write in plain text or Markdown format. You can also upload a .md file."
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y bg-white"
        />
      )}

      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
        <FileText size={10} />
        Supports Markdown: **bold**, *italic*, tables, lists, headings, links, code blocks
      </p>
    </div>
  );
}
