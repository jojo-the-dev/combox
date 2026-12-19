
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
      setMenuOpen(false);
      navigate("/signin");
    } catch (error) {
      console.error("Sign out failed:", error.message);
    }
  }

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link
          to="/"
          className="brand"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="public\covers\combox-logo.jpg"
            alt="ComBox logo"
            className="brand-logo"
          />
          <span className="brand-name">ComBox</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/charts" onClick={() => setMenuOpen(false)}>
            Charts
          </NavLink>

          <NavLink to="/portfolios" onClick={() => setMenuOpen(false)}>
            Portfolios
          </NavLink>

          {user && profile &&
            ["creator", "studio_publisher"].includes(profile.account_type) && (
              <NavLink
                to="/my-portfolio"
                onClick={() => setMenuOpen(false)}
              >
                My Portfolio
              </NavLink>
            )}

          {user && isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMenuOpen(false)}
            >
              Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button className="search-button" aria-label="Search">
            <Search size={19} />
          </button>

          {user ? (
            <button
              className="nav-logout-button"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          ) : (
            <>
              <Link to="/signin" className="signin-link">
                Sign in
              </Link>

              <Link to="/signup" className="join-button">
                Join ComBox
              </Link>
            </>
          )}
        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>
    </header>
  );
}

export default Navbar;
