import { useEffect, useState } from "react"; 
import { Link, Route, Routes, useNavigate } from "react-router";
import { UNAUTHORIZED_EVENT } from "./api/client";
import { DevLogin } from "./dev/devLogin";
import { ForgotPasswordPage } from "./features/auth/forgotpassword";
import { ResetPasswordPage } from "./features/auth/resetpassword";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import "./App.css";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();
  const refresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    function handleUnauthorized() {
      refresh();
      navigate("/", { replace: true });
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [navigate]);

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>EngageTrack2.0</h1> 

        <DevLogin onChange={refresh} /> 
        <p style={{ marginTop: "0.5rem" }}>
  <Link to="/forgot-password">Forgot password?</Link>
</p>
      </header>

      <Routes>
        <Route path="/" element={<ProjectsPage refreshKey={refreshKey} onChanged={refresh} />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage key={refreshKey} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Routes>
    </main>
  );
}