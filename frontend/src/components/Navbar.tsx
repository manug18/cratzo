import { Link, useLocation, useNavigate } from "react-router-dom";
import { Users, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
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
              : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          }`}
        >
          <Users className="w-4 h-4" />
          Clients
        </Link>
      </div>

      <div className="pb-2 border-t border-gray-100 dark:border-gray-700 pt-3 space-y-1">
        <button
          onClick={toggle}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {dark ? "Light mode" : "Dark mode"}
        </button>
        <p className="text-xs text-gray-400 dark:text-gray-500 px-4 mb-1">
          Signed in as <span className="font-medium text-gray-600 dark:text-gray-300">{user?.username}</span>
        </p>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
