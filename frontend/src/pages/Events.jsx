import { useState, useEffect } from "react";
import { MapPin, Share2, Plus, Pencil, Trash2, X } from "lucide-react";
import { useContent } from "../share/ContentContext";
import { useAuth } from "../share/AuthContext";
import ImageUpload from "../components/ImageUpload";
import ContentEditor from "../components/ContentEditor";

export default function Events() {
  const { events, addEvent, updateEvent, deleteEvent } = useContent();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (modal === "edit" && selectedItem) {
      setImagePreview(selectedItem.image || null);
    } else if (modal === "create") {
      setImagePreview(null);
    }
  }, [modal, selectedItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      title: f.elements["f-title"].value.trim(),
      description: f.elements["f-description"].value.trim(),
      date: f.elements["f-date"].value,
      time: f.elements["f-time"].value.trim(),
      location: f.elements["f-location"].value.trim(),
      type: f.elements["f-type"].value,
      registrationUrl: "#",
      image: imagePreview,
    };
    if (modal === "create") addEvent(data);
    else updateEvent(selectedItem.id, data);
    setModal(null);
  };

  return (
    <div className="space-y-0 -mx-4 sm:-mx-6 -mt-6">
      {/* Top bar */}
      <div className="glass-medium border-b border-gray-200 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-bold text-gray-900">EXHIBIT WITH US!</p>
            <p className="text-xs text-gray-500">Showcase your projects with PropView</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer">
              <Share2 size={14} /> Share
            </button>
            <a href="#" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
              EXHIBIT WITH US TODAY!
            </a>
          </div>
        </div>
      </div>

      {/* Hero banner */}
      <div className="relative bg-gradient-to-br from-blue-800 to-blue-950 overflow-hidden">
        <div className="aspect-[3/1] min-h-[200px] max-h-[400px] flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/30 text-lg">Event Banner Image Placeholder</span>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 text-center">
          <p className="text-white text-lg sm:text-2xl font-semibold italic leading-relaxed max-w-3xl mx-auto">
            Get ready for the upcoming PropView Fairs 2026 – your gateway to discovering the best property deals across the region!
          </p>
        </div>
      </div>

      {/* Event list */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {isAdmin && (
          <div className="flex justify-end">
            <button onClick={() => { setSelectedItem(null); setModal("create"); }}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer">
              <Plus size={15} /> Add Event
            </button>
          </div>
        )}

        {events.map((event) => {
          const dateObj = new Date(event.date);
          const day = dateObj.getDate();
          const month = dateObj.toLocaleString("en-MY", { month: "short" });

          return (
            <div key={event.id} className="glass-medium rounded-xl overflow-hidden hover:shadow-xl hover:shadow-black/15 transition-shadow relative">
              <div className="flex flex-col md:flex-row">
                <div className="relative md:w-[380px] shrink-0">
                  <div className="aspect-[4/3] md:aspect-auto md:h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    {event.image ? (
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-400 text-sm">Event Image Placeholder</span>
                    )}
                  </div>
                  <div className="absolute top-3 left-3 bg-blue-600 text-white rounded-lg px-3 py-1.5 text-center shadow-lg">
                    <p className="text-2xl font-bold leading-none">{day}</p>
                    <p className="text-xs font-medium uppercase">{month}</p>
                  </div>
                </div>
                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-lg font-bold text-gray-900">{event.title}</h2>
                      {event.type === "collaboration" && (
                        <span className="text-xs font-medium bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">Collaboration</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-3">
                      <MapPin size={14} className="shrink-0" />{event.location}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed mb-1">{event.description.split("\n")[0]}</p>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {event.description.length > 150 ? event.description.slice(0, 150) + "..." : event.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">{event.time}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <a href={event.registrationUrl} className="inline-flex items-center gap-1.5 px-5 py-2 glass-light rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                      Read More
                    </a>
                  </div>
                </div>
              </div>
              {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-1">
                  <button onClick={() => { setSelectedItem(event); setModal("edit"); }}
                    className="p-1.5 bg-white/90 hover:bg-blue-50 text-gray-500 hover:text-blue-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Edit"><Pencil size={14} /></button>
                  <button onClick={() => setDeleteTarget(event)}
                    className="p-1.5 bg-white/90 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg shadow-sm transition-colors cursor-pointer" aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          );
        })}

        {events.length === 0 && <p className="text-center text-gray-400 py-10">No upcoming events.</p>}
      </div>

      {/* Create/Edit Modal */}
      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">{modal === "create" ? "Add Event" : "Edit Event"}</h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Inp id="f-title" label="Title" defaultValue={selectedItem?.title} />
              <ContentEditor id="f-description" label="Description" defaultValue={selectedItem?.description} />
              <Inp id="f-date" label="Date" type="date" defaultValue={selectedItem?.date} />
              <Inp id="f-time" label="Time" defaultValue={selectedItem?.time} placeholder="e.g. 10:00 AM - 6:00 PM" />
              <Inp id="f-location" label="Location" defaultValue={selectedItem?.location} />
              <div>
                <label htmlFor="f-type" className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select id="f-type" defaultValue={selectedItem?.type || "self-hosted"} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="self-hosted">Self-hosted</option>
                  <option value="collaboration">Collaboration</option>
                </select>
              </div>
              <ImageUpload imagePreview={imagePreview} setImagePreview={setImagePreview} />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer">{modal === "create" ? "Create" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={22} className="text-red-500" /></div>
            <h2 className="text-lg font-semibold text-gray-900">Delete Event</h2>
            <p className="text-sm text-gray-500 mt-2">Delete <span className="font-medium text-gray-700">{deleteTarget.title}</span>?</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer">Cancel</button>
              <button onClick={() => { deleteEvent(deleteTarget.id); setDeleteTarget(null); }} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Inp({ id, label, defaultValue, placeholder, type = "text" }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input id={id} type={type} defaultValue={defaultValue || ""} placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  );
}