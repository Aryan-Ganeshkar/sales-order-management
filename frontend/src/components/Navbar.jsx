import { Menu, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white/80 backdrop-blur border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-base md:text-lg font-semibold text-gray-800 hidden sm:block">
          Sales Order Management
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-gray-700 leading-tight">{user?.name}</p>
          <p className="text-xs text-gray-400 capitalize leading-tight">{user?.role?.replace("_", " ")}</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white flex items-center justify-center font-semibold text-sm shadow-sm">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition px-2.5 py-1.5 rounded-lg"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
