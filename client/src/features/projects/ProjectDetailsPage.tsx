import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject, type Project } from "../../api/projects";
import { ApiError, getCurrentUser } from "../../api/client";
import { EditProjectForm } from "./EditProjectForm";
import { CreateGroupForm } from "../groups/CreateGroupForm";
import { GroupList } from "../groups/GroupList";

function detailError(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "You are not allowed to view this project.";
    if (err instanceof ApiError && (err.code === "NOT_FOUND" || err.code === "VALIDATION_FAILED")) return "Project not found.";
    return "Error loading the project. Please try again.";
}

function formatDate(iso: string) {
    return iso.slice(0, 10).split("-").reverse().join("/");
}


export function ProjectDetailsPage() {
    const { id } = useParams();
    const projectId = Number(id);

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState("");
    const [groupsRefreshKey, setGroupsRefreshKey] = useState(0);
    const headingRef = useRef<HTMLHeadingElement>(null);

    const isLecturer = getCurrentUser()?.role === "Lecturer";

    const [creatingGroup, setCreatingGroup] = useState(false);
    const groupsHeadingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {;
        async function loadProject() {
            try {
                setProject(await getProject(projectId));
                setError(null); 
            } catch (err) {
                setProject(null); 
                setError(detailError(err)); 
            } finally {
                setLoading(false);
            }
        }
        loadProject();
    }, [projectId]);


    function handleSaved(updated: Project) {
        setProject(updated); 
        setEditing(false);
        setMessage(`Project "${updated.name}" was updated.`);
        headingRef.current?.focus();
    }

    function cancelEdit() {
        setEditing(false);
        headingRef.current?.focus();
    }

    if (loading) return <p>Loading project...</p>;

    if (error || !project) {
        return (
            <section>
                <p role="alert">Error: {error}</p>
                <Link to="/">Back to projects</Link>
            </section>
        );
    }

    function closeGroupForm() {
        setCreatingGroup(false);
        groupsHeadingRef.current?.focus(); 
    }

    return (
        <section aria-labelledby="project-heading">
            <p><Link to="/">Back to projects</Link></p>
            <h2 id="project-heading" ref={headingRef} tabIndex={-1}>{project.name}</h2>

            <dl className="project-details">
                <dt>Description</dt>
                <dd>{project.description ?? "None"}</dd>
                <dt>Start date</dt>
                <dd>{formatDate(project.startDate)}</dd>
                <dt>Deadline</dt>
                <dd>{formatDate(project.deadline)}</dd>
            </dl>

            <p role="status" className="status-text">{message}</p>

            {isLecturer && !editing && (
                <button type="button" onClick={() => { setMessage(""); setEditing(true); }}>Edit project</button>
            )}

            {isLecturer && editing && (
                <EditProjectForm project={project} whenSaved={handleSaved} whenCancel={cancelEdit} />
            )}

            <h3 ref={groupsHeadingRef} tabIndex={-1}>Groups</h3>
            {isLecturer && !creatingGroup && (
                <button type="button" onClick={() => setCreatingGroup(true)}>Create group</button>
            )}

            {isLecturer && creatingGroup && (
                <CreateGroupForm projectId={project.id}
                    onCreated={() => setGroupsRefreshKey((k) => k + 1)}
                    whenClose={closeGroupForm}
                />
            )}
            <GroupList projectId={project.id} refreshKey={groupsRefreshKey} />
        </section>
    );
}