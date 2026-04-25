import { useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, X } from "lucide-react";

const icons = {
  success: <CheckCircle size={18} className="text-green-500 shrink-0" />,
  error: <XCircle size={18} className="text-red-500 shrink-0" />,
  warning: <AlertTriangle size={18} className="text-amber-500 shrink-0" />,
};

const bgColors = {
  success: "bg-green-50 backdrop-blur-lg border-green-200",
  error: "bg-red-50 backdrop-blur-lg border-red-200",
  warning: "bg-amber-50 backdrop-blur-lg border-amber-200",
};

const textColors = {
  success: "text-green-600",
  error: "text-red-600",
  warning: "text-amber-600",
};

export default function Toast({ message, type = "success", onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className="fixed top-20 right-4 z-[100] animate-slide-in">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg shadow-black/10 ${bgColors[type]} max-w-sm`}>
        {icons[type]}
        <p className={`text-sm flex-1 ${textColors[type]}`}>{message}</p>
        <button onClick={onClose} className="p-0.5 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Dismiss">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
