import { useEffect, useState } from "react";
import { listGroups, type Group } from "../../api/groups";
import { ApiError } from "../../api/client";

function groupListError(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first to see the groups.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "Only lecturers can view groups.";
    if (err instanceof ApiError && err.code === "NOT_FOUND") return "This project no longer exists.";
    return "Error loading groups. Please try again.";
}

export function GroupList({ projectId, refreshKey }: {
    projectId: number;
    refreshKey: number;
}) {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
    }, [projectId, refreshKey]);

    if (loading) return <p>Loading groups...</p>;
    if (error) return <p role="alert" className="error-text">Error: {error}</p>;
    if (groups.length === 0) return <p>No groups yet.</p>;

    return (
        <ul className="group-list" aria-label="Groups in this project">
            {groups.map((g) => (
                <li key={g.id}>{g.name}</li>
            ))}
        </ul>
    );
}