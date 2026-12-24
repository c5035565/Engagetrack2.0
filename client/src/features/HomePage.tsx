import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getCurrentUser } from "../api/client";
import { listProjects, type Project } from "../api/projects";

export function HomePage() {
    document.title = "Home";
    const user = getCurrentUser();
    const userId = user?.userId;
    const isLecturer = user?.role === "Lecturer";

    const [currentProjects, setCurrentProjects] = useState<Project[] | null>(null);
    const [totalPastProjects, setTotalPastProjects] = useState<number | null>(null);

    useEffect(() => {
        if (userId === undefined) return; 
        async function loadSummary() {
            try {
                const current = await listProjects("", "current");
                const past = await listProjects("", "past");
                setCurrentProjects(current);
                setTotalPastProjects(past.length);
            } catch {
            }
        }
        loadSummary();
    }, [userId]);

    // not logged in
    if (!user) {
        return (
            <section>
                <h2>Welcome to EngageTrack</h2>
                <p>Choose a (demo) user to log in first.</p>
            </section>
        );
    }

    //link to project gp for students with only one project
    const myGroupLink =
        currentProjects && currentProjects.length === 1 ? `/projects/${currentProjects[0].id}` : "/projects";

    return (
        <section>
            <h2>{isLecturer ? "Lecturer Dashboard" : "Student Dashboard"}</h2>
            <p className="intro">
                {isLecturer
                    ? "Set up projects, organise student groups and keep track of student enagagement and performances."
                    : "View your projects, groups and teammates, track performances and your profile."}
            </p>

            <h3>{isLecturer ? "" : "Your "}Projects</h3>
            <dl className="stats">
                <div className="stat">
                    <dt>{isLecturer ? "Current projects" : "My current projects"}</dt>
                    <dd>{currentProjects ? currentProjects.length : "-"}</dd>
                </div>
                <div className="stat">
                    <dt>{isLecturer ? "Past projects" : "My past projects"}</dt>
                    <dd>{totalPastProjects ?? "-"}</dd>
                </div>
            </dl>

            <h3>Shortcuts</h3>
            <ul className="shortcut-grid">
                <li>
                    <Link to="/projects" className="shortcut-card">
                        <span className="shortcut-title">{isLecturer ? "View all projects" : "My projects"}</span>
                        <span className="shortcut-txt">Search, filter by current or past, and open a project.</span>
                    </Link>
                </li>

                {isLecturer && (
                    <li>
                        <Link to="/projects" state={{ openCreate: true }} className="shortcut-card">
                            <span className="shortcut-title">Create a project</span>
                            <span className="shortcut-txt">Add a new project with its start date and deadline.</span>
                        </Link>
                    </li>
                )}

                {isLecturer && (
                    <li>
                        <Link to="/projects" className="shortcut-card">
                            <span className="shortcut-title">Manage groups</span>
                            <span className="shortcut-text">Open a project to create groups and assign students.</span>
                        </Link>
                    </li>
                )}

                {!isLecturer && (
                    <li>
                        <Link to={myGroupLink} className="shortcut-card">
                            <span className="shortcut-title">My group</span>
                            <span className="shortcut-text">See your group and your teammates.</span>
                        </Link>
                    </li>
                )}
            </ul>
        </section>
    );
}