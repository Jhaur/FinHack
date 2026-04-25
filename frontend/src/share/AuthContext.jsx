import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext();

export const ROLES = {
  ADMIN: "admin",
  MEMBER: "member",
};

const PERMISSIONS = {
  [ROLES.ADMIN]: {
    viewDashboard: true,
    manageUsers: true,
    manageContent: true,
    viewInsights: true,
    manageIdeas: true,
  },
  [ROLES.MEMBER]: {
    viewDashboard: true,
    manageUsers: false,
    manageContent: false,
    viewInsights: true,
    manageIdeas: true,
  },
};

const MOCK_USERS = [
  { id: 1, name: "Admin", email: "admin@mtsssss.team", password: "admin123", role: ROLES.ADMIN },
  { id: 2, name: "MT Member", email: "member@mtsssss.team", password: "member123", role: ROLES.MEMBER },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(MOCK_USERS);

  const login = useCallback((email, password) => {
    const found = users.find((u) => u.email === email && u.password === password);
    if (found) {
      const { password: _, ...safeUser } = found;
      setUser(safeUser);
      return { success: true, user: safeUser };
    }
    return { success: false, error: "Invalid email or password" };
  }, [users]);

  const signup = useCallback((name, email, password, role = ROLES.MEMBER) => {
    const exists = users.find((u) => u.email === email);
    if (exists) return { success: false, error: "Email already registered" };
    const newUser = { id: users.length + 1, name, email, password, role };
    setUsers((prev) => [...prev, newUser]);
    const { password: _, ...safeUser } = newUser;
    setUser(safeUser);
    return { success: true, user: safeUser };
  }, [users]);

  const logout = useCallback(() => setUser(null), []);

  const hasPermission = useCallback(
    (permission) => {
      if (!user) return false;
      return PERMISSIONS[user.role]?.[permission] ?? false;
    },
    [user]
  );

  const isRole = useCallback((role) => user?.role === role, [user]);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, hasPermission, isRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
