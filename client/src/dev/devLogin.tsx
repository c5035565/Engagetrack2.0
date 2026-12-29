import { useEffect, useState } from "react";
import { ApiError, fetchApi, storeToken, UNAUTHORIZED_EVENT } from "../api/client";

type Role = "Lecturer" | "Student" | "Admin";

// 1. Update prop type
export function DevLogin({ onChange }: { onChange: (role: Role | null) => void }) {
    const [current, setCurrent] = useState<Role | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        function handleUnauthorized() {
            setCurrent(null);
            onChange(null); // 2. Pass null on unauthorized
        }
        window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
        return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    }, [onChange]);

    async function loginRole(role: Role) {
        setError(null);
        try {
            const { token } = await fetchApi<{ token: string }>("/api/dev/token", {
                method: "POST",
                body: JSON.stringify({ role }),
            });
            storeToken.set(token);
            setCurrent(role);
            onChange(role); // 3. Pass the role on login
        } catch (err) {
            setError(err instanceof ApiError ? `${err.status}: ${err.message}` : "Server not reachable");
        }
    }

    function logout() {
        storeToken.clear();
        setCurrent(null);
        onChange(null); // 4. Pass null on logout
    }

    return (
        <section>
            <p>Dev login (temporary) as: {current ?? "not logged in"}</p>
            <button type="button" onClick={() => loginRole("Lecturer")}>Lecturer</button>
            <button type="button" onClick={() => loginRole("Student")}>Student</button>
            <button type="button" onClick={() => loginRole("Admin")}>Admin</button>
            <button type="button" onClick={logout}>Log out</button>
            {error && <p>{error}</p>}
        </section>
    );
}