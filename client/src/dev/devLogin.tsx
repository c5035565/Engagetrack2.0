import { useState } from "react";
import { ApiError, fetchApi, storeToken } from "../api/client";

type Role = "Lecturer" | "Student";

export function DevLogin({ onChange }: {onChange: () => void }) {
    const [current, setCurrent] = useState<Role | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function loginRole(userId: number, role: Role) {
        setError(null);
        try {
            const { token } = await fetchApi<{ token: string }>("/api/dev/token", {
                method: "POST",
                body: JSON.stringify({ userId, role }),
            });
            storeToken.set(token);
            setCurrent(role);
            onChange();
        } catch (err) {
            setError(err instanceof ApiError ? `${err.status}: ${err.message}` : "Server not reachable");
        }
    }

    function logout() {
        storeToken.clear();
        setCurrent(null);
        onChange();
    }

    return (
        <section>
            <p>Dev login (temporary) as: {current ?? "not logged in"}</p>
            <button type="button" onClick={() => loginRole(1, "Lecturer")}>Lecturer</button>
            <button type="button" onClick={() => loginRole(2, "Student")}> Student</button>
            <button type="button" onClick={logout}>Log out</button>
        </section>
    );
}