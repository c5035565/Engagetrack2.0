import { CreateProjectForm } from "./features/projects/CreateProjectForm";
import { DevLogin } from "./dev/devLogin";
import { ProjectList } from "./features/projects/ProjectList";
import { useState } from "react";
import { getCurrentUser } from "./api/client";
import { Route, Routes } from "react-router/internal/react-server-client";
import { ProjectDetailsPage } from "./features/projects/ProjectDetailsPage";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);
  
  const isLecturer = getCurrentUser()?.role === "Lecturer";  

  return (
    <main>
      <h1>EngageTrack2.0</h1>
      {import.meta.env.DEV && <DevLogin onChange={refresh} />}

      <Routes>
                <Route
                    path="/"
                    element={
                        <>
                            {isLecturer && <CreateProjectForm onCreated={refresh} />}
                            <ProjectList refreshKey={refreshKey} />
                        </>
                    }
                />
                <Route path="/projects/:id" element={<ProjectDetailsPage key={refreshKey} />} />
            </Routes>
    </main>
  );
}