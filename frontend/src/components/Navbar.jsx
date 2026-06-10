import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="bg-gray-900/80 backdrop-blur-xl border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <img src="/logo.png" alt="TicketFlow Logo" className="w-8 h-8 rounded-lg object-cover border border-gray-800" />
            <span className="text-white font-semibold text-lg">TicketFlow</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-1">
            <Link
              to="/dashboard"
              className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/tickets"
              className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
            >
              My Tickets
            </Link>
            <Link
              to="/create-ticket"
              className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
            >
              New Ticket
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="text-violet-400 hover:text-violet-300 hover:bg-gray-800 px-3 py-2 rounded-lg text-sm transition-colors font-medium"
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-white font-medium">{user.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-400 hover:bg-gray-800 px-3 py-2 rounded-lg text-sm transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
