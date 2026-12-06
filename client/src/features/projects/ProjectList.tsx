import { useEffect, useState, useRef, type SubmitEvent } from "react";
import { listProjects, type Project, type Period } from "../../api/projects";
import { ApiError } from "../../api/client";
import { EditProjectForm } from "./EditProjectForm";
import { Link, useLocation, useNavigate } from "react-router";

function ErrorMessages(err: unknown): string {
    if (err instanceof ApiError && err.code === "UNAUTHENTICATED") return "Please log in first to see the projects.";
    if (err instanceof ApiError && err.code === "FORBIDDEN") return "You are not allowed to view all projects.";
    return "Error loading projects. Please try again.";
}

export function ProjectList({ refreshKey }: { refreshKey: number }) {
    const [searchInput, setSearchInput] = useState("");
    const [period, setPeriod] = useState<Period>("current");
    const [query, setQuery] = useState("");
    const [projects, setProjects] = useState<Project[]>([]);
    const [error, setError] = useState<string | null>(null);

    const [reload, setReload] = useState(0);           
    const [message, setMessage] = useState("");                     
    const headingRef = useRef<HTMLHeadingElement>(null);

    const navigate = useNavigate();

    const location = useLocation();
    const removedMessage = (location.state as { message?: string } | null)?.message ?? "";
    
    useEffect(() => {
        async function loadList() {
            try {
                setProjects(await listProjects(query, period));
                setError(null);
            } catch(err) {
                setProjects([]);
                setError(ErrorMessages(err));
            }
        }
        loadList();
    }, [query, period, refreshKey, reload]);

    function handleSearch(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (searchInput.trim() === query) return;
        setQuery(searchInput.trim());
    }

    function formatDate(iso: string) {
        return iso.slice(0, 10).split("-").reverse().join("/");
    }

    useEffect(() => {
        if (removedMessage) headingRef.current?.focus();
    }, [removedMessage]);
 
    return (
        <section aria-labelledby="project-list">
            <h2 id="project-list" ref={headingRef} tabIndex={-1}>Projects</h2>
            <form role="search" onSubmit={handleSearch}>
                <label htmlFor="search">Search projects by name</label>
                <input id="search" type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                <button type="submit">Search</button>

                <label htmlFor="project-period">Show</label>
                <select id="project-period" value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
                    <option value="current">Current projects</option>
                    <option value="past">Past projects</option>
                    <option value="all">All projects</option>
                </select>
            </form>

            <p>{message}</p>

            {projects && projects.length > 0 && (
                <div className="table-container">
                    <table className="project-table">
                        <thead>
                            <tr>
                                <th scope="col">Name</th>
                                <th scope="col">Description</th>
                                <th scope="col">Start</th>
                                <th scope="col">Deadline</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map((p) => (
                                <tr key={p.id} className="clickable-row" 
                                    onClick={(e) => {
                                        if ((e.target as HTMLElement).closest("a")) return;
                                        navigate(`/projects/${p.id}`);
                                    }}>
                                    <td><Link to={`/projects/${p.id}`}>{p.name}</Link></td>
                                    <td>{p.description ?? "None"}</td>
                                    <td className="date-cell">{formatDate(p.startDate)}</td>
                                    <td className="date-cell">{formatDate(p.deadline)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            
            <p role="status">{removedMessage}</p>
            {!error && projects.length === 0 && <p>No projects found.</p>}
            {error && <p role="alert" style={{ color: "#b00020" }}>Error: {error}</p>}
        </section>
    );
}