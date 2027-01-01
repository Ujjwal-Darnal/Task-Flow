import { NavLink } from "react-router-dom";
import "../css/Navbar.css";

function Navbar() {
    return (
        <nav
            className="main-nav"
            aria-label="Main navigation"
        >
            <NavLink
                to="/"
                end
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Dashboard
            </NavLink>

            <NavLink
                to="/projects"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Projects
            </NavLink>

            <NavLink
                to="/tasks"
                className={({ isActive }) =>
                    isActive ? "nav-link active" : "nav-link"
                }
            >
                Tasks
            </NavLink>
        </nav>
    );
}

export default Navbar;