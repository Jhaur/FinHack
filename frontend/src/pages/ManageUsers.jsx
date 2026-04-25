import { useState, useCallback } from "react";
import { ShieldCheck, Store, ShoppingBag, Search, UserX, UserCheck, Pencil, Trash2, X } from "lucide-react";
import { ROLES } from "../share/AuthContext";
import Toast from "../components/Toast";

const INITIAL_USERS = [
  { id: 1, name: "Admin User", email: "admin@propview.com", role: ROLES.ADMIN, status: "active", joinedDate: "2024-01-01" },
  { id: 2, name: "TechHub Official", email: "seller@propview.com", role: ROLES.SELLER, status: "active", joinedDate: "2023-01-15" },
  { id: 3, name: "HomeStyle Living", email: "seller2@propview.com", role: ROLES.SELLER, status: "active", joinedDate: "2023-03-22" },
  { id: 4, name: "John Buyer", email: "buyer@propview.com", role: ROLES.BUYER, status: "active", joinedDate: "2024-06-10" },
  { id: 5, name: "FitGear Pro", email: "fitgear@propview.com", role: ROLES.SELLER, status: "active", joinedDate: "2023-06-10" },
  { id: 6, name: "Sarah Shopper", email: "sarah@example.com", role: ROLES.BUYER, status: "suspended", joinedDate: "2024-09-05" },
  { id: 7, name: "BookWorm Central", email: "bookworm@propview.com", role: ROLES.SELLER, status: "active", joinedDate: "2022-11-05" },
  { id: 8, name: "Benson Neoh", email: "benson@propview.my", role: ROLES.SELLER, status: "active", joinedDate: "2025-01-10" },
  { id: 9, name: "Chester Tan", email: "chester@propview.my", role: ROLES.SELLER, status: "active", joinedDate: "2025-02-15" },
  { id: 10, name: "Ahmad Buyer", email: "ahmad@propview.my", role: ROLES.BUYER, status: "active", joinedDate: "2025-03-20" },
  { id: 11, name: "Mei Ling Wong", email: "meiling@example.com", role: ROLES.BUYER, status: "active", joinedDate: "2025-04-05" },
  { id: 12, name: "Raj Kumar", email: "raj@example.com", role: ROLES.BUYER, status: "suspended", joinedDate: "2025-05-12" },
  { id: 13, name: "Forrest Gan", email: "forrest@propview.my", role: ROLES.SELLER, status: "active", joinedDate: "2025-06-01" },
  { id: 14, name: "Shanny Tan", email: "shanny@propview.my", role: ROLES.SELLER, status: "active", joinedDate: "2025-07-18" },
  { id: 15, name: "Nurul Aisyah", email: "nurul@example.com", role: ROLES.BUYER, status: "active", joinedDate: "2025-08-22" },
];

const roleConfig = {
  [ROLES.ADMIN]: { icon: ShieldCheck, label: "Admin", color: "bg-red-50 text-red-700" },
  [ROLES.SELLER]: { icon: Store, label: "Agent", color: "bg-amber-50 text-amber-700" },
  [ROLES.BUYER]: { icon: ShoppingBag, label: "Buyer", color: "bg-blue-50 text-blue-700" },
};

export default function ManageUsers() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const PAGE_SIZE = 5;

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => setToast({ message: "", type: "success" }), []);

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === "all" || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleStatus = (userId) => {
    const user = users.find((u) => u.id === userId);
    const newStatus = user.status === "active" ? "suspended" : "active";
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, status: newStatus } : u));
    showToast(`${user.name} has been ${newStatus === "active" ? "activated" : "suspended"} successfully.`);
  };

  const handleEdit = (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.elements["mu-name"].value.trim();
    const email = form.elements["mu-email"].value.trim();
    const role = form.elements["mu-role"].value;

    if (!name || !email) {
      showToast("Name and email are required.", "error");
      return;
    }
    if (users.some((u) => u.email === email && u.id !== selectedUser.id)) {
      showToast(`Failed to update: email "${email}" is already used by another user.`, "error");
      return;
    }

    setUsers((prev) => prev.map((u) => u.id === selectedUser.id ? { ...u, name, email, role } : u));
    setModal(null);
    showToast(`User "${name}" updated successfully.`);
  };

  const handleDelete = () => {
    if (selectedUser.role === ROLES.ADMIN) {
      showToast("Failed to delete: cannot remove an admin account.", "error");
      setModal(null);
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id));
    setModal(null);
    showToast(`User "${selectedUser.name}" has been deleted.`, "warning");
  };

  return (
    <div className="space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Manage Users</h1>
          <p className="text-white/50 mt-1">View and manage all users and agents on the platform.</p>
        </div>
      </div>

      <p className="text-xs text-amber-300 bg-amber-500/20 inline-block px-3 py-1 rounded-full">
        Admin can suspend or activate user accounts. Users register their own accounts via Sign Up.
      </p>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2.5 glass-medium rounded-lg text-sm text-gray-700 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <select value={filterRole} onChange={(e) => { setFilterRole(e.target.value); setCurrentPage(1); }}
          className="glass-light rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter by role">
          <option value="all">All Roles</option>
          <option value={ROLES.ADMIN}>Admin</option>
          <option value={ROLES.SELLER}>Agent</option>
          <option value={ROLES.BUYER}>Buyer</option>
        </select>
      </div>

      {/* User Table */}
      <div className="glass-medium rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">User</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Role</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Status</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Joined</th>
                <th className="text-right px-5 py-3 font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((u) => {
                const role = roleConfig[u.role];
                const RoleIcon = role.icon;
                return (
                  <tr key={u.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${role.color}`}>
                        <RoleIcon size={12} /> {role.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${u.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{u.joinedDate}</td>
                    <td className="px-5 py-3.5">
                      {u.role !== ROLES.ADMIN && (
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setSelectedUser(u); setModal("edit"); }}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            aria-label={`Edit ${u.name}`}>
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => toggleStatus(u.id)}
                            className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${u.status === "active" ? "text-red-600 hover:bg-red-50" : "text-green-600 hover:bg-green-50"}`}>
                            {u.status === "active" ? <><UserX size={13} /> Suspend</> : <><UserCheck size={13} /> Activate</>}
                          </button>
                          <button onClick={() => { setSelectedUser(u); setModal("delete"); }}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            aria-label={`Delete ${u.name}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center text-gray-400 py-8">No users found.</p>}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1}
            className="px-4 py-2 text-sm font-medium glass-light rounded-lg text-white/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/20 cursor-pointer">
            Previous
          </button>
          <span className="text-sm text-white/60">Page {safePage} of {totalPages}</span>
          <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages}
            className="px-4 py-2 text-sm font-medium glass-light rounded-lg text-white/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white/20 cursor-pointer">
            Next
          </button>
        </div>
      )}

      {/* Edit User Modal */}
      {modal === "edit" && selectedUser && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-gray-900">Edit User</h2>
              <button onClick={() => setModal(null)} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer" aria-label="Close"><X size={20} /></button>
            </div>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label htmlFor="mu-name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input id="mu-name" type="text" defaultValue={selectedUser.name} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label htmlFor="mu-email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input id="mu-email" type="email" defaultValue={selectedUser.email} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label htmlFor="mu-role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select id="mu-role" defaultValue={selectedUser.role} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value={ROLES.BUYER}>Buyer</option>
                  <option value={ROLES.SELLER}>Agent</option>
                  <option value={ROLES.ADMIN}>Admin</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {modal === "delete" && selectedUser && (
        <div className="fixed inset-0 z-[60] flex items-start md:items-center justify-center pt-16 md:pt-20 bg-black/40 px-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Delete User</h2>
            <p className="text-sm text-gray-500 mt-2">
              Are you sure you want to delete <span className="font-medium text-gray-700">{selectedUser.name}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
