import { useState } from "react";
import type { Project } from "../../api/projects";
import { getCurrentUser } from "../../api/client";
import { ProjectList } from "./ProjectList";
import { CreateProjectForm } from "./CreateProjectForm";
import Modal from "../../components/Modal";
import { useLocation } from "react-router";

export function ProjectsPage({ refreshKey, onChanged }: {
    refreshKey: number;
    onChanged: () => void; 
}) {
    const location = useLocation();
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [message, setMessage] = useState<string>(location.state?.message ?? "");
    const isLecturer = getCurrentUser()?.role === "Lecturer";

    function handleCreated(project: Project) {
        setShowCreateForm(false);
        setMessage(`Project "${project.name}" was created.`);
        onChanged();
    }

    return (
        <>
            <ProjectList refreshKey={refreshKey} />

            <p role="status" className="status-text">{message}</p>

            {isLecturer && (
                <button type="button" onClick={() => { setMessage(""); setShowCreateForm(true); }}>
                    Create project
                </button>
            )}

            <Modal isOpen={showCreateForm} title="Create new project" onClose={() => setShowCreateForm(false)}>
                <CreateProjectForm onCreated={handleCreated} onCancel={() => setShowCreateForm(false)} />
            </Modal>
        </>
    );
}