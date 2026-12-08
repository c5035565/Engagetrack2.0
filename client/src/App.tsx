import { useState } from "react";
import { Route, Routes } from "react-router";
import { storeToken } from "./api/client";
import { LoginForm, type AuthUser } from "./features/auth/LoginForm";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import "./App.css";

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem("engagetrack.user");
    const token = storeToken.get();
    if (!raw || !token) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  function handleLoginSuccess(loggedInUser: AuthUser) {
    setUser(loggedInUser);
    refresh();
  }

  function handleLogout() {
    storeToken.clear();
    localStorage.removeItem("engagetrack.user");
    setUser(null);
  }

  if (!user) {
    return (
      <main className="app-shell app-shell--auth">
        <header className="app-brand">
          <h1>EngageTrack2.0</h1>
        </header>
        <LoginForm onSuccess={handleLoginSuccess} />
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>EngageTrack2.0</h1>
          <p className="app-header__user">
            Signed in as <strong>{user.fullName}</strong> ({user.role})
          </p>
        </div>
        <button type="button" className="app-header__logout" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <Routes>
        <Route path="/" element={<ProjectsPage refreshKey={refreshKey} onChanged={refresh} />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage key={refreshKey} />} />
      </Routes>
    </main>
  );
}