
import { useState } from "react";
import { NavLink } from "react-router";
import { getCurrentUser } from "../api/client";

export function NavBar() {
    const isStudent = getCurrentUser()?.role === "Student";
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    function toggleHamburger() {
        setIsMenuOpen(prev => !prev);
    }

    function closeMenu() {
        setIsMenuOpen(false);
    }

    return (
        <nav aria-label="Navigation bar" className="navBar">
            <div id="navLinks" className={`navLinks ${isMenuOpen ? "showNav" : ""}`}>
                <NavLink to="/" end className="nav-link" onClick={closeMenu}>
                    Home
                </NavLink>

                <NavLink to="/projects" className="nav-link" onClick={closeMenu}>
                    {isStudent ? "My projects" : "Projects"}
                </NavLink>
            </div>

            <button type="button" className="hamburgerMenu" onClick={toggleHamburger}
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMenuOpen} aria-controls="navLinks"
            >
                {isMenuOpen ? "✕" : "☰"}
            </button>
        </nav>
    );
}
