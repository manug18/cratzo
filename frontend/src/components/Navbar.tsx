import { Link, useLocation, useNavigate } from "react-router-dom";
import { Users, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="h-full flex flex-col justify-between">
      <div className="space-y-1">
        <Link
          to="/"
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
            pathname === "/"
              ? "bg-indigo-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Users className="w-4 h-4" />
          Clients
        </Link>
      </div>

      <div className="pb-2 border-t border-gray-100 pt-3">
        <p className="text-xs text-gray-400 px-4 mb-2">
          Signed in as <span className="font-medium text-gray-600">{user?.username}</span>
        </p>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
