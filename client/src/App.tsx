import { DevLogin } from "./dev/devLogin";
import { useState } from "react";
import { Route, Routes } from "react-router/internal/react-server-client";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);
  
  return (
    <main>
      <h1>EngageTrack2.0</h1>
      {import.meta.env.DEV && <DevLogin onChange={refresh} />}

      <Routes>
        <Route path="/" element={<ProjectsPage refreshKey={refreshKey} onChanged={refresh} />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage key={refreshKey} />} />
      </Routes>
    </main>
  );
}