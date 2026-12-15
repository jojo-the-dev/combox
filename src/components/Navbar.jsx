
import { Link, NavLink } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";
import { useState } from "react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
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
        </nav>

        <div className="nav-actions">
          <button className="search-button" aria-label="Search">
            <Search size={19} />
          </button>

          <Link to="/signin" className="signin-link">
            Sign in
          </Link>

          <Link to="/signup" className="join-button">
            Join ComBox
          </Link>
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
