// src/App.jsx
import React, { useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import Dashboard from "./components/Dashboard";
import RecoveryForm from "./components/RecoveryForm";
import Auth from "./components/Auth";
import LandingPage from "./components/LandingPage";
import Onboarding from "./components/Onboarding";

// A helper component to protect routes
const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/auth" />;
};

const AppContent = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sleek, minimal navbar only shows if logged in */}
      {user && (
        <nav className="px-6 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <Link
              to="/"
              className="text-lg font-bold tracking-tighter text-gray-900"
            >
              FitRecover
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">{user.name}</span>
              <button
                onClick={logout}
                className="text-sm font-medium text-gray-500 transition-colors hover:text-black"
              >
                Logout
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* Main layout wrapper */}
      <main className={user ? "pb-12" : ""}>
        <Routes>
          {/* Traffic Director Route */}
          <Route path="/" element={user ? <Dashboard /> : <LandingPage />} />

          {/* Onboarding Flow: Redirect if already logged in */}
          <Route
            path="/onboarding"
            element={user ? <Navigate to="/" /> : <Onboarding />}
          />

          {/* Standard Auth */}
          <Route path="/auth" element={user ? <Navigate to="/" /> : <Auth />} />

          {/* Protected App Routes */}
          <Route
            path="/log"
            element={
              <ProtectedRoute>
                <RecoveryForm />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
