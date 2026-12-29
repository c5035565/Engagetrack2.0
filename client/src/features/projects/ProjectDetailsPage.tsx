import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getProject, removeProject, type Project } from "../../api/projects";
import { ApiError, getCurrentUser } from "../../api/client";
import { EditProjectForm } from "./EditProjectForm";
import { CreateGroupForm } from "../groups/CreateGroupForm";
import { GroupList } from "../groups/GroupList";
import ConfirmationModal from "../../components/ConfirmationModal";
import type { Group } from "../../api/groups";
import Modal from "../../components/Modal";
import { ActionMenu } from "../../components/ActionMenu";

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
    const isLecturer = getCurrentUser()?.role === "Lecturer";
    const navigate = useNavigate();

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState("");
    
    const [groupsRefreshKey, setGroupsRefreshKey] = useState(0);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const [creatingGroup, setCreatingGroup] = useState(false);
    
    const [showRemoveModal, setShowRemoveModal] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [removeError, setRemoveError] = useState<string | null>(null);


    document.title = `${project ? project.name : "Project Details"}`;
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

    //status message time out
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
        }, 3000);

        return () => clearTimeout(timer);
    }, [message]);

    // error message time out
    useEffect(() => {
        if (!removeError) return;

        const timer = setTimeout(() => {
            setRemoveError(null);
        }, 3000);

        return () => clearTimeout(timer);
    }, [removeError]);

    function startEdit() {
        setMessage("");
        setEditing(true);
    }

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
                <Link to="/projects">Back to projects</Link>
            </section>
        );
    }

    function openRemoveModal() {
        setRemoveError(null);
        setShowRemoveModal(true);
    }

    function closeRemoveModal() {
        setShowRemoveModal(false);
    }

    async function confirmRemoveProject() {
        if (!project) return;
        setIsRemoving(true);
        setRemoveError(null);

        try {
            await removeProject(project.id);
            navigate("/", { state: { message: `Project "${project.name}" was removed.` } });
        } 
        catch (err) {
            if (err instanceof ApiError && err.code === "PROJECT_HAS_GROUPS") {
                setRemoveError("This project still has groups. Please remove them first.");
            } else if (err instanceof ApiError) {
                setRemoveError(err.message);
            } else {
                setRemoveError("Could not remove the project. Please try again.");
            }
            closeRemoveModal();
        } finally {
            setIsRemoving(false);
        }
    }

    function handleCreatedGroups(group: Group) {
        setCreatingGroup(false);                         
        setMessage(`Group "${group.name}" was created.`);
        setGroupsRefreshKey((k) => k + 1); 
    }

    function handleRemovedGroup(group: Group) {
        setMessage(`Group "${group.name}" was removed.`);
        setGroupsRefreshKey((k) => k + 1); 
        navigate("/projects");
    }

    return (
        <section aria-labelledby="project-heading">
            <p><Link to="/projects">Back to projects</Link></p>
            <div className="page-title-row">
                <h2 id="project-heading" ref={headingRef} tabIndex={-1}>{project.name}</h2>
                {isLecturer && !editing && (
                    <ActionMenu
                        className="actions-compact"
                        label={`Actions for ${project.name}`}
                        items={[
                            { label: "Edit project", onClick: startEdit },
                            { label: "Remove project", onClick: openRemoveModal, danger: true },
                        ]}
                    />
                )}
            </div>


            <dl className="project-details">
                <dt>Description</dt>
                <dd>{project.description ?? "None"}</dd>
                <dt>Start date</dt>
                <dd>{formatDate(project.startDate)}</dd>
                <dt>Deadline</dt>
                <dd>{formatDate(project.deadline)}</dd>
            </dl>

            {isLecturer && !editing && (
                <div className="project-actions actions-inline">
                    <button type="button" onClick={startEdit}>Edit project</button>
                    <button type="button" className="button-danger" onClick={openRemoveModal}>Remove project</button>                        
                </div>
            )}
            {removeError && <p role="alert" className="error-text">Error: {removeError}</p>}

            <ConfirmationModal
                isOpen={showRemoveModal} title="Remove Project"
                content={`Are you sure you want to remove project "${project?.name}"?`}
                confirmText="Yes" cancelText="No"
                onConfirm={confirmRemoveProject}
                onCancel={() => setShowRemoveModal(false)}
                isLoading={isRemoving}
            />

            {isLecturer && editing && (
                <EditProjectForm project={project} whenSaved={handleSaved} whenCancel={cancelEdit} />
            )}

            <div className="section-header">
                <h3>Groups</h3>
                {isLecturer && (
                    <button type="button" onClick={() => { setMessage(""); setCreatingGroup(true); }}>
                        Create group
                    </button>
                )}
            </div>

            <Modal isOpen={creatingGroup} title="Create new group" onClose={() => setCreatingGroup(false)}>
                <CreateGroupForm projectId={project.id} onCreated={handleCreatedGroups} onCancel={() => setCreatingGroup(false)}/>
            </Modal>

            <GroupList projectId={project.id} refreshKey={groupsRefreshKey} isLecturer={isLecturer} onRemoved={handleRemovedGroup}/>
            <p role="status" className="status-text">{message}</p>
        </section>
    );
}