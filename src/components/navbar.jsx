
import { NavLink } from "react-router-dom";


function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">

        <NavLink to="/" className="navbar-logo">
          Ticket<span>Desk</span>
        </NavLink>

        <div className="navbar-links">
          <NavLink
            to="/create-ticket"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Create Ticket
          </NavLink>

          <NavLink
            to="/tickets"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            All Tickets
          </NavLink>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
