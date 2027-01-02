import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router";
import { getCurrentUser, storeToken, UNAUTHORIZED_EVENT } from "./api/client";
import { ProtectedRoute } from "./components/protectedroutes";
import { DevLogin } from "./dev/devLogin";
import { AdminUsersPage } from "./features/admin/adminuserpage";
import { DemoLogin } from "./demo/DemoLogin";
import { ForgotPasswordPage } from "./features/auth/forgotpassword";
import { LoginPage } from "./features/auth/loginpage";
import { ResetPasswordPage } from "./features/auth/resetpassword";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import { HomePage } from "./features/HomePage";
import { ProfilePage } from "./features/profile/ProfilePage";
import "./App.css";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentRole, setCurrentRole] = useState<string | null>(getCurrentUser()?.role ?? null);
  const [greeting, setGreeting] = useState<string | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigate = useNavigate();
  const isLoggedIn = getCurrentUser() !== null;

  const refresh = (role?: string | null) => {
    if (role !== undefined) {
      setCurrentRole(role);
      setGreeting(role ? role : null);
    }
    setRefreshKey((k) => k + 1);
  };

  function closeMenu() {
    setIsMenuOpen(false);
  }

  const handleLogout = () => {
    closeMenu();
    storeToken.clear();
    refresh(null);
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    if (!greeting) return;
    const timer = setTimeout(() => setGreeting(null), 2600);
    return () => clearTimeout(timer);
  }, [greeting]);

  useEffect(() => {
    function handleUnauthorized() {
      refresh(null);
      navigate("/", { replace: true });
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [navigate]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-top">
          <Link to="/" className="app-brand" onClick={closeMenu}>
            <h1>EngageTrack2.0</h1>
          </Link>

          {/* menu button for smaller screens */}
          <button type="button" className="hamburgerMenu"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="app-nav"
          >
            {isMenuOpen ? "✕" : "☰"}
          </button>

          <nav id="app-nav" className={`app-nav ${isMenuOpen ? "app-nav-open" : ""}`} aria-label="Main">
            {/* left side: pages */}
            <div className="app-nav-left">
              {currentRole && <Link to="/" className="app-nav-link" onClick={closeMenu}>Home</Link>}
              <Link to="/projects" className="app-nav-link" onClick={closeMenu}>Projects</Link>
              {currentRole === "Admin" && (
                <Link to="/admin/users" className="app-nav-link" onClick={closeMenu}>Users</Link>
              )}
              {currentRole && <Link to="/profile" className="app-nav-link" onClick={closeMenu}>Profile</Link>}
            </div>

            {/* right side: account */}
            <div className="app-nav-right">
              {currentRole ? (
                <>
                  <span className="app-nav-role">{currentRole}</span>
                  <button type="button" className="app-nav-link app-nav-logout" onClick={handleLogout}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/forgot-password" className="app-nav-link" onClick={closeMenu}>Forgot password?</Link>
                  <Link to="/login" className="app-nav-link" onClick={closeMenu}>Log in</Link>
                </>
              )}
            </div>
          </nav>
        </div>

        {import.meta.env.VITE_ENABLE_DEV_AUTH === "true" && (
          <DevLogin onChange={refresh} />
        )}
      </header>

      <DemoLogin onChange={refresh} />

      <main className="app-main">
        <Routes>
            <Route path="/" element={isLoggedIn ? <HomePage /> : <Navigate to="/login" replace />} /> 
            <Route path="/login" element={<LoginPage onLogin={refresh} />} />
            <Route
              path="/projects"
              element={
                <ProtectedRoute currentRole={currentRole}>
                  <ProjectsPage refreshKey={refreshKey} onChanged={() => refresh()} />
                </ProtectedRoute>
              }
            />  
            <Route
              path="/projects/:id"
              element={
                <ProtectedRoute currentRole={currentRole}>
                  <ProjectDetailsPage key={refreshKey} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute currentRole={currentRole}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute currentRole={currentRole} allowedRoles={["Admin"]}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* no matches URL */}
            <Route path="*" element={
              <section>
                <h2>Page not found</h2>
                <p><Link to="/">Go to the home page</Link></p>
              </section>
            }/>
        </Routes>
      </main>

      {greeting && (
        <div className="welcome-backdrop" onClick={() => setGreeting(null)}>
          <div className="welcome-toast" role="status" aria-live="polite">
            <span className="welcome-badge">{greeting}</span>
            <h2>Welcome back!</h2>
            <p>
              You&apos;re signed in as <strong>{greeting}</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}