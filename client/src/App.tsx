<<<<<<< HEAD
import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router";
import { storeToken, UNAUTHORIZED_EVENT } from "./api/client";
import { ProtectedRoute } from "./components/protectedroutes";
import { DevLogin } from "./dev/devLogin";
import { AdminUsersPage } from "./features/admin/adminuserpage";
=======
import { useEffect, useState } from "react"; 
import { Link, Route, Routes, useNavigate } from "react-router";
import { UNAUTHORIZED_EVENT } from "./api/client";
import { DemoLogin } from "./demo/DemoLogin";
>>>>>>> origin/main
import { ForgotPasswordPage } from "./features/auth/forgotpassword";
import { LoginPage } from "./features/auth/loginpage";
import { ResetPasswordPage } from "./features/auth/resetpassword";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import { NavBar } from "./components/NavBar";
import { HomePage } from "./features/HomePage";
import "./App.css";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [greeting, setGreeting] = useState<string | null>(null);
  const navigate = useNavigate();

  const refresh = (role?: string | null) => {
    if (role !== undefined) {
      setCurrentRole(role);
      setGreeting(role ? role : null);
    }
    setRefreshKey((k) => k + 1);
  };

  const handleLogout = () => {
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
<<<<<<< HEAD
        <div className="app-header-top">
          <Link to="/" className="app-brand">
            <h1>EngageTrack2.0</h1>
          </Link>

          <nav className="app-nav">
            <Link to="/projects" className="app-nav-link">
              Projects
            </Link>
            {currentRole === "Admin" && (
              <Link to="/admin/users" className="app-nav-link">
                Users
              </Link>
            )}
            {currentRole ? (
              <>
                <span className="app-nav-role">{currentRole}</span>
                <button
                  type="button"
                  className="app-nav-link app-nav-logout"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/forgot-password" className="app-nav-link">
                  Forgot password?
                </Link>
                <Link to="/login" className="app-nav-link">
                  Log in
                </Link>
              </>
            )}
          </nav>
        </div>

        {import.meta.env.VITE_ENABLE_DEV_AUTH === "true" && (
          <DevLogin onChange={refresh} />
        )}
      </header>

      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <section>
                <h2>Welcome to EngageTrack2.0</h2>
                <p>
                  {currentRole
                    ? `You're logged in as ${currentRole}. Use the navigation bar to get started.`
                    : "Log in using the navigation bar to get started."}
                </p>
              </section>
            }
          />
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
            path="/admin/users"
            element={
              <ProtectedRoute currentRole={currentRole} allowedRoles={["Admin"]}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/login" element={<LoginPage onLogin={refresh} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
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
=======
        <div className="header-top">
            <h1 className="app-title"><Link to="/">EngageTrack</Link></h1>
            <NavBar />
        </div>

        <DemoLogin onChange={refresh} /> 
        <p style={{ marginTop: "0.5rem" }}>
  <Link to="/forgot-password">Forgot password?</Link>
</p>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage refreshKey={refreshKey} onChanged={refresh} />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage key={refreshKey} />} />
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
>>>>>>> origin/main
  );
}