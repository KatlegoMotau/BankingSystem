import { useEffect, useState } from "react";

import AdminSidebar from "../components/AdminSidebar";
import { getAllCustomers, getDeletedCustomers } from "../services/adminUserService";
import { getAllAccounts, getAllTransactions } from "../services/adminDashboardService";

function AdminDashboard() {

    const [customers, setCustomers] = useState([]);
    const [deletedCustomers, setDeletedCustomers] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Retrieve dashboard data from the backend
    async function loadDashboard() {

        try
        {
            setLoading(true);
            setError("");

            // Retrieve all administrator dashboard data
            const [
                customerData,
                deletedCustomerData,
                accountData,
                transactionData
            ] = await Promise.all([
                getAllCustomers(),
                getDeletedCustomers(),
                getAllAccounts(),
                getAllTransactions()
            ]);

            setCustomers(customerData);
            setDeletedCustomers(deletedCustomerData);
            setAccounts(accountData);
            setTransactions(transactionData);
        }
        catch(error)
        {
            console.error("Error loading admin dashboard:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load dashboard information. Please try again."
            );
        }
        finally
        {
            setLoading(false);
        }
    }

    // Load dashboard information when the page opens
    useEffect(() => {

        loadDashboard();

    }, []);

    // Format monetary values
    function formatCurrency(amount) {

        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(Number(amount || 0));
    }

    // Format dates
    function formatDate(date) {

        if(!date)
        {
            return "Not available";
        }

        return new Date(date).toLocaleDateString("en-ZA");
    }

    // Calculate dashboard statistics
    const statistics = [

        {
            title: "Total Registered Customers",
            value: customers.length + deletedCustomers.length,
            description: "Including deleted customers"
        },

        {
            title: "Active Customers",
            value: customers.filter((customer) => customer.active).length,
            description: "Currently active customers"
        },

        {
            title: "Deactivated Customers",
            value: customers.filter((customer) => !customer.active).length,
            description: "Customers unable to log in"
        },

        {
            title: "Total Bank Accounts",
            value: accounts.length,
            description: "All registered bank accounts"
        },

        {
            title: "Total Transactions",
            value: transactions.length,
            description: "All recorded transactions"
        },

        {
            title: "Pending Transactions",
            value: transactions.filter(
                (transaction) => transaction.status === "PENDING"
            ).length,
            description: "Awaiting confirmation"
        },

        {
            title: "Completed Transactions",
            value: transactions.filter(
                (transaction) => transaction.status === "COMPLETED"
            ).length,
            description: "Successfully completed"
        },

        {
            title: "Rejected Transactions",
            value: transactions.filter(
                (transaction) => transaction.status === "REJECTED"
            ).length,
            description: "Rejected transactions"
        }

    ];

    // Get the eight most recent transactions
    const recentTransactions = [...transactions]
        .sort((a, b) => {
            return new Date(b.createdDate) - new Date(a.createdDate);
        })
        .slice(0, 8);

    // Reusable transaction status styling
    function getTransactionStatusStyle(status) {

        if(status === "COMPLETED")
        {
            return "bg-green-100 text-green-700";
        }

        if(status === "PENDING")
        {
            return "bg-yellow-100 text-yellow-700";
        }

        if(status === "REJECTED")
        {
            return "bg-red-100 text-red-700";
        }

        return "bg-gray-100 text-gray-700";
    }

    return (

        <div className="min-h-screen bg-gray-100 flex">

            <AdminSidebar />

            <main className="flex-1 p-5 md:p-8 min-w-0">

                {/* Page Heading */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

                    <div>

                        <p className="text-sm text-gray-500 mb-2">
                            Administration / Dashboard
                        </p>

                        <h1 className="text-3xl font-bold text-black">
                            Admin Dashboard
                        </h1>

                        <p className="text-gray-600 mt-2">
                            Overview of customers, accounts and banking transactions.
                        </p>

                    </div>

                    <button
                        onClick={loadDashboard}
                        disabled={loading}
                        className="px-5 py-3 bg-red-600 text-white rounded-lg hover:bg-red-800 transition-colors disabled:opacity-50"
                    >
                        {loading ? "Loading..." : "Refresh Dashboard"}
                    </button>

                </div>

                {/* Error Message */}
                {error && (

                    <div className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-lg mb-6">
                        {error}
                    </div>

                )}

                {/* Dashboard Statistics */}
                <section className="mb-10">

                    <div className="mb-5">

                        <h2 className="text-xl font-bold text-black">
                            Banking Overview
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Current statistics from the banking system.
                        </p>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                        {statistics.map((statistic, index) => (

                            <div
                                key={index}
                                className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
                            >

                                <p className="text-sm font-medium text-gray-500">
                                    {statistic.title}
                                </p>

                                <h3 className="text-3xl font-bold text-black mt-3">
                                    {loading ? "..." : statistic.value}
                                </h3>

                                <p className="text-xs text-gray-500 mt-3">
                                    {statistic.description}
                                </p>

                            </div>

                        ))}

                    </div>

                </section>

                {/* Recent Transactions */}
                <section>

                    <div className="mb-5">

                        <h2 className="text-xl font-bold text-black">
                            Recent Transactions
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            The latest recorded banking transactions.
                        </p>

                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                        <div className="p-5 border-b border-gray-200 flex justify-between items-center">

                            <h3 className="font-semibold text-black">
                                Transaction Activity
                            </h3>

                            <span className="text-sm text-gray-500">
                                Latest 8 transactions
                            </span>

                        </div>

                        {loading ? (

                            <div className="p-12 text-center text-gray-500">
                                Loading transactions...
                            </div>

                        ) : error ? (

                            <div className="p-12 text-center text-gray-500">
                                Transaction information is unavailable.
                            </div>

                        ) : recentTransactions.length === 0 ? (

                            <div className="p-12 text-center">

                                <h3 className="font-semibold text-gray-700">
                                    No transactions found
                                </h3>

                                <p className="text-sm text-gray-500 mt-2">
                                    Transactions will appear here when they are recorded.
                                </p>

                            </div>

                        ) : (

                            <div className="overflow-x-auto">

                                <table className="w-full text-left">

                                    <thead className="bg-gray-100 text-gray-600 text-sm">

                                    <tr>

                                        <th className="p-4 font-semibold">
                                            Reference Number
                                        </th>

                                        <th className="p-4 font-semibold">
                                            Transaction Type
                                        </th>

                                        <th className="p-4 font-semibold">
                                            Amount
                                        </th>

                                        <th className="p-4 font-semibold">
                                            Status
                                        </th>

                                        <th className="p-4 font-semibold">
                                            Date
                                        </th>

                                    </tr>

                                    </thead>

                                    <tbody>

                                    {recentTransactions.map((transaction) => (

                                        <tr
                                            key={transaction.id}
                                            className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                                        >

                                            <td className="p-4 font-medium text-black">
                                                {transaction.referenceNumber}
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {transaction.transactionType}
                                            </td>

                                            <td className="p-4 font-semibold text-black">
                                                {formatCurrency(transaction.amount)}
                                            </td>

                                            <td className="p-4">

                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTransactionStatusStyle(transaction.status)}`}>
                                                        {transaction.status}
                                                    </span>

                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {formatDate(transaction.createdDate)}
                                            </td>

                                        </tr>

                                    ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </section>

                {/* Dashboard Footer */}
                <div className="mt-8 text-sm text-gray-500 text-center">

                    Banking System Administration Panel

                </div>

            </main>

        </div>

    );
}

export default AdminDashboard;