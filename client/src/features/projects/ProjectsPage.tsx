import { useState, useEffect } from "react";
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
    document.title="Projects";
    const location = useLocation();
    const isLecturer = getCurrentUser()?.role === "Lecturer";

    // auto-open if come from home page shortcut
    const [showCreateForm, setShowCreateForm] = useState(location.state?.openCreate === true && isLecturer);;
    const [message, setMessage] = useState<string>(location.state?.message ?? "");

    function handleCreated(project: Project) {
        setShowCreateForm(false);
        setMessage(`Project "${project.name}" was created.`);
        onChanged();
    }

    //status message time out
    useEffect(() => {
        if (!message) return;
    
        const timer = setTimeout(() => {
            setMessage("");
        }, 3000);
    
        return () => clearTimeout(timer);
    }, [message]);

    return (
        <>
            <ProjectList refreshKey={refreshKey} />

            <div className="project-create-btn">
                <p role="status" className="status-text">{message}</p>
            </div>

            {isLecturer && (
                <div className="project-create-btn">
                    <button type="button" onClick={() => { setMessage(""); setShowCreateForm(true); }}>
                        Create New Project
                    </button>
                </div>
            )}

            <Modal isOpen={showCreateForm} title="Create new project" onClose={() => setShowCreateForm(false)}>
                <CreateProjectForm onCreated={handleCreated} onCancel={() => setShowCreateForm(false)} />
            </Modal>
        </>
    );
}