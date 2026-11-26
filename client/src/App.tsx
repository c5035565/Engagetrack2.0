import { CreateProjectForm } from "./features/projects/CreateProjectForm";
import { DevLogin } from "./dev/devLogin";
import { ProjectList } from "./features/projects/ProjectList";
import { useState } from "react";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);
  
  return (
    <main>
      <h1>EngageTrack2.0</h1>
      {import.meta.env.DEV && <DevLogin onChange={refresh} />}
      <CreateProjectForm onCreated={refresh} />
      <ProjectList refreshKey={refreshKey} />
    </main>
  );
}