import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import AccountCard from "../components/AccountCard";

import {
    getMyDetails,
    updateMyDetails,
    getMyAccounts,
    deactivateAccount,
    activateAccount,
    changeMyPassword
} from "../services/detailsService";

function Details() {

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [accounts, setAccounts] = useState([]);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    const [formData, setFormData] = useState({
        firstName: "",
        middleName: "",
        lastName: "",
        email: "",
        address: "",
        employmentStatus: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    // Controls password visibility
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [processingAccount, setProcessingAccount] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [passwordError, setPasswordError] = useState("");

    // Load personal details and accounts
    useEffect(() => {

        async function fetchDetails() {

            try
            {
                setLoading(true);
                setError("");

                const [userData, accountData] = await Promise.all([
                    getMyDetails(),
                    getMyAccounts()
                ]);

                setUser(userData);
                setAccounts(accountData);

                setFormData({
                    firstName: userData.firstName || "",
                    middleName: userData.middleName || "",
                    lastName: userData.lastName || "",
                    email: userData.email || "",
                    address: userData.address || "",
                    employmentStatus: userData.employmentStatus || ""
                });

            }
            catch(err)
            {
                setError(err.response?.data?.message || "Unable to retrieve your details.");
            }
            finally
            {
                setLoading(false);
            }
        }

        fetchDetails();

    }, []);

    // Handle personal details form changes
    function handleChange(event) {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

    }

    // Handle password form changes
    function handlePasswordChange(event) {

        const { name, value } = event.target;

        setPasswordData(previous => ({
            ...previous,
            [name]: value
        }));

        setPasswordError("");

    }

    // Open the edit details modal
    function openEditModal() {

        if(!user) return;

        setFormData({
            firstName: user.firstName || "",
            middleName: user.middleName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            address: user.address || "",
            employmentStatus: user.employmentStatus || ""
        });

        setError("");
        setSuccess("");
        setShowEditModal(true);

    }

    // Update personal details
    async function handleUpdateDetails(event) {

        event.preventDefault();

        try
        {
            setSaving(true);
            setError("");
            setSuccess("");

            const updatedUser = await updateMyDetails(formData);

            setUser(updatedUser);
            setShowEditModal(false);

            // If the email changes, the existing JWT still contains the old email.
            if(updatedUser.email !== user.email)
            {

                sessionStorage.clear();

                navigate("/login", { replace: true });

                return;
            }

            setSuccess("Your personal details have been updated successfully.");

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to update your personal details.");
        }
        finally
        {
            setSaving(false);
        }

    }

    // Open the password modal
    function openPasswordModal() {

        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        });

        // Hide all passwords when opening the modal
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);

        setPasswordError("");
        setError("");
        setSuccess("");

        setShowPasswordModal(true);

    }

    // Change the user's password
    async function handleChangePassword(event) {

        event.preventDefault();

        setPasswordError("");
        setError("");
        setSuccess("");

        // Check that the new password meets the required length
        if(passwordData.newPassword.length < 8 || passwordData.newPassword.length > 72)
        {
            setPasswordError("Your new password must be between 8 and 72 characters.");

            return;
        }

        // Check that the new password and confirmation match
        if(passwordData.newPassword !== passwordData.confirmPassword)
        {

            setPasswordError("The new password and confirmation do not match.");

            return;
        }

        try
        {
            setChangingPassword(true);

            await changeMyPassword(passwordData);

            setShowPasswordModal(false);

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setSuccess("Your password has been changed successfully.");
        }
        catch(err)
        {
            setPasswordError(err.response?.data?.message || "Unable to change your password. Please check your current password.");
        }
        finally
        {
            setChangingPassword(false);
        }

    }

    // Activate or deactivate an account
    async function handleAccountStatus(account) {

        try
        {
            setProcessingAccount(account.accountNumber);
            setError("");
            setSuccess("");

            let updatedAccount;

            if(account.active)
            {
                updatedAccount = await deactivateAccount(account.accountNumber);
            }
            else
            {
                updatedAccount = await activateAccount(account.accountNumber);
            }

            setAccounts(previous =>
                previous.map(item =>
                    item.accountNumber === account.accountNumber
                        ? updatedAccount
                        : item
                )
            );

            setSuccess(
                `Account ${account.accountNumber} has been ${
                    updatedAccount.active ? "activated" : "deactivated"
                } successfully.`
            );

        }
        catch(err)
        {
            setError(err.response?.data?.message || "Unable to update the account status.");
        }
        finally
        {
            setProcessingAccount(null);
        }

    }

    // Display loading state
    if(loading)
    {
        return (
            <div className="flex min-h-screen bg-gray-100">

                <Sidebar />

                <main className="flex-1 p-8">
                    <p className="text-gray-600">
                        Loading your details...
                    </p>
                </main>

            </div>
        );
    }

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <main className="flex-1 p-6 md:p-10">

                {/* Page Header */}
                <div className="mb-8">

                    <h1 className="text-3xl font-bold text-black">
                        My Details
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage your personal information and bank accounts.
                    </p>

                </div>

                {/* Notifications */}
                {error && (
                    <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg">
                        {success}
                    </div>
                )}

                {/* Personal Information */}
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

                        <div>
                            <h2 className="text-xl font-semibold text-black">
                                Personal Information
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Your registered personal information.
                            </p>
                        </div>

                        <button
                            onClick={openEditModal}
                            disabled={!user}
                            className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
                        >
                            Edit Details
                        </button>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <DetailItem
                            label="First Name"
                            value={user?.firstName}
                        />

                        <DetailItem
                            label="Middle Name"
                            value={user?.middleName}
                        />

                        <DetailItem
                            label="Last Name"
                            value={user?.lastName}
                        />

                        <DetailItem
                            label="Email Address"
                            value={user?.email}
                        />

                        <DetailItem
                            label="Residential Address"
                            value={user?.address}
                        />

                        <DetailItem
                            label="Employment Status"
                            value={user?.employmentStatus}
                        />

                    </div>

                </section>

                {/* Security */}
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                        <div>
                            <h2 className="text-xl font-semibold text-black">
                                Security
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Keep your account secure by updating your password.
                            </p>
                        </div>

                        <button
                            onClick={openPasswordModal}
                            className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
                        >
                            Change Password
                        </button>

                    </div>

                </section>

                {/* Bank Accounts */}
                <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">

                    <div className="mb-6">

                        <h2 className="text-xl font-semibold text-black">
                            Bank Account Management
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Activate or deactivate your registered bank accounts.
                        </p>

                    </div>

                    {accounts.length === 0 ? (

                        <p className="text-gray-500">
                            You currently have no bank accounts.
                        </p>

                    ) : (

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                            {accounts.map(account => (

                                <div key={account.accountNumber}>

                                    <AccountCard account={account}>

                                        <button
                                            onClick={() => handleAccountStatus(account)}
                                            disabled={
                                                processingAccount === account.accountNumber
                                            }
                                            className={`w-full py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                                                account.active
                                                    ? "bg-gray-200 text-black hover:bg-gray-300"
                                                    : "bg-black text-white hover:bg-gray-800"
                                            }`}
                                        >
                                            {processingAccount === account.accountNumber
                                                ? "Processing..."
                                                : account.active
                                                    ? "Deactivate Account"
                                                    : "Activate Account"
                                            }
                                        </button>

                                    </AccountCard>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

            {/* Edit Personal Details Modal */}
            {showEditModal && (

                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

                    <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">

                        <div className="flex items-center justify-between mb-6">

                            <div>
                                <h2 className="text-xl font-bold text-black">
                                    Edit Personal Details
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Update your registered information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowEditModal(false)}
                                className="text-gray-500 hover:text-black text-2xl"
                                aria-label="Close modal"
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleUpdateDetails}>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                <FormField
                                    label="First Name"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                />

                                <FormField
                                    label="Middle Name"
                                    name="middleName"
                                    value={formData.middleName}
                                    onChange={handleChange}
                                />

                                <FormField
                                    label="Last Name"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                />

                                <FormField
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />

                                <FormField
                                    label="Employment Status"
                                    name="employmentStatus"
                                    value={formData.employmentStatus}
                                    onChange={handleChange}
                                />

                                <div className="md:col-span-2">

                                    <FormField
                                        label="Residential Address"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            {error && (
                                <p className="text-red-600 text-sm mt-4">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 mt-8">

                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* Change Password Modal */}
            {showPasswordModal && (

                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

                    <div className="bg-white w-full max-w-lg rounded-xl shadow-xl p-6">

                        <div className="flex items-center justify-between mb-6">

                            <div>
                                <h2 className="text-xl font-bold text-black">
                                    Change Password
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Enter your current password and choose a new one.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPasswordModal(false)}
                                className="text-gray-500 hover:text-black text-2xl"
                                aria-label="Close modal"
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleChangePassword}>

                            <div className="space-y-5">

                                {/* Current Password */}
                                <div>

                                    <label
                                        htmlFor="currentPassword"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        Current Password
                                    </label>

                                    <div className="relative">

                                        <input
                                            id="currentPassword"
                                            name="currentPassword"
                                            type={showCurrentPassword ? "text" : "password"}
                                            value={passwordData.currentPassword}
                                            onChange={handlePasswordChange}
                                            required
                                            autoComplete="current-password"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-20 focus:outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(previous => !previous)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-600 hover:text-black"
                                        >
                                            {showCurrentPassword ? "Hide" : "Show"}
                                        </button>

                                    </div>

                                </div>

                                {/* New Password */}
                                <div>

                                    <label
                                        htmlFor="newPassword"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        New Password
                                    </label>

                                    <div className="relative">

                                        <input
                                            id="newPassword"
                                            name="newPassword"
                                            type={showNewPassword ? "text" : "password"}
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            required
                                            autoComplete="new-password"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-20 focus:outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(previous => !previous)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-600 hover:text-black"
                                        >
                                            {showNewPassword ? "Hide" : "Show"}
                                        </button>

                                    </div>

                                    <p className="text-xs text-gray-500 mt-2">
                                        Your new password must contain between 8 and 72 characters.
                                    </p>

                                </div>

                                {/* Confirm New Password */}
                                <div>

                                    <label
                                        htmlFor="confirmPassword"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        Confirm New Password
                                    </label>

                                    <div className="relative">

                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            required
                                            autoComplete="new-password"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-20 focus:outline-none focus:ring-2 focus:ring-gray-400"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(previous => !previous)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-600 hover:text-black"
                                        >
                                            {showConfirmPassword ? "Hide" : "Show"}
                                        </button>

                                    </div>

                                </div>

                            </div>

                            {passwordError && (
                                <p className="text-red-600 text-sm mt-4">
                                    {passwordError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 mt-8">

                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                                >
                                    {changingPassword
                                        ? "Changing..."
                                        : "Update Password"
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

// Reusable component for displaying personal details
function DetailItem({ label, value }) {

    return (

        <div>
            <p className="text-sm text-gray-500 mb-1">
                {label}
            </p>

            <p className="font-medium text-black break-words">
                {value || "Not provided"}
            </p>
        </div>

    );

}

// Reusable component for modal form fields
function FormField({ label, name, value, onChange, type = "text", required = false }) {

    return (

        <div>
            <label
                htmlFor={name}
                className="block text-sm font-medium text-gray-700 mb-2"
            >
                {label}
            </label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                autoComplete={type === "password" ? "current-password" : "off"}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
        </div>

    );

}

export default Details;