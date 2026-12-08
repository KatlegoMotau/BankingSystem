import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import logout from "../assets/logout.png";
import dashboard from "../assets/dashboard.png";
import account from "../assets/account.png";
import user from "../assets/user.png";
import calculator from "../assets/calculator.png";
import investment from "../assets/investment.png";

import Calculator from "./Calculator.jsx";

function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    // Controls whether the sidebar is expanded or collapsed
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Determines which calculator is open
    const [activeCalculator, setActiveCalculator] = useState(null);

    // Log out the current user
    function handleLogout() {

        sessionStorage.clear();

        navigate("/login", { replace: true });
    }

    // Opens the selected calculator
    function handleOpenCalculator(type) {

        setActiveCalculator(type);
    }

    // Reusable navigation button styling
    function getNavigationStyle(path, isSelected = false) {

        const isActive = location.pathname === path || isSelected;

        return `flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
            isActive
                ? "bg-white text-black"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
        }`;
    }

    return (

        <>

            <aside
                className={`${sidebarOpen ? "w-64" : "w-20"} bg-black text-white flex flex-col transition-all duration-300`}
            >

                {/* Sidebar Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-800">

                    {sidebarOpen && (
                        <h1 className="text-xl font-bold whitespace-nowrap">
                            Banking System
                        </h1>
                    )}

                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="text-white hover:text-gray-400"
                        aria-label="Toggle sidebar"
                    >
                        ☰
                    </button>

                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-3">

                    {/* Dashboard */}
                    <button
                        onClick={() => navigate("/dashboard")}
                        className={getNavigationStyle("/dashboard")}
                    >
                        <span><img src={dashboard} alt="Dashboard" /></span>

                        {sidebarOpen && <span>Dashboard</span>}
                    </button>

                    {/* Accounts */}
                    <button
                        onClick={() => navigate("/account")}
                        className={getNavigationStyle("/account")}
                    >
                        <span><img src={account} alt="Account" /></span>

                        {sidebarOpen && <span>Accounts</span>}
                    </button>

                    {/* Details */}
                    <button
                        onClick={() => navigate("/details")}
                        className={getNavigationStyle("/details")}
                    >
                        <span><img src={user} alt="User" /></span>

                        {sidebarOpen && <span>Details</span>}
                    </button>

                    <hr className="border-gray-800" />

                    {/* Financial Tools */}
                    <p className="text-xs uppercase text-gray-400 px-3">
                        {sidebarOpen ? "Financial Tools" : "Tools"}
                    </p>

                    {/* Investment Calculator */}
                    <button
                        onClick={() => handleOpenCalculator("investment")}
                        className={getNavigationStyle(
                            "/investment",
                            activeCalculator === "investment"
                        )}
                    >
                        <span><img src={investment} alt="Investment" /></span>

                        {sidebarOpen && <span>Investment Calculator</span>}
                    </button>

                    {/* Finance Calculator */}
                    <button
                        onClick={() => handleOpenCalculator("finance")}
                        className={getNavigationStyle(
                            "/finance",
                            activeCalculator === "finance"
                        )}
                    >
                        <span><img src={calculator} alt="Calculator" /></span>

                        {sidebarOpen && <span>Finance Calculator</span>}
                    </button>

                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-gray-800">

                    <button
                        onClick={handleLogout}
                        className="w-full p-3 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors text-center"
                    >
                        {sidebarOpen && <span>Log out</span>}
                        {!sidebarOpen && <span><img src={logout} alt="Logout" /></span>}
                    </button>

                </div>

            </aside>

            {/* Calculator Modal */}
            {activeCalculator && (
                <Calculator
                    type={activeCalculator}
                    onClose={() => setActiveCalculator(null)}
                />
            )}

        </>

    );
}

export default Sidebar;
