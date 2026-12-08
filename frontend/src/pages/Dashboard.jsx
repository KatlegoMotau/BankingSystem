import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getCurrentUser, getMyAccounts } from "../services/dashboardService";
import Sidebar from "../components/Sidebar";
import AccountCard from "../components/AccountCard";
import Calculator from "../components/Calculator.jsx";
import investment from "../assets/investment.png"
import calculator from "../assets/calculator.png"
import analysis from "../assets/analysis.png"

function Dashboard() {

    const navigate = useNavigate();

    // Stores the logged-in user's profile
    const [user, setUser] = useState(null);

    // Stores the logged-in user's accounts
    const [accounts, setAccounts] = useState([]);

    // Controls the loading state
    const [loading, setLoading] = useState(true);

    // Stores any API errors
    const [error, setError] = useState("");

    // Determines which calculator is open
    const [activeCalculator, setActiveCalculator] = useState(null);

    // Load profile and accounts when the Dashboard opens
    useEffect(() => {

        async function loadDashboard() {

            try
            {
                const [userData, accountData] = await Promise.all([
                    getCurrentUser(),
                    getMyAccounts()
                ]);

                setUser(userData);
                setAccounts(accountData);
            }
            catch(error)
            {
                console.error("Error loading dashboard:", error);

                setError(error.response?.data?.message || "Unable to load your dashboard. Please try again.");
            }
            finally
            {
                setLoading(false);
            }
        }

        // Check whether the user is logged in
        const token = sessionStorage.getItem("token");

        if(!token)
        {
            navigate("/login", { replace: true });
            return;
        }

        loadDashboard();

    }, [navigate]);

    // Generate profile initials
    function getInitials() {

        if (!user) return "";

        return `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`
            .toUpperCase();

    }

    // Build the user's full name
    function getFullName() {

        if (!user) return "";

        return [
            user.firstName,
            user.middleName,
            user.lastName
        ].filter(Boolean).join(" ");

    }

    // Loading screen
    if(loading)
    {

        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">

                <p className="text-gray-600 text-lg">
                    Loading your dashboard...
                </p>

            </div>
        );

    }

    // Error screen
    if(error)
    {

        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">

                <p className="text-red-600 font-semibold mb-4">
                    {error}
                </p>

                <button
                    onClick={() => window.location.reload()}
                    className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800"
                >
                    Try Again
                </button>

            </div>
        );

    }

    return (

        <div className="flex min-h-screen bg-gray-100 text-black">

            {/* Reusable Sidebar */}
            <Sidebar
                onOpenCalculator={setActiveCalculator}
                activeCalculator={activeCalculator}
            />

            {/* Main Content */}
            <main className="flex-1 min-w-0">

                {/* Topbar */}
                <header className="bg-white border-b border-gray-200 px-8 py-5 flex justify-between items-center">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Dashboard
                        </h2>

                        <p className="text-sm text-gray-500">
                            Manage your accounts and finances
                        </p>

                    </div>

                    {/* Profile */}
                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold">
                            {getInitials()}
                        </div>

                        <div>

                            <p className="font-semibold">
                                {getFullName()}
                            </p>

                            <p className="text-xs text-gray-500">
                                Account Holder
                            </p>

                        </div>

                    </div>

                </header>

                {/* Dashboard Content */}
                <div className="p-8">

                    {/* Welcome Section */}
                    <div className="mb-8">

                        <h2 className="text-2xl font-bold">
                            Welcome back, {user.firstName}!
                        </h2>

                        <p className="text-gray-500 mt-1">
                            Here's an overview of your accounts.
                        </p>

                    </div>

                    {/* Account Balances */}
                    <section className="mb-10">

                        <h3 className="text-lg font-semibold mb-4">
                            My Accounts
                        </h3>

                        {accounts.length === 0 ? (

                            <div className="bg-white p-6 rounded-xl border border-gray-200">

                                <p className="text-gray-500">
                                    You currently have no accounts.
                                </p>

                                <button
                                    onClick={() => navigate("/account")}
                                    className="mt-4 bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800"
                                >
                                    Open an Account
                                </button>

                            </div>

                        ) : (

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                                {accounts.map((account) => (

                                    <div key={account.accountNumber}>

                                        <AccountCard account={account}>

                                            <button
                                                onClick={() => navigate("/account")}
                                                className="text-sm font-medium underline hover:text-gray-600"
                                            >
                                                Manage Accounts
                                            </button>

                                            <p className="text-xs text-gray-400 mt-2">
                                                Opened: {account.createdDate}
                                            </p>

                                        </AccountCard>

                                    </div>

                                ))}

                            </div>

                        )}

                    </section>

                    {/* Financial Tools */}
                    <section>

                        <h3 className="text-lg font-semibold mb-4">
                            Financial Tools
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

                            {/* Investment Calculator */}
                            <div
                                onClick={() => setActiveCalculator("investment")}
                                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition"
                            >

                                <div className="text-2xl mb-3">
                                    <img src={investment} alt="Investment" />
                                </div>

                                <h4 className="font-semibold">
                                    Investment Calculator
                                </h4>

                                <p className="text-sm text-gray-500 mt-2">
                                    Estimate potential investment growth.
                                </p>

                            </div>

                            {/* Finance Calculator */}
                            <div
                                onClick={() => setActiveCalculator("finance")}
                                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition"
                            >

                                <div className="text-2xl mb-3">
                                    <img src={calculator} alt="Calculator" />
                                </div>

                                <h4 className="font-semibold">
                                    Finance Calculator
                                </h4>

                                <p className="text-sm text-gray-500 mt-2">
                                    Calculate example loan repayments.
                                </p>

                            </div>

                            {/* Credit Score Check */}
                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">

                                <div className="text-2xl mb-3">
                                    <img src={analysis} alt="Analysis" />
                                </div>

                                <h4 className="font-semibold">
                                    Credit Score Check
                                </h4>

                                <p className="text-sm text-gray-500 mt-2">
                                    Credit score functionality coming soon.
                                </p>

                            </div>

                        </div>

                    </section>

                </div>

            </main>

            {/* Calculator Popup Modal */}
            {activeCalculator && (

                <Calculator
                    type={activeCalculator}
                    onClose={() => setActiveCalculator(null)}
                />

            )}

        </div>

    );

}

export default Dashboard;
