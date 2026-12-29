import { NavLink } from "react-router";
import { getCurrentUser } from "../api/client";

export function NavBar() {
    const isStudent = getCurrentUser()?.role === "Student";

    return (
        <nav aria-label="Navigation bar">
            <ul className="nav">
                <li><NavLink to="/" end className="nav-link">Home</NavLink></li>
                <li><NavLink to="/projects" className="nav-link">{isStudent ? "My projects" : "Projects"}</NavLink></li>
            </ul>
        </nav>
    );
}