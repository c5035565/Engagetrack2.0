import { useEffect, useState, type SubmitEvent } from "react";
import { listProjects, type Project } from "../../api/projects";
import { ApiError } from "../../api/client";

function ErrorMessages(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first to see the projects.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "You are not allowed to view all projects.";
    return "Error loading projects. Please try again.";
}

export function ProjectList({ refreshKey }: { refreshKey: number }) {
    const [searchInput, setSearchInput] = useState("");
    const [query, setQuery] = useState("");
    const [projects, setProjects] = useState<Project[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadList() {
            try {
                setProjects(await listProjects(query || undefined));
                setError(null);
            } catch(err) {
                setProjects([]);
                setError(ErrorMessages(err));
            }
        }
        loadList();
    }, [query, refreshKey]);

    function handleSearch(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (searchInput.trim() === query) return;
        setQuery(searchInput.trim());
    }

    return (
        <section aria-labelledby="project-list">
            <h2 id="project-list">Projects</h2>
            <form role="search-bar" onSubmit={handleSearch}>
                <label htmlFor="search">Search projects by name</label>
                <input id="search" type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                <button type="submit">Search</button>
            </form>

            {projects && projects.length > 0 && (
                <table>
                    <caption>Active Projects</caption>
                    <thead>
                        <tr>
                            <th scope="col">Name</th>
                            <th scope="col">Description</th>
                            <th scope="col">Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        {projects.map((p) => (
                            <tr key={p.id}>
                                <td>{p.name}</td>
                                <td>{p.description ?? "None"}</td>
                                <td>{new Date(p.createdAt).toLocaleDateString("en-GB")}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            
            {error && <p role="error" style={{ color: "#b00020" }}>Error: {error}</p>}
        </section>
    );
}