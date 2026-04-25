import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, Loader2 } from "lucide-react";
import { useAuth } from "../share/AuthContext";
import { sendChatMessage, checkHealth } from "../share/chatApi";

// Fallback auto-replies when backend is offline
const BUYER_REPLIES = [
  { keywords: ["buy", "purchase", "buying"], reply: "You can browse properties for sale from the Buy menu or the Properties page. Use filters to narrow down by location, price, and property type." },
  { keywords: ["rent", "rental", "lease", "tenant"], reply: "Looking to rent? Head to the Properties page and filter by 'Rent' to see all available rental listings with prices in RM per month." },
  { keywords: ["mortgage", "loan", "financing", "calculator"], reply: "Use our Mortgage Calculator on any property detail page to estimate monthly repayments. You can adjust the loan amount, interest rate, and tenure." },
  { keywords: ["agent", "contact", "whatsapp"], reply: "Each property listing has an agent contact card. You can reach agents via WhatsApp, phone, or email directly from the property detail page." },
  { keywords: ["price", "cost", "budget", "afford"], reply: "Use the filter options to set your price range. Properties are listed in RM — for sale prices and monthly rental rates." },
  { keywords: ["location", "area", "where", "state"], reply: "You can search by location, state, or property name using the search bar. We have listings across Johor, Kuala Lumpur, and Selangor." },
  { keywords: ["shortlist", "save", "favourite"], reply: "Click the heart icon on any property card or the 'Shortlist' button on the detail page to save it. You can also save your search filters for quick access later." },
  { keywords: ["guide", "article", "tips"], reply: "Check out our Guides & Insights section from the top nav — we have buying guides, market insights, and news articles to help you make informed decisions." },
  { keywords: ["hi", "hello", "hey"], reply: "Hello! 👋 How can I help you with your property search today?" },
];

const AGENT_REPLIES = [
  { keywords: ["listing", "create", "add", "new"], reply: "To create a new listing, go to My Listings and click the '+ Create Listing' button. You'll go through a 4-step wizard: Location, Details, Media, and Summary." },
  { keywords: ["repost", "boost", "refresh"], reply: "You can repost any listing from My Listings — click the 'Repost' button on the listing card. It costs 2 ad credits per repost." },
  { keywords: ["spotlight", "feature", "promote"], reply: "Spotlight your listing from My Listings — click 'Spotlight' on any listing card. It costs 28 credits and runs for 7 days with priority placement." },
  { keywords: ["credit", "ad credit", "balance"], reply: "Your ad credit balance is shown on the My Listings page header. Credits are used for Repost (2 credits) and Spotlight (28 credits)." },
  { keywords: ["profile", "edit", "agency", "ren"], reply: "Go to My Profile to update your agency info, REN number, profile photo, bio, services, and specialization locations." },
  { keywords: ["insight", "performance", "analytics", "stats", "views"], reply: "Check the Insights page for overall statistics, or go to My Listings and click 'See Details' on any listing to view its individual performance report." },
  { keywords: ["announcement"], reply: "Check the Home page for the latest announcements, or go to the full announcements list from the 'View More' link." },
  { keywords: ["hi", "hello", "hey"], reply: "Hello! 👋 How can I help you manage your listings today?" },
];

const ADMIN_REPLIES = [
  { keywords: ["user", "manage", "suspend", "delete"], reply: "Go to Manage Users from the Dashboard or navigate to /manage-users. You can view, edit, suspend, or delete user accounts there." },
  { keywords: ["content", "article", "publish", "event"], reply: "Go to Manage Content from the Dashboard or navigate to /admin/content. You can create, edit, publish, or unpublish articles, guides, insights, news, and events." },
  { keywords: ["dashboard", "stats", "overview"], reply: "Your Admin Dashboard shows total users, properties, articles, and upcoming events. It also has recent content and user overview sections." },
  { keywords: ["agent", "seller"], reply: "You can view and manage all agent accounts from Manage Users. Filter by role to see agents specifically." },
  { keywords: ["property", "listing"], reply: "Browse all property listings using the Buy/Rent nav link. As admin, you can view all listings but management is done by individual agents." },
  { keywords: ["hi", "hello", "hey"], reply: "Hello! 👋 How can I help you manage the PropView platform today?" },
];

function getFallbackReply(msg, role) {
  const lower = msg.toLowerCase();
  const replies = role === "admin" ? ADMIN_REPLIES : role === "seller" ? AGENT_REPLIES : BUYER_REPLIES;
  for (const entry of replies) {
    if (entry.keywords.some((kw) => lower.includes(kw))) return entry.reply;
  }
  const defaults = {
    admin: "For detailed assistance, check the Admin Dashboard for platform overview, or use Manage Users and Manage Content for specific tasks.",
    seller: "For detailed assistance, check My Listings to manage your properties, or visit Insights for performance analytics.",
    buyer: "For detailed assistance, browse our property listings to get started, or visit Guides & Insights for helpful articles.",
  };
  return defaults[role] || defaults.buyer;
}

export default function ChatWidget() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const getGreeting = () => {
    if (user?.role === "admin") return "Hi! 👋 I'm PropView Assistant. How can I help you manage the platform today?";
    if (user?.role === "seller") return "Hi! 👋 I'm PropView Assistant. How can I help you with your listings today?";
    return "Hi! 👋 I'm PropView Assistant. How can I help you with your property search today?";
  };

  const [messages, setMessages] = useState([
    { from: "bot", text: getGreeting(), time: now() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null);
  const messagesEndRef = useRef(null);

  function now() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Check backend health when widget opens
  useEffect(() => {
    if (open && backendOnline === null) {
      checkHealth().then((h) => setBackendOnline(h.online && h.ollama));
    }
  }, [open, backendOnline]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { from: "user", text, time: now() }]);
    setInput("");
    setLoading(true);

    try {
      let reply;
      if (backendOnline) {
        // Call backend API with conversation history
        reply = await sendChatMessage(text, user?.role || "buyer", user?.name || "User", messages);
      } else {
        // Fallback to local replies
        await new Promise((r) => setTimeout(r, 500));
        reply = getFallbackReply(text, user?.role || "buyer");
      }
      setMessages((prev) => [...prev, { from: "bot", text: reply, time: now() }]);
    } catch (err) {
      setMessages((prev) => [...prev, {
        from: "bot",
        text: `Sorry, I encountered an error: ${err.message}. Please try again or submit a ticket via Help.`,
        time: now(),
      }]);
      // Fallback to offline mode
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button — keep as-is (floats over dark bg) */}
      {!open && (
        <button onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600/80 backdrop-blur-sm shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:bg-blue-600/95 text-white rounded-full flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
          aria-label="Open chat">
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat Window — white glass with dark text */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 h-[480px] glass-heavy backdrop-blur-2xl rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-slide-up">
          {/* Header — keep gradient as-is */}
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">PropView Assistant</p>
                <p className="text-white/70 text-xs">
                  {backendOnline ? "AI-powered · llama3.2" : "Online · Quick replies"}
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 text-white/80 hover:text-white cursor-pointer" aria-label="Close chat">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`flex items-end gap-1.5 max-w-[85%] ${msg.from === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    msg.from === "user" ? "bg-blue-100" : "bg-blue-100"
                  }`}>
                    {msg.from === "user"
                      ? <span className="text-blue-600 text-xs font-semibold">{user?.name?.charAt(0)}</span>
                      : <Bot size={12} className="text-blue-600" />
                    }
                  </div>
                  <div className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.from === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 border border-gray-200 rounded-bl-sm"
                  }`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <p className={`text-xs mt-1 ${msg.from === "user" ? "text-blue-200" : "text-gray-400"}`}>{msg.time}</p>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 size={14} className="animate-spin text-blue-500" />
                  <span className="text-sm text-gray-500">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t border-gray-200 bg-gray-50 shrink-0">
            <div className="flex gap-2">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder={loading ? "Waiting for reply..." : "Type a message..."}
                disabled={loading}
                className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white/60 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50" />
              <button onClick={handleSend} disabled={loading}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                aria-label="Send message">
                <Send size={16} />
              </button>
            </div>
            {backendOnline === false && (
              <p className="text-xs text-amber-600 mt-1.5 text-center">AI offline — using quick replies</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}