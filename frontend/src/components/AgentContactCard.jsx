import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";

export default function AgentContactCard({ agent }) {
  const [showMore, setShowMore] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!agent) return null;

  const initial = agent.name?.charAt(0) || "A";
  const whatsappUrl = `https://wa.me/${agent.whatsapp?.replace(/[^0-9]/g, "")}`;

  return (
    <div className="sticky top-20 max-lg:static">
      {/* Agent card */}
      <div className="glass-medium rounded-xl overflow-hidden">
        {/* Agent info */}
        <div className="p-5">
          <div className="flex items-center gap-3">
            {/* Agent photo or placeholder */}
            {agent.photo && !imgError ? (
              <img
                src={agent.photo}
                alt={agent.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-white/10"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                <span className="text-white text-xl font-bold">{initial}</span>
              </div>
            )}
            <div className="min-w-0">
              <Link
                to={`/agents/${agent.id}`}
                className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1"
              >
                {agent.name}
              </Link>
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {agent.agencyName}
              </p>
            </div>
          </div>

          {/* WhatsApp button */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            <MessageCircle size={18} />
            WhatsApp
            <ExternalLink size={14} className="ml-1 opacity-70" />
          </a>

          {/* Other ways to enquire */}
          <button
            onClick={() => setShowMore(!showMore)}
            className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors py-1"
          >
            Other ways to enquire
            {showMore ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showMore && (
            <div className="mt-2 space-y-2">
              <a
                href={`tel:${agent.phone?.replace(/\s/g, "")}`}
                className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium py-2.5 px-4 rounded-lg transition-colors text-sm"
              >
                <Phone size={16} />
                Call {agent.phone}
              </a>
              <a
                href={`mailto:${agent.email}`}
                className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium py-2.5 px-4 rounded-lg transition-colors text-sm"
              >
                <Mail size={16} />
                Email
              </a>
            </div>
          )}
        </div>

        {/* Agency info section */}
        <div className="bg-indigo-600/90 backdrop-blur-sm text-white p-4">
          <p className="text-sm font-semibold">{agent.agencyName}</p>
          <p className="text-xs text-indigo-200 mt-1">
            {agent.agencyRegNumber}
          </p>
        </div>
      </div>
    </div>
  );
}
