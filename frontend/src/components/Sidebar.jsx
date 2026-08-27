import { NavLink } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, PlusCircle, LineChart } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/orders/new", label: "Create Order", icon: PlusCircle },
];

const Sidebar = ({ open, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40 transform transition-transform duration-200
        ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-200">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-700 flex items-center justify-center">
            <LineChart className="w-4 h-4 text-white" strokeWidth={2.4} />
          </div>
          <span className="text-lg font-bold text-gray-800 tracking-tight">SalesOrder</span>
        </div>
        <nav className="p-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-gray-600 hover:bg-gray-100"
                  }`
                }
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="bg-gradient-to-br from-brand-600 to-indigo-800 rounded-2xl p-4 text-white">
            <p className="text-xs font-medium text-white/80">Need help?</p>
            <p className="text-sm font-semibold mt-0.5">Check the README docs</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
