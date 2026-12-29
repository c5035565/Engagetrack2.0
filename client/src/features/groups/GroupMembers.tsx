import { useEffect, useState, type SubmitEvent } from "react";
import { addMember, listMembers, removeMember, type Member } from "../../api/members";
import type { Group } from "../../api/groups";
import type { Student } from "../../api/students";
import { ApiError } from "../../api/client";
import ConfirmationModal from "../../components/ConfirmationModal";

function memberError(err: unknown): string {
    if (err instanceof ApiError) {
        if (err.code === "ALREADY_GROUPED" || err.code === "STUDENT_NOT_FOUND" || err.code === "NOT_FOUND") return err.message;
        if (err.code === "VALIDATION_FAILED") return "Choose a student first.";
        if (err.code === "UNAUTHENTICATED") return "Please log in first.";
        if (err.code === "FORBIDDEN") return "Only lecturers can change group members.";
    }
    return "Something went wrong. Please try again.";
}


export function GroupMembers({ projectId, group, students, isLecturer }: {
    projectId: number;
    group: Group;
    students: Student[];  
    isLecturer: boolean;
}) {
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reload, setReload] = useState(0);

    const [selectedStudentId, setSelectedStudentId] = useState("");
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState<string | null>(null);

    const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);
    const [removing, setRemoving] = useState(false);

    useEffect(() => {
        let ignore = false;
        async function loadMembers() {
            try {
                const result = await listMembers(projectId, group.id);
                if (!ignore) { setMembers(result); setError(null); }
            } catch (err) {
                if (!ignore) { setMembers([]); setError(memberError(err)); }
            } finally {
                if (!ignore) setLoading(false);
            }
        }
        loadMembers();
        return () => { ignore = true; };
    }, [projectId, group.id, reload]);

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
        if (!actionError) return;

        const timer = setTimeout(() => {
            setActionError(null);
        }, 3000);

        return () => clearTimeout(timer);
    }, [actionError]);

    async function handleAdd(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (adding) return;
        if (selectedStudentId === "") {
            setActionError("Choose a student first.");
            return;
        }
        setAdding(true);
        setMessage("");
        setActionError(null);
        try {            // Number(...) turns the select's "101" back into the number 101 the API expects
            const member = await addMember(projectId, group.id, Number(selectedStudentId));
            setMessage(`${member.studentName} was added to ${group.name}.`);
            setSelectedStudentId("");
            setReload((r) => r + 1);
        } catch (err) {
            setActionError(memberError(err));
        } finally {
            setAdding(false);
        }
    }

    async function confirmRemove() {
        if (!memberToRemove) return;
        setRemoving(true);
        setMessage("");
        setActionError(null);
        try {
            await removeMember(projectId, group.id, memberToRemove.studentId);
            setMessage(`${memberToRemove.studentName} was removed from ${group.name}.`);
            setReload((r) => r + 1);
        } catch (err) {
            setActionError(memberError(err));
        } finally {
            setRemoving(false);
            setMemberToRemove(null); // closes the modal
        }
    }

    const memberIds = members.map((m) => m.studentId);
    const available = students.filter((s) => !memberIds.includes(s.id));

    return (
        <div className="group-members">
            <p role="status" className="status-text">{message}</p>
            {actionError && <p role="alert" className="error-text">Error: {actionError}</p>}

            {loading && <p>Loading members...</p>}
            {!loading && error && <p role="alert" className="error-text">Error: {error}</p>}
            {!loading && !error && members.length === 0 && <p>No members yet.</p>}
            {!loading && !error && members.length > 0 && (
                <ul aria-label={`Members of ${group.name}`}>
                    {members.map((m) => (
                        <li key={m.id}>
                            {m.studentName}{" "}
                            {isLecturer && (
                                <button type="button" className="button-remove"
                                    onClick={() => setMemberToRemove(m)}
                                    aria-label={`Remove ${m.studentName} from ${group.name}`}>
                                    Remove
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {isLecturer && (
                <form onSubmit={handleAdd} noValidate className="add-member-form">
                    <label htmlFor={`add-student-${group.id}`}>Add a student to {group.name}</label>
                    <select
                        id={`add-student-${group.id}`}
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                    >
                        <option value="">Choose a student</option>
                        {available.map((s) => (
                            <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                        ))}
                    </select>
                    <button type="submit" disabled={adding}>{adding ? "Adding..." : "Add student"}</button>
                </form>
            )}

            <ConfirmationModal
                isOpen={memberToRemove !== null}
                title="Remove student"
                content={`Remove ${memberToRemove?.studentName} from ${group.name}? Their membership history will be kept.`}
                confirmText="Remove"
                cancelText="Cancel"
                onConfirm={confirmRemove}
                onCancel={() => setMemberToRemove(null)}
                isLoading={removing}
            />
        </div>
    );
}