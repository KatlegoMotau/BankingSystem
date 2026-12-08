import { useEffect, useState } from "react";

import AdminSidebar from "../components/AdminSidebar";

import { getAllCustomers, getDeletedCustomers, getCustomerDetails,
    activateCustomer, deactivateCustomer, softDeleteCustomer, restoreCustomer} from "../services/adminUserService";

function AdminUsers() {

    const [customers, setCustomers] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load customers when the page opens or the selected tab changes
    useEffect(() => {

        loadCustomers();

    }, [activeTab]);

    // Retrieve customers from the backend
    async function loadCustomers() {

        try
        {
            setLoading(true);
            setError("");

            let data;

            if(activeTab === "deleted")
            {
                data = await getDeletedCustomers();
            }
            else
            {
                data = await getAllCustomers();
            }

            setCustomers(data);
        }
        catch(error)
        {
            console.error("Error loading customers:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load customers. Please try again."
            );
        }
        finally
        {
            setLoading(false);
        }
    }

    // Retrieve individual customer details
    async function handleViewDetails(id) {

        try
        {
            setDetailsLoading(true);
            setSelectedCustomer(null);

            const data = await getCustomerDetails(id);

            setSelectedCustomer(data);
        }
        catch(error)
        {
            console.error("Error loading customer details:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load customer details."
            );
        }
        finally
        {
            setDetailsLoading(false);
        }
    }

    // Perform a customer management action
    async function handleCustomerAction(id, action) {

        try
        {
            setError("");
            setSuccess("");

            if(action === "activate")
            {
                await activateCustomer(id);
                setSuccess("Customer activated successfully.");
            }
            else if(action === "deactivate")
            {
                if(!window.confirm("Are you sure you want to deactivate this customer?"))
                {
                    return;
                }

                await deactivateCustomer(id);
                setSuccess("Customer deactivated successfully.");
            }
            else if(action === "delete")
            {
                if(!window.confirm("Are you sure you want to soft-delete this customer?"))
                {
                    return;
                }

                await softDeleteCustomer(id);
                setSuccess("Customer soft-deleted successfully.");
            }
            else if(action === "restore")
            {
                if(!window.confirm("Are you sure you want to restore this customer?"))
                {
                    return;
                }

                await restoreCustomer(id);
                setSuccess("Customer restored successfully.");
            }

            await loadCustomers();
        }
        catch(error)
        {
            console.error("Error updating customer:", error);

            setError(
                error.response?.data?.message ||
                "Unable to complete the requested action."
            );
        }
    }

    // Filter customers using the search field
    const filteredCustomers = customers.filter((customer) => {

        const fullName = [
            customer.firstName,
            customer.middleName,
            customer.lastName
        ].filter(Boolean).join(" ");

        const search = searchTerm.toLowerCase();

        return (
            fullName.toLowerCase().includes(search) ||
            customer.email?.toLowerCase().includes(search) ||
            String(customer.id).includes(search)
        );
    });

    // Reusable tab styling
    function getTabStyle(tab) {

        return `px-5 py-3 rounded-lg font-medium transition-colors ${
            activeTab === tab
                ? "bg-black text-white shadow-sm"
                : "bg-white text-gray-600 hover:bg-gray-200"
        }`;
    }

    // Format monetary values
    function formatCurrency(amount) {

        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(Number(amount || 0));
    }

    // Format date values
    function formatDate(date) {

        if(!date)
        {
            return "Not available";
        }

        return new Date(date).toLocaleDateString("en-ZA");
    }

    // Reusable information field
    function InformationField({ label, value }) {

        return (

            <div className="bg-gray-50 rounded-lg p-4">

                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                    {label}
                </p>

                <p className="text-sm font-semibold text-gray-900 break-words">
                    {value || "Not available"}
                </p>

            </div>

        );
    }

    // Close customer details popup
    function closeDetailsPopup() {

        setSelectedCustomer(null);
        setDetailsLoading(false);
    }

    const customerDetails = selectedCustomer?.user;

    return (

        <div className="min-h-screen bg-gray-100 flex">

            <AdminSidebar />

            <main className="flex-1 p-5 md:p-8 min-w-0">

                {/* Page Heading */}
                <div className="mb-8">

                    <p className="text-sm text-gray-500 mb-2">
                        Administration / Customers
                    </p>

                    <h1 className="text-3xl font-bold text-black">
                        Customer Management
                    </h1>

                    <p className="text-gray-600 mt-2">
                        View customer information and manage banking customers.
                    </p>

                </div>

                {/* Success Message */}
                {success && (

                    <div className="bg-green-100 border border-green-200 text-green-800 p-4 rounded-lg mb-5 flex justify-between items-center">

                        <p>{success}</p>

                        <button
                            onClick={() => setSuccess("")}
                            className="font-bold text-lg"
                        >
                            &times;
                        </button>

                    </div>

                )}

                {/* Error Message */}
                {error && (

                    <div className="bg-red-100 border border-red-200 text-red-800 p-4 rounded-lg mb-5 flex justify-between items-center">

                        <p>{error}</p>

                        <button
                            onClick={() => setError("")}
                            className="font-bold text-lg"
                        >
                            &times;
                        </button>

                    </div>

                )}

                {/* Customer Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">

                        <p className="text-sm text-gray-500 mb-2">
                            Displayed Customers
                        </p>

                        <h2 className="text-3xl font-bold text-black">
                            {loading ? "..." : customers.length}
                        </h2>

                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">

                        <p className="text-sm text-gray-500 mb-2">
                            Search Results
                        </p>

                        <h2 className="text-3xl font-bold text-black">
                            {loading ? "..." : filteredCustomers.length}
                        </h2>

                    </div>

                </div>

                {/* Customer Tabs */}
                <div className="flex flex-wrap gap-3 mb-6">

                    <button
                        onClick={() => setActiveTab("all")}
                        className={getTabStyle("all")}
                    >
                        All Customers
                    </button>

                    <button
                        onClick={() => setActiveTab("deleted")}
                        className={getTabStyle("deleted")}
                    >
                        Deleted Customers
                    </button>

                </div>

                {/* Search */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mb-6">

                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Search Customers
                    </label>

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search by customer name, email or ID..."
                        className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-black focus:ring-1 focus:ring-black"
                    />

                </div>

                {/* Customer Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                    <div className="p-5 border-b border-gray-200 flex flex-wrap justify-between items-center gap-3">

                        <div>

                            <h2 className="text-xl font-semibold text-black">
                                {activeTab === "deleted"
                                    ? "Deleted Customers"
                                    : "Registered Customers"}
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Manage customer accounts and view their information.
                            </p>

                        </div>

                        <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
                            {filteredCustomers.length} customers
                        </span>

                    </div>

                    {loading ? (

                        <div className="p-12 text-center">

                            <p className="text-gray-500">
                                Loading customers...
                            </p>

                        </div>

                    ) : filteredCustomers.length === 0 ? (

                        <div className="p-12 text-center">

                            <h3 className="text-lg font-semibold text-gray-700">
                                No customers found
                            </h3>

                            <p className="text-gray-500 text-sm mt-2">
                                Try changing your search or selecting another tab.
                            </p>

                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead className="bg-gray-100 text-gray-600 text-sm">

                                <tr>

                                    <th className="p-4 font-semibold">
                                        Customer ID
                                    </th>

                                    <th className="p-4 font-semibold">
                                        Full Name
                                    </th>

                                    <th className="p-4 font-semibold">
                                        Email
                                    </th>

                                    <th className="p-4 font-semibold">
                                        Status
                                    </th>

                                    <th className="p-4 font-semibold">
                                        Actions
                                    </th>

                                </tr>

                                </thead>

                                <tbody>

                                {filteredCustomers.map((customer) => (

                                    <tr
                                        key={customer.id}
                                        className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                                    >

                                        <td className="p-4 text-gray-700">
                                            #{customer.id}
                                        </td>

                                        <td className="p-4">

                                            <p className="font-semibold text-black">
                                                {[
                                                    customer.firstName,
                                                    customer.middleName,
                                                    customer.lastName
                                                ].filter(Boolean).join(" ")}
                                            </p>

                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {customer.email}
                                        </td>

                                        <td className="p-4">

                                            {activeTab === "deleted" ? (

                                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                                        Deleted
                                                    </span>

                                            ) : (

                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    customer.active
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}>
                                                        {customer.active
                                                            ? "Active"
                                                            : "Deactivated"}
                                                    </span>

                                            )}

                                        </td>

                                        <td className="p-4">

                                            <div className="flex gap-2 flex-wrap">

                                                <button
                                                    onClick={() => handleViewDetails(customer.id)}
                                                    className="px-3 py-2 rounded-lg bg-black text-white text-sm hover:bg-gray-800 transition-colors"
                                                >
                                                    View Details
                                                </button>

                                                {activeTab === "deleted" ? (

                                                    <button
                                                        onClick={() => handleCustomerAction(customer.id, "restore")}
                                                        className="px-3 py-2 rounded-lg bg-green-700 text-white text-sm hover:bg-green-800 transition-colors"
                                                    >
                                                        Restore
                                                    </button>

                                                ) : (

                                                    <>

                                                        {customer.active ? (

                                                            <button
                                                                onClick={() => handleCustomerAction(customer.id, "deactivate")}
                                                                className="px-3 py-2 rounded-lg bg-orange-500 text-white text-sm hover:bg-orange-600 transition-colors"
                                                            >
                                                                Deactivate
                                                            </button>

                                                        ) : (

                                                            <button
                                                                onClick={() => handleCustomerAction(customer.id, "activate")}
                                                                className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700 transition-colors"
                                                            >
                                                                Activate
                                                            </button>

                                                        )}

                                                        <button
                                                            onClick={() => handleCustomerAction(customer.id, "delete")}
                                                            className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700 transition-colors"
                                                        >
                                                            Delete
                                                        </button>

                                                    </>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </main>

            {/* Customer Details Popup */}
            {(selectedCustomer || detailsLoading) && (

                <div
                    className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
                    onClick={closeDetailsPopup}
                >

                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
                        onClick={(event) => event.stopPropagation()}
                    >

                        {/* Popup Header */}
                        <div className="p-6 border-b border-gray-200 flex justify-between items-center">

                            <div>

                                <h2 className="text-2xl font-bold text-black">
                                    Customer Details
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Customer profile, accounts and transactions
                                </p>

                            </div>

                            <button
                                onClick={closeDetailsPopup}
                                className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-black text-2xl transition-colors"
                            >
                                &times;
                            </button>

                        </div>

                        {/* Popup Content */}
                        <div className="p-6 overflow-y-auto flex-1">

                            {detailsLoading ? (

                                <div className="py-20 text-center">

                                    <p className="text-gray-500">
                                        Loading customer details...
                                    </p>

                                </div>

                            ) : selectedCustomer && (

                                <div className="space-y-8">

                                    {/* Customer Profile Header */}
                                    <div className="bg-black text-white rounded-xl p-6 flex flex-wrap justify-between items-center gap-4">

                                        <div>

                                            <p className="text-sm text-gray-400 mb-2">
                                                Customer #{customerDetails.id}
                                            </p>

                                            <h3 className="text-2xl font-bold">
                                                {[
                                                    customerDetails.firstName,
                                                    customerDetails.middleName,
                                                    customerDetails.lastName
                                                ].filter(Boolean).join(" ")}
                                            </h3>

                                            <p className="text-gray-300 mt-2">
                                                {customerDetails.email}
                                            </p>

                                        </div>

                                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                                            selectedCustomer.deleted
                                                ? "bg-red-600 text-white"
                                                : customerDetails.active
                                                    ? "bg-green-600 text-white"
                                                    : "bg-yellow-500 text-black"
                                        }`}>
                                            {selectedCustomer.deleted
                                                ? "Deleted"
                                                : customerDetails.active
                                                    ? "Active"
                                                    : "Deactivated"}
                                        </span>

                                    </div>

                                    {/* Personal Information */}
                                    <section>

                                        <div className="mb-4">

                                            <h3 className="text-lg font-bold text-black">
                                                Personal Information
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1">
                                                Customer's registered personal information.
                                            </p>

                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                                            <InformationField
                                                label="First Name"
                                                value={customerDetails.firstName}
                                            />

                                            <InformationField
                                                label="Middle Name"
                                                value={customerDetails.middleName}
                                            />

                                            <InformationField
                                                label="Last Name"
                                                value={customerDetails.lastName}
                                            />

                                            <InformationField
                                                label="Email Address"
                                                value={customerDetails.email}
                                            />

                                            <InformationField
                                                label="ID Number"
                                                value={customerDetails.idNumber}
                                            />

                                            <InformationField
                                                label="Gender"
                                                value={customerDetails.gender}
                                            />

                                            <InformationField
                                                label="Date of Birth"
                                                value={formatDate(customerDetails.birthDate)}
                                            />

                                            <InformationField
                                                label="Employment Status"
                                                value={customerDetails.employmentStatus}
                                            />

                                            <InformationField
                                                label="Address"
                                                value={customerDetails.address}
                                            />

                                        </div>

                                    </section>

                                    {/* Customer Information */}
                                    <section>

                                        <div className="mb-4">

                                            <h3 className="text-lg font-bold text-black">
                                                Customer Information
                                            </h3>

                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                                            <InformationField
                                                label="Customer ID"
                                                value={customerDetails.id}
                                            />

                                            <InformationField
                                                label="Registration Date"
                                                value={formatDate(selectedCustomer.createdDate)}
                                            />

                                            <InformationField
                                                label="Account Status"
                                                value={
                                                    selectedCustomer.deleted
                                                        ? "Deleted"
                                                        : customerDetails.active
                                                            ? "Active"
                                                            : "Deactivated"
                                                }
                                            />

                                            <InformationField
                                                label="Deleted"
                                                value={selectedCustomer.deleted ? "Yes" : "No"}
                                            />

                                        </div>

                                    </section>

                                    {/* Bank Accounts */}
                                    <section>

                                        <div className="mb-4">

                                            <h3 className="text-lg font-bold text-black">
                                                Bank Accounts
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1">
                                                All bank accounts associated with this customer.
                                            </p>

                                        </div>

                                        {selectedCustomer.accounts?.length === 0 ? (

                                            <div className="bg-gray-50 rounded-xl p-8 text-center">

                                                <p className="text-gray-500">
                                                    This customer has no bank accounts.
                                                </p>

                                            </div>

                                        ) : (

                                            <div className="overflow-x-auto border border-gray-200 rounded-xl">

                                                <table className="w-full text-left">

                                                    <thead className="bg-gray-100 text-gray-600 text-sm">

                                                    <tr>

                                                        <th className="p-4">Account Number</th>
                                                        <th className="p-4">Account Type</th>
                                                        <th className="p-4">Balance</th>
                                                        <th className="p-4">Status</th>

                                                    </tr>

                                                    </thead>

                                                    <tbody>

                                                    {selectedCustomer.accounts?.map((account) => (

                                                        <tr
                                                            key={account.id}
                                                            className="border-t border-gray-200"
                                                        >

                                                            <td className="p-4 font-medium text-black">
                                                                {account.accountNumber}
                                                            </td>

                                                            <td className="p-4 text-gray-600">
                                                                {account.accountType}
                                                            </td>

                                                            <td className="p-4 font-semibold text-black">
                                                                {formatCurrency(account.balance)}
                                                            </td>

                                                            <td className="p-4">

                                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                                        account.active
                                                                            ? "bg-green-100 text-green-700"
                                                                            : "bg-red-100 text-red-700"
                                                                    }`}>
                                                                        {account.active ? "Active" : "Deactivated"}
                                                                    </span>

                                                            </td>

                                                        </tr>

                                                    ))}

                                                    </tbody>

                                                </table>

                                            </div>

                                        )}

                                    </section>

                                    {/* Transaction History */}
                                    <section>

                                        <div className="mb-4">

                                            <h3 className="text-lg font-bold text-black">
                                                Transaction History
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1">
                                                All transactions associated with this customer.
                                            </p>

                                        </div>

                                        {selectedCustomer.transactions?.length === 0 ? (

                                            <div className="bg-gray-50 rounded-xl p-8 text-center">

                                                <p className="text-gray-500">
                                                    This customer has no transactions.
                                                </p>

                                            </div>

                                        ) : (

                                            <div className="overflow-x-auto border border-gray-200 rounded-xl">

                                                <table className="w-full text-left">

                                                    <thead className="bg-gray-100 text-gray-600 text-sm">

                                                    <tr>

                                                        <th className="p-4">Reference</th>
                                                        <th className="p-4">Type</th>
                                                        <th className="p-4">Amount</th>
                                                        <th className="p-4">Status</th>
                                                        <th className="p-4">Date</th>

                                                    </tr>

                                                    </thead>

                                                    <tbody>

                                                    {selectedCustomer.transactions?.map((transaction) => (

                                                        <tr
                                                            key={transaction.id}
                                                            className="border-t border-gray-200"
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

                                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                                        transaction.status === "COMPLETED"
                                                                            ? "bg-green-100 text-green-700"
                                                                            : transaction.status === "PENDING"
                                                                                ? "bg-yellow-100 text-yellow-700"
                                                                                : "bg-red-100 text-red-700"
                                                                    }`}>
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

                                    </section>

                                </div>

                            )}

                        </div>

                        {/* Popup Footer */}
                        <div className="p-5 border-t border-gray-200 flex justify-end">

                            <button
                                onClick={closeDetailsPopup}
                                className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );
}

export default AdminUsers;
