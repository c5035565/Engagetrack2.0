import { useEffect, useRef, useState } from "react";
import { listGroups, removeGroup, type Group } from "../../api/groups";
import { ApiError } from "../../api/client";

function groupListError(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first to see the groups.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "Only lecturers can view groups.";
    if (err instanceof ApiError && err.code === "NOT_FOUND") return "This project no longer exists.";
    return "Error loading groups. Please try again.";
}

export function GroupList({ projectId, refreshKey, isLecturer }: {
    projectId: number;
    refreshKey: number;
    isLecturer: boolean;
}) {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reload, setReload] = useState(0);
    const [message, setMessage] = useState("");
    
    useEffect(() => {
        async function loadGroups() {
            try {
                setGroups(await listGroups(projectId));
                setError(null);
            } catch (err) {
                setGroups([]);
                setError(groupListError(err));    
            } finally {
                setLoading(false);
            }
        }

        loadGroups();
    }, [projectId, refreshKey, reload]);

    
    async function handleRemove(group: Group) {
        if (!window.confirm(`Are you sure to remove group "${group.name}"?`)) return;
        setMessage("");
        setError(null);
        
        try {
            await removeGroup(projectId, group.id);
            setMessage(`Group "${group.name}" was removed.`);
            setReload((r) => r +1);
        } catch (err) {
            setError(groupListError(err));
        }
    }
    
    if (loading) return <p>Loading groups...</p>;
    if (error) return <p role="alert" className="error-text">Error: {error}</p>;
    if (groups.length === 0) return <p>No groups yet.</p>;

    return (
        <div>
            <ul className="group-list" aria-label="Groups in this project">
                {groups.map((g) => (
                    <li key={g.id}>
                        {g.name}{"  "}
                        {isLecturer && (
                            <button type="button" onClick={() => handleRemove(g)} aria-label={`Remove group ${g.name}`}>
                                Remove
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            
            <p role="status">{message}</p>
        </div>
    );
}