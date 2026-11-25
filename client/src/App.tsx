import { CreateProjectForm } from "./features/projects/CreateProjectForm";
import { DevLogin } from "./dev/devLogin";

export default function App() {
  return (
    <main>
      <h1>EngageTrack2.0</h1>
      {import.meta.env.DEV && <DevLogin />}
      <CreateProjectForm />
    </main>
  );
}