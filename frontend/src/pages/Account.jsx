import { useEffect, useState } from "react";

import api from "../services/api";
import Sidebar from "../components/Sidebar";
import AccountCard from "../components/AccountCard";

import {getAccountTransactions, transferFunds, confirmTransaction, rejectTransaction} from "../services/transactionService";

function Account() {

    const [accounts, setAccounts] = useState([]);
    const [accountType, setAccountType] = useState("SAVINGS");

    // Selected account for viewing transaction history
    const [selectedAccountNumber, setSelectedAccountNumber] = useState("");

    // Deposit form values
    const [depositAccountNumber, setDepositAccountNumber] = useState("");
    const [depositAmount, setDepositAmount] = useState("");
    const [depositDescription, setDepositDescription] = useState("");

    // Transfer form values
    const [sourceAccountNumber, setSourceAccountNumber] = useState("");
    const [destinationAccountNumber, setDestinationAccountNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");

    // Transaction history
    const [transactions, setTransactions] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    // Transaction history search and filters
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [sortOrder, setSortOrder] = useState("NEWEST");

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [depositing, setDepositing] = useState(false);
    const [transferring, setTransferring] = useState(false);
    const [processingTransaction, setProcessingTransaction] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Maximum number of accounts allowed
    const MAX_ACCOUNTS = 3;

    // Format balances as South African Rand
    const formatBalance = (balance) => {

        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(Number(balance || 0));

    };

    // Format transaction dates
    const formatDate = (date) => {

        if(!date)
        {
            return "Date unavailable";
        }

        const parsedDate = new Date(date);

        if(Number.isNaN(parsedDate.getTime()))
        {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString("en-ZA");

    };

    // Retrieve the logged-in user's accounts
    const fetchAccounts = async () => {

        try
        {
            setLoading(true);
            setError("");

            const response = await api.get("/accounts/me");

            setAccounts(response.data);

            if(response.data.length > 0)
            {
                const firstAccount = response.data[0].accountNumber;

                setSelectedAccountNumber((previous) => previous || String(firstAccount));

                setSourceAccountNumber((previous) => previous || String(firstAccount));

                const activeAccount = response.data.find(
                    (account) => account.active
                );

                if(activeAccount)
                {
                    setDepositAccountNumber((previous) => previous || String(activeAccount.accountNumber));
                }

                if(response.data.length > 1)
                {
                    setDestinationAccountNumber((previous) => previous || String(response.data[1].accountNumber));
                }
            }

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to retrieve your accounts.");
        }
        finally
        {
            setLoading(false);
        }

    };

    // Load accounts when the page opens
    useEffect(() => {

        fetchAccounts();

    }, []);

    // Retrieve transaction history whenever the selected account changes
    useEffect(() => {

        if(!selectedAccountNumber)
        {
            setTransactions([]);
            return;
        }

        const fetchTransactions = async () => {

            try
            {
                setHistoryLoading(true);
                setHistoryError("");

                const response = await getAccountTransactions(selectedAccountNumber);

                setTransactions(response);
            }
            catch(err)
            {
                setHistoryError(err.response?.data?.message || "Unable to retrieve transaction history.");

                setTransactions([]);
            }
            finally
            {
                setHistoryLoading(false);
            }

        };

        fetchTransactions();

    }, [selectedAccountNumber]);

    // Create a new account
    const handleCreateAccount = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if(accounts.length >= MAX_ACCOUNTS)
        {
            setError("You cannot create more than three accounts.");
            return;
        }

        try
        {
            setCreating(true);

            const response = await api.post("/accounts", {
                accountType: accountType,
                balance: 0.00
            });

            setAccounts((previousAccounts) => [
                ...previousAccounts,
                response.data
            ]);

            if(!destinationAccountNumber)
            {
                setDestinationAccountNumber(String(response.data.accountNumber));
            }

            if(response.data.active && !depositAccountNumber)
            {
                setDepositAccountNumber(String(response.data.accountNumber));
            }

            setSuccess("Your account has been created successfully.");

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to create your account.");
        }
        finally
        {
            setCreating(false);
        }

    };

    // Deposit funds into one of the user's own accounts
    const handleDeposit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        // Validate the selected account
        if(!depositAccountNumber)
        {
            setError("Please select an account for your deposit.");
            return;
        }

        // Validate the deposit amount
        if(!depositAmount || !Number.isFinite(Number(depositAmount)) || Number(depositAmount) <= 0)
        {
            setError("Please enter a valid deposit amount.");
            return;
        }

        try
        {
            setDepositing(true);

            const depositData = {
                accountNumber: Number(depositAccountNumber),
                amount: Number(depositAmount),
                description: depositDescription.trim()
            };

            // Submit the deposit to the backend
            const response = await api.post("/transactions/deposit", depositData);

            // Select the deposited account for transaction history
            setSelectedAccountNumber(depositAccountNumber);

            // Refresh account balances
            const accountResponse = await api.get("/accounts/me");

            setAccounts(accountResponse.data);

            // Refresh transaction history for the deposited account
            const updatedTransactions = await getAccountTransactions(depositAccountNumber);

            setTransactions(updatedTransactions);

            setSuccess(`Deposit completed successfully. Transaction status: ${response.data.status}.`);

            setDepositAmount("");
            setDepositDescription("");

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to complete your deposit.");
        }
        finally
        {
            setDepositing(false);
        }

    };

    // Submit a transfer between the user's own accounts
    const handleTransfer = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if(accounts.length < 2)
        {
            setError("You need at least two accounts to make a transfer.");
            return;
        }

        if(sourceAccountNumber === destinationAccountNumber)
        {
            setError("Please select two different accounts.");
            return;
        }

        if(!amount || Number(amount) <= 0)
        {
            setError("Please enter a valid transfer amount.");
            return;
        }

        try
        {
            setTransferring(true);

            const transferData = {
                sourceAccountNumber: Number(sourceAccountNumber),
                destinationAccountNumber: Number(destinationAccountNumber),
                amount: Number(amount),
                description: description.trim()
            };

            const response = await transferFunds(transferData);

            setSelectedAccountNumber(sourceAccountNumber);

            const updatedTransactions = await getAccountTransactions(sourceAccountNumber);

            setTransactions(updatedTransactions);

            setSuccess(`Transfer submitted successfully. Transaction status: ${response.status || "PENDING"}. Please confirm or reject it below.`);

            setAmount("");
            setDescription("");

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to submit your transfer.");
        }
        finally
        {
            setTransferring(false);
        }

    };

    // Refresh account balances and transaction history
    const refreshData = async () => {

        const accountResponse = await api.get("/accounts/me");

        setAccounts(accountResponse.data);

        if(selectedAccountNumber)
        {
            const transactionResponse = await getAccountTransactions(selectedAccountNumber);

            setTransactions(transactionResponse);
        }

    };

    // Confirm a pending transaction
    const handleConfirm = async (transactionId) => {

        setError("");
        setSuccess("");

        try
        {
            setProcessingTransaction(transactionId);

            await confirmTransaction(transactionId);

            await refreshData();

            setSuccess("Transaction confirmed successfully.");
        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to confirm this transaction.");
        }
        finally
        {
            setProcessingTransaction(null);
        }

    };

    // Reject a pending transaction
    const handleReject = async (transactionId) => {

        setError("");
        setSuccess("");

        try
        {
            setProcessingTransaction(transactionId);

            await rejectTransaction(transactionId);

            await refreshData();

            setSuccess("Transaction rejected successfully.");
        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to reject this transaction.");
        }
        finally
        {
            setProcessingTransaction(null);
        }

    };

    // Get the account selected for transaction history
    const selectedAccount = accounts.find(
        (account) => String(account.accountNumber) === selectedAccountNumber
    );

    // Search, filter and sort transactions
    const filteredTransactions = transactions
        .filter((transaction) => {

            const search = searchTerm.trim().toLowerCase();

            const reference = String(
                transaction.referenceNumber || ""
            ).toLowerCase();

            const transactionDescription = String(
                transaction.description || ""
            ).toLowerCase();

            const matchesSearch =
                reference.includes(search) ||
                transactionDescription.includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                transaction.status === statusFilter;

            return matchesSearch && matchesStatus;

        })
        .sort((a, b) => {

            const dateA = new Date(a.createdDate).getTime();
            const dateB = new Date(b.createdDate).getTime();

            const safeDateA = Number.isNaN(dateA) ? 0 : dateA;
            const safeDateB = Number.isNaN(dateB) ? 0 : dateB;

            return sortOrder === "NEWEST"
                ? safeDateB - safeDateA
                : safeDateA - safeDateB;

        });

    // Only active accounts can be used for deposits and transfers
    const activeAccounts = accounts.filter(
        (account) => account.active
    );

    return (

        <div className="flex min-h-screen bg-gray-100 text-gray-900">

            {/* Reusable Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="flex-1 min-w-0">

                {/* Header */}
                <header className="bg-white border-b border-gray-200">

                    <div className="px-8 py-5">

                        <h1 className="text-2xl font-bold">
                            My Accounts
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Manage your accounts, deposits, transfers and transactions
                        </p>

                    </div>

                </header>

                <div className="max-w-7xl mx-auto px-6 py-8">

                    {/* Account Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                        <div className="bg-white rounded-xl border border-gray-200 p-6">

                            <p className="text-sm text-gray-500">
                                Total Accounts
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                                {accounts.length} / {MAX_ACCOUNTS}
                            </h2>

                        </div>

                        <div className="bg-white rounded-xl border border-gray-200 p-6">

                            <p className="text-sm text-gray-500">
                                Total Account Balance
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                                {formatBalance(
                                    accounts.reduce(
                                        (total, account) =>
                                            total + Number(account.balance || 0),
                                        0
                                    )
                                )}
                            </h2>

                        </div>

                    </div>

                    {/* Error Message */}
                    {error && (

                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
                            {error}
                        </div>

                    )}

                    {/* Success Message */}
                    {success && (

                        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg mb-6">
                            {success}
                        </div>

                    )}

                    {/* Create Account Section */}
                    <section className="bg-white rounded-xl border border-gray-200 p-6 mb-8">

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h2 className="text-xl font-semibold">
                                    Open a New Account
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    You can have a maximum of three accounts.
                                </p>

                            </div>

                            <span className="text-sm text-gray-500">
                                {accounts.length} of 3 accounts
                            </span>

                        </div>

                        {accounts.length >= MAX_ACCOUNTS ? (

                            <div className="bg-gray-100 rounded-lg p-4 text-gray-600">
                                You have reached the maximum number of accounts.
                            </div>

                        ) : (

                            <form onSubmit={handleCreateAccount}>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    <div>

                                        <label
                                            htmlFor="accountType"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Account Type
                                        </label>

                                        <select
                                            id="accountType"
                                            value={accountType}
                                            onChange={(event) =>
                                                setAccountType(event.target.value)
                                            }
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        >

                                            <option value="SAVINGS">
                                                Savings Account
                                            </option>

                                            <option value="CHEQUE">
                                                Cheque Account
                                            </option>

                                            <option value="BUSINESS">
                                                Business Account
                                            </option>

                                        </select>

                                    </div>

                                    <div className="flex items-end">

                                        <button
                                            type="submit"
                                            disabled={creating}
                                            className="w-full bg-black text-white rounded-lg px-5 py-3 hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
                                        >
                                            {creating
                                                ? "Creating Account..."
                                                : "Open Account"}
                                        </button>

                                    </div>

                                </div>

                                <p className="text-xs text-gray-500 mt-4">
                                    New accounts are opened with a zero balance.
                                </p>

                            </form>

                        )}

                    </section>

                    {/* Account List */}
                    <section className="mb-8">

                        <h2 className="text-xl font-semibold mb-5">
                            Your Accounts
                        </h2>

                        {loading ? (

                            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
                                Loading your accounts...
                            </div>

                        ) : accounts.length === 0 ? (

                            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">

                                <h3 className="text-lg font-semibold">
                                    No Accounts Found
                                </h3>

                                <p className="text-gray-500 mt-2">
                                    Open your first account to get started.
                                </p>

                            </div>

                        ) : (

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                {accounts.map((account) => (

                                    <div key={account.accountNumber}>

                                        <AccountCard account={account}>

                                            <p className="text-xs text-gray-400">
                                                Opened: {account.createdDate}
                                            </p>

                                        </AccountCard>

                                    </div>

                                ))}

                            </div>

                        )}

                    </section>

                    {/* Deposit Funds Section */}
                    <section className="bg-white rounded-xl border border-gray-200 p-6 mb-8">

                        <h2 className="text-xl font-semibold">
                            Deposit Funds
                        </h2>

                        <p className="text-sm text-gray-500 mt-1 mb-6">
                            Add funds to one of your active accounts.
                        </p>

                        {activeAccounts.length === 0 ? (

                            <div className="bg-gray-100 rounded-lg p-4 text-gray-600">
                                You need an active account before you can make a deposit.
                            </div>

                        ) : (

                            <form onSubmit={handleDeposit}>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    {/* Deposit Account */}
                                    <div>

                                        <label
                                            htmlFor="depositAccount"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Select Account
                                        </label>

                                        <select
                                            id="depositAccount"
                                            value={depositAccountNumber}
                                            onChange={(event) =>
                                                setDepositAccountNumber(event.target.value)
                                            }
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        >

                                            <option value="">
                                                Select an account
                                            </option>

                                            {activeAccounts.map((account) => (

                                                <option
                                                    key={account.id}
                                                    value={account.accountNumber}
                                                >
                                                    {account.accountType} - {account.accountNumber}
                                                    {" "}({formatBalance(account.balance)})
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                    {/* Deposit Amount */}
                                    <div>

                                        <label
                                            htmlFor="depositAmount"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Deposit Amount (ZAR)
                                        </label>

                                        <input
                                            id="depositAmount"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={depositAmount}
                                            onChange={(event) =>
                                                setDepositAmount(event.target.value)
                                            }
                                            placeholder="Enter deposit amount"
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                    </div>

                                    {/* Deposit Description */}
                                    <div>

                                        <label
                                            htmlFor="depositDescription"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Description
                                        </label>

                                        <input
                                            id="depositDescription"
                                            type="text"
                                            maxLength="255"
                                            value={depositDescription}
                                            onChange={(event) =>
                                                setDepositDescription(event.target.value)
                                            }
                                            placeholder="e.g. Personal deposit"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                    </div>

                                </div>

                                <button
                                    type="submit"
                                    disabled={depositing}
                                    className="mt-6 bg-black text-white rounded-lg px-6 py-3 hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
                                >
                                    {depositing
                                        ? "Processing Deposit..."
                                        : "Deposit Funds"}
                                </button>

                                <p className="text-xs text-gray-500 mt-3">
                                    Deposits are completed immediately and recorded in your transaction history.
                                </p>

                            </form>

                        )}

                    </section>

                    {/* Transfer Funds Section */}
                    <section className="bg-white rounded-xl border border-gray-200 p-6 mb-8">

                        <h2 className="text-xl font-semibold">
                            Transfer Funds
                        </h2>

                        <p className="text-sm text-gray-500 mt-1 mb-6">
                            Transfer funds between your own accounts.
                        </p>

                        {activeAccounts.length < 2 ? (

                            <div className="bg-gray-100 rounded-lg p-4 text-gray-600">
                                You need at least two active accounts to make a transfer.
                            </div>

                        ) : (

                            <form onSubmit={handleTransfer}>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    {/* Source Account */}
                                    <div>

                                        <label
                                            htmlFor="sourceAccount"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            From Account
                                        </label>

                                        <select
                                            id="sourceAccount"
                                            value={sourceAccountNumber}
                                            onChange={(event) =>
                                                setSourceAccountNumber(event.target.value)
                                            }
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        >

                                            <option value="">
                                                Select source account
                                            </option>

                                            {activeAccounts.map((account) => (

                                                <option
                                                    key={account.id}
                                                    value={account.accountNumber}
                                                >
                                                    {account.accountType} - {account.accountNumber}
                                                    {" "}({formatBalance(account.balance)})
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                    {/* Destination Account */}
                                    <div>

                                        <label
                                            htmlFor="destinationAccount"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            To Account
                                        </label>

                                        <select
                                            id="destinationAccount"
                                            value={destinationAccountNumber}
                                            onChange={(event) =>
                                                setDestinationAccountNumber(event.target.value)
                                            }
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        >

                                            <option value="">
                                                Select destination account
                                            </option>

                                            {activeAccounts
                                                .filter(
                                                    (account) =>
                                                        String(account.accountNumber) !== sourceAccountNumber
                                                )
                                                .map((account) => (

                                                    <option
                                                        key={account.id}
                                                        value={account.accountNumber}
                                                    >
                                                        {account.accountType} - {account.accountNumber}
                                                        {" "}({formatBalance(account.balance)})
                                                    </option>

                                                ))}

                                        </select>

                                    </div>

                                    {/* Amount */}
                                    <div>

                                        <label
                                            htmlFor="amount"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Amount (ZAR)
                                        </label>

                                        <input
                                            id="amount"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={amount}
                                            onChange={(event) =>
                                                setAmount(event.target.value)
                                            }
                                            placeholder="Enter amount"
                                            required
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                    </div>

                                    {/* Description */}
                                    <div>

                                        <label
                                            htmlFor="description"
                                            className="block text-sm font-medium mb-2"
                                        >
                                            Description
                                        </label>

                                        <input
                                            id="description"
                                            type="text"
                                            maxLength="255"
                                            value={description}
                                            onChange={(event) =>
                                                setDescription(event.target.value)
                                            }
                                            placeholder="e.g. Personal savings"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                    </div>

                                </div>

                                <button
                                    type="submit"
                                    disabled={transferring}
                                    className="mt-6 bg-black text-white rounded-lg px-6 py-3 hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
                                >
                                    {transferring
                                        ? "Submitting Transfer..."
                                        : "Submit Transfer"}
                                </button>

                                <p className="text-xs text-gray-500 mt-3">
                                    Transfers remain pending until confirmed. Account balances are updated after confirmation.
                                </p>

                            </form>

                        )}

                    </section>

                    {/* Transaction History */}
                    <section className="bg-white rounded-xl border border-gray-200 p-6">

                        <div className="mb-6">

                            <h2 className="text-xl font-semibold">
                                Transaction History
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                View and manage transactions associated with your account.
                            </p>

                        </div>

                        {/* Account Selector */}
                        <div className="mb-6">

                            <label
                                htmlFor="historyAccount"
                                className="block text-sm font-medium mb-2"
                            >
                                Select Account
                            </label>

                            <select
                                id="historyAccount"
                                value={selectedAccountNumber}
                                onChange={(event) =>
                                    setSelectedAccountNumber(event.target.value)
                                }
                                className="w-full md:w-64 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                            >

                                <option value="">
                                    Select an account
                                </option>

                                {accounts.map((account) => (

                                    <option
                                        key={account.id}
                                        value={account.accountNumber}
                                    >
                                        {account.accountType} - {account.accountNumber}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* Selected Account Balance */}
                        {selectedAccount && (

                            <div className="bg-gray-50 rounded-lg p-4 mb-6">

                                <p className="text-sm text-gray-500">
                                    Selected Account Balance
                                </p>

                                <h3 className="text-xl font-bold mt-1">
                                    {formatBalance(selectedAccount.balance)}
                                </h3>

                            </div>

                        )}

                        {/* Transaction Search and Filters */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

                            {/* Search */}
                            <div>

                                <label
                                    htmlFor="transactionSearch"
                                    className="block text-sm font-medium mb-2"
                                >
                                    Search Transactions
                                </label>

                                <input
                                    id="transactionSearch"
                                    type="text"
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                    placeholder="Search reference or description..."
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                />

                            </div>

                            {/* Status Filter */}
                            <div>

                                <label
                                    htmlFor="statusFilter"
                                    className="block text-sm font-medium mb-2"
                                >
                                    Filter by Status
                                </label>

                                <select
                                    id="statusFilter"
                                    value={statusFilter}
                                    onChange={(event) =>
                                        setStatusFilter(event.target.value)
                                    }
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                >

                                    <option value="ALL">All Statuses</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="REJECTED">Rejected</option>

                                </select>

                            </div>

                            {/* Sorting */}
                            <div>

                                <label
                                    htmlFor="sortOrder"
                                    className="block text-sm font-medium mb-2"
                                >
                                    Sort by Date
                                </label>

                                <select
                                    id="sortOrder"
                                    value={sortOrder}
                                    onChange={(event) =>
                                        setSortOrder(event.target.value)
                                    }
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-400"
                                >

                                    <option value="NEWEST">Newest First</option>
                                    <option value="OLDEST">Oldest First</option>

                                </select>

                            </div>

                        </div>

                        {/* Transaction Count */}
                        <p className="text-sm text-gray-500 mb-4">
                            Showing {filteredTransactions.length} of {transactions.length} transactions
                        </p>

                        {/* Transaction History Errors */}
                        {historyError && (

                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-5">
                                {historyError}
                            </div>

                        )}

                        {historyLoading ? (

                            <div className="text-center py-10 text-gray-500">
                                Loading transaction history...
                            </div>

                        ) : filteredTransactions.length === 0 ? (

                            <div className="bg-gray-50 rounded-lg p-10 text-center">

                                <h3 className="font-semibold">
                                    No Transactions Found
                                </h3>

                                <p className="text-sm text-gray-500 mt-2">
                                    No transactions match your search or selected filters.
                                </p>

                            </div>

                        ) : (

                            <div className="overflow-x-auto">

                                <table className="w-full text-sm text-left">

                                    <thead className="bg-gray-50 text-gray-500">

                                    <tr>

                                        <th className="px-4 py-3 font-medium">
                                            Reference
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Type
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Description
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Amount
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Direction
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Status
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Date
                                        </th>

                                        <th className="px-4 py-3 font-medium">
                                            Action
                                        </th>

                                    </tr>

                                    </thead>

                                    <tbody className="divide-y divide-gray-200">

                                    {filteredTransactions.map((transaction) => {

                                        const isDebit =
                                            String(transaction.sourceAccountNumber) === selectedAccountNumber;

                                        return (

                                            <tr key={transaction.id}>

                                                <td className="px-4 py-4 whitespace-nowrap font-medium">
                                                    {transaction.referenceNumber}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    {transaction.transactionType}
                                                </td>

                                                <td className="px-4 py-4">
                                                    {transaction.description || "No description"}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap font-medium">
                                                    {formatBalance(transaction.amount)}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    {isDebit ? "Debit" : "Credit"}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">

                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            transaction.status === "COMPLETED"
                                                                ? "bg-gray-200 text-green-600"
                                                                : transaction.status === "PENDING"
                                                                    ? "bg-yellow-100 text-yellow-800"
                                                                    : "bg-red-100 text-red-700"
                                                        }`}>
                                                            {transaction.status}
                                                        </span>

                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                                                    {formatDate(transaction.createdDate)}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">

                                                    {transaction.status === "PENDING" ? (

                                                        <div className="flex gap-2">

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleConfirm(transaction.id)
                                                                }
                                                                disabled={processingTransaction !== null}
                                                                className="bg-black text-white px-3 py-2 rounded-lg text-xs hover:bg-gray-800 disabled:bg-gray-400"
                                                            >
                                                                {processingTransaction === transaction.id
                                                                    ? "Processing..."
                                                                    : "Confirm"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleReject(transaction.id)
                                                                }
                                                                disabled={processingTransaction !== null}
                                                                className="border border-gray-300 px-3 py-2 rounded-lg text-xs hover:bg-gray-100 disabled:opacity-50"
                                                            >
                                                                Reject
                                                            </button>

                                                        </div>

                                                    ) : (

                                                        <span className="text-gray-400">
                                                                —
                                                            </span>

                                                    )}

                                                </td>

                                            </tr>

                                        );

                                    })}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </section>

                </div>

            </main>

        </div>

    );

}

export default Account;
