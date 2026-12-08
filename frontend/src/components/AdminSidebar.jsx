import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import dashboard from "../assets/dashboard.png";
import customer from "../assets/customer.png";
import logout from "../assets/logout.png";

function AdminSidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    // Controls whether the sidebar is expanded or collapsed
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Log out the current administrator
    function handleLogout() {

        sessionStorage.clear();

        navigate("/login", { replace: true });
    }

    // Reusable navigation button styling
    function getNavigationStyle(path) {

        const isActive = location.pathname === path;

        return `flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
            isActive
                ? "bg-white text-black"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
        }`;
    }

    return (

        <aside className={`min-h-screen bg-black text-white flex flex-col transition-all duration-300 ${
            sidebarOpen ? "w-64" : "w-20"
        }`}>

            {/* Sidebar Header */}
            <div className="p-5 border-b border-gray-800">

                <div className={`flex items-center ${
                    sidebarOpen ? "justify-between" : "justify-center"
                }`}>

                    {sidebarOpen && (
                        <h1 className="text-xl font-bold whitespace-nowrap">
                            Banking System
                        </h1>
                    )}

                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="text-white hover:text-gray-400 text-xl"
                        aria-label="Toggle sidebar"
                        aria-expanded={sidebarOpen}
                        title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                    >
                        ☰
                    </button>

                </div>

                {sidebarOpen && (
                    <p className="text-sm text-gray-400 mt-2">
                        Administrator
                    </p>
                )}

            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-3">

                {/* Dashboard */}
                <button
                    onClick={() => navigate("/admin/dashboard")}
                    className={`${getNavigationStyle("/admin/dashboard")} ${
                        sidebarOpen ? "" : "justify-center"
                    }`}
                    title="Dashboard"
                >
                    <span><img src={dashboard} alt="Dashboard" /></span>

                    {sidebarOpen && (
                        <span>
                            Dashboard
                        </span>
                    )}
                </button>

                {/* Customers */}
                <button
                    onClick={() => navigate("/admin/users")}
                    className={`${getNavigationStyle("/admin/users")} ${
                        sidebarOpen ? "" : "justify-center"
                    }`}
                    title="Customers"
                >
                    <span><img src={customer} alt="Customer" /></span>

                    {sidebarOpen && (
                        <span>
                            Customers
                        </span>
                    )}
                </button>

            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-800">

                <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 w-full p-3 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors ${
                        sidebarOpen ? "justify-center" : "justify-center"
                    }`}
                    title="Log out"
                >
                    {sidebarOpen && <span>Log out</span>}
                    {!sidebarOpen && <span><img src={logout} alt="Logout" /></span>}
                </button>

            </div>

        </aside>

    );
}

export default AdminSidebar;
