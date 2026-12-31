import { useEffect, useState } from "react";
import { listGroups, removeGroup, type Group } from "../../api/groups";
import { ApiError } from "../../api/client";
import ConfirmationModal from "../../components/ConfirmationModal";
import { listStudents, type Student } from "../../api/students";
import { GroupMembers } from "./GroupMembers";
import { ActionMenu } from "../../components/ActionMenu";

function groupListError(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first to see the groups.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "Only lecturers can view groups.";
    if (err instanceof ApiError && err.code === "GROUP_HAS_MEMBERS") return "This group still has members. Remove them first.";
    if (err instanceof ApiError && err.code === "NOT_FOUND") return "This project no longer exists.";
    return "Error loading groups. Please try again.";
}

export function GroupList({ projectId, refreshKey, isLecturer, onRemoved }: {
    projectId: number;
    refreshKey: number;
    isLecturer: boolean;
    onRemoved: (group: Group) => void;
}) {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [groupToRemove, setGroupToRemove] = useState<Group | null>(null);
    const [isRemoving, setIsRemoving] = useState(false);
    const [removeError, setRemoveError] = useState<string | null>(null);
    const [students, setStudents] = useState<Student[]>([]);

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

    useEffect(() => {
        if (!isLecturer) return; 
        let ignore = false;
        async function loadStudents() {
            try {
                const result = await listStudents();
                if (!ignore) setStudents(result);
            } catch {

            }
        }
        loadStudents();
        return () => { ignore = true; };
    }, [isLecturer]);

    function openRemoveModal(group: Group) {
        setRemoveError(null);
        setGroupToRemove(group); 
    }

    async function confirmRemoveGroup() {
        if (!groupToRemove) return;
        setIsRemoving(true);
        try {
            await removeGroup(projectId, groupToRemove.id);
            onRemoved(groupToRemove);
        } catch (err) {
            if (err instanceof ApiError && err.code === "NOT_FOUND") {
                setRemoveError("This group was already removed.");
            } 
            else if (err instanceof ApiError && err.code === "GROUP_HAS_MEMBERS") {
                setRemoveError("This group still has members. Remove them first.");
            }
            else {
                setRemoveError("Could not remove the group. Please try again.");
            }
        } finally {
            setIsRemoving(false);
            setGroupToRemove(null); 
        }
    }

    // error message time out
    useEffect(() => {
        if (!removeError) return;

        const timer = setTimeout(() => {
            setRemoveError(null);
        }, 8000);

        return () => clearTimeout(timer);
    }, [removeError]);

    if (loading) return <p>Loading groups...</p>;
    if (error) return <p role="alert" className="error-text">Error: {error}</p>;
    if (groups.length === 0) return <p>No groups yet.</p>;

    return (
        <div>
            {removeError && <p role="alert" className="error-text">Error: {removeError}</p>}

            <ul className="group-list" aria-label="Groups in this project">
                {groups.map((g) => (
                    <li key={g.id} className="each-group">
                        <div className="group-header">
                            <h4>{g.name}</h4>
                            {isLecturer && (
                                <>
                                    <button type="button"
                                        className="button-danger actions-inline"
                                        onClick={() => openRemoveModal(g)}
                                        aria-label={`Remove group ${g.name}`}
                                    >
                                        Remove group
                                    </button>
                                    <ActionMenu
                                        className="actions-ph"
                                        label={`Actions for group ${g.name}`}
                                        items={[{ label: "Remove group", onClick: () => openRemoveModal(g), danger: true }]}
                                    />
                                </>
                            )}
                        </div>
                        <GroupMembers projectId={projectId} group={g} students={students} isLecturer={isLecturer} />
                    </li>
                ))}
            </ul>

            <ConfirmationModal
                isOpen={groupToRemove !== null} title="Remove this group"
                content={`Are you sure you want to remove group "${groupToRemove?.name}"?`}
                confirmText="Yes" cancelText="No"
                onConfirm={confirmRemoveGroup} onCancel={() => setGroupToRemove(null)} isLoading={isRemoving}
            />
        </div>
    );
}