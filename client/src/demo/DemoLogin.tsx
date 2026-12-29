import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { listDemoUsers, demoLogin, type DemoUser } from "../api/demo";
import { getCurrentUser, storeToken } from "../api/client";

export function DemoLogin({ onChange }: { onChange: (role?: string | null) => void; }) {
    const [users, setUsers] = useState<DemoUser[] | null>(null);
    const [selectedId, setSelectedId] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        listDemoUsers()
        .then(setUsers)
        .catch(() => setUsers(null));
    }, []);

    if (!users) return null;

    const current = getCurrentUser();
    const currentUser = users.find((u) => u.id === current?.userId);
    const lecturers = users.filter((u) => u.role !== "Student");
    const students = users.filter((u) => u.role === "Student");

    async function handleLogin(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!selectedId) 
            return setError("Choose a demo user first.");

        setBusy(true);
        setError("");

        try {
            const { token, user } = await demoLogin(Number(selectedId));
            storeToken.set(token);
            setSelectedId("");
            onChange(user.role);
            navigate("/");
        } catch {
            setError("Demo login failed. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    function handleLogout() {
        storeToken.clear();
        onChange(null);
        navigate("/");
    }

    const loginAs = currentUser
        ? `Logged in as ${currentUser.name} (${currentUser.role})`
        : current
        ? `Logged in as user ${current.userId} (${current.role})`
        : "Not logged in";

    return (
        <section className="demo" aria-label="Demo login">
        <p><strong>Demo mode:</strong> pick a user to try project and group managment.</p>
        <p role="status" className="demo-current">{loginAs}</p>

        <form onSubmit={handleLogin} noValidate className="demo-form">
            <label htmlFor="demo-user">Demo user</label>
            <select id="demo-user" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            
            <option value="">Choose a user</option>
            <optgroup label="Lecturers">
                {lecturers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </optgroup>
            <optgroup label="Students">
                {students.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </optgroup>
            </select>

            <button type="submit" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
            {current && (
            <button type="button" className="button-secondary" onClick={handleLogout}>
                Log out
            </button>
            )}
        </form>

        {error && <p role="alert" className="error-text">{error}</p>}
        </section>
    );
}