import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, ROLES } from "./share/AuthContext";
import { ContentProvider } from "./share/ContentContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import HomeRedirect from "./components/HomeRedirect";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import FinhackDashboard from "./pages/FinhackDashboard";
import IdeasBoard from "./pages/IdeasBoard";
import Architecture from "./pages/Architecture";
import TeamNotes from "./pages/TeamNotes";
import Insights from "./pages/Insights";
import InsightDetail from "./pages/InsightDetail";
import Settings from "./pages/Settings";
import Help from "./pages/Help";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ContentProvider>
          <Layout>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Home redirect */}
              <Route path="/" element={<HomeRedirect />} />

              {/* Dashboard */}
              <Route path="/dashboard" element={
                <ProtectedRoute><FinhackDashboard /></ProtectedRoute>
              } />

              {/* Ideas Board */}
              <Route path="/ideas" element={
                <ProtectedRoute><IdeasBoard /></ProtectedRoute>
              } />

              {/* Architecture */}
              <Route path="/architecture" element={
                <ProtectedRoute><Architecture /></ProtectedRoute>
              } />

              {/* Team Notes */}
              <Route path="/notes" element={
                <ProtectedRoute><TeamNotes /></ProtectedRoute>
              } />

              {/* Insights (reused) */}
              <Route path="/insights" element={
                <ProtectedRoute><Insights /></ProtectedRoute>
              } />
              <Route path="/insights/:id" element={
                <ProtectedRoute><InsightDetail /></ProtectedRoute>
              } />

              {/* Settings & Help */}
              <Route path="/settings" element={
                <ProtectedRoute><Settings /></ProtectedRoute>
              } />
              <Route path="/help" element={
                <ProtectedRoute><Help /></ProtectedRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
