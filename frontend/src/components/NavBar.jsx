import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// The persistent navigation shell (required screen #8). Lets a logged-in
// student reach every required screen without hunting for it, and reflects
// whether they're logged in (FR-3-adjacent UX, done-criteria item).
export default function NavBar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/login");
  }

  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}>
          CampusConnect
        </NavLink>

        <button
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          {isAuthenticated ? (
            <>
              <NavLink to="/communities" className={linkClass} onClick={() => setMenuOpen(false)}>
                Communities
              </NavLink>
              <NavLink to="/recommendations" className={linkClass} onClick={() => setMenuOpen(false)}>
                Recommendations
              </NavLink>
              <NavLink to="/profile" className={linkClass} onClick={() => setMenuOpen(false)}>
                Profile
              </NavLink>
              <span className="nav-user">Hi, {user.username}{user.is_admin ? " (admin)" : ""}</span>
              <button className="btn btn-secondary nav-logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass} onClick={() => setMenuOpen(false)}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
