import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-md">
      <Link to="/" className="text-lg font-bold tracking-tight">
        Enterprise CI/CD Platform
      </Link>

      {user && (
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-sm font-medium hover:text-primary-500 transition">
            Dashboard
          </Link>
          <Link to="/applications" className="text-sm font-medium hover:text-primary-500 transition">
            Applications
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">{user.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-md transition"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
