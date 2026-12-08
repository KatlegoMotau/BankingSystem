import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../services/authService";

function Register() {

    // Stores the registration form information
    const [firstName, setFirstName] = useState("");
    const [middleName, setMiddleName] = useState("");
    const [lastName, setLastName] = useState("");
    const [gender, setGender] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [idNumber, setIdNumber] = useState("");
    const [address, setAddress] = useState("");
    const [employmentStatus, setEmploymentStatus] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Controls password visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Tracks registration status
    const [loading, setLoading] = useState(false);
    const [registered, setRegistered] = useState(false);

    // Stores success and error messages
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Reusable input styling
    const inputClassName =
        "w-full px-4 py-3 border border-gray-300 rounded-lg " +
        "bg-white text-black placeholder-gray-400 outline-none " +
        "focus:border-black focus:ring-1 focus:ring-black " +
        "transition duration-200 disabled:bg-gray-100";

    const labelClassName =
        "block text-sm font-semibold text-gray-800 mb-2";

    // Handles form submission
    const handleRegister = async (event) => {

        event.preventDefault();

        // Clear previous messages
        setMessage("");
        setError("");

        // Check that both passwords match
        if(password !== confirmPassword)
        {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        // Data expected by RegisterRequest
        const userData = {
            firstName,
            middleName,
            lastName,
            gender,
            birthDate,
            idNumber,
            address,
            employmentStatus,
            email,
            password
        };

        try
        {
            // Send registration information to the backend
            await registerUser(userData);

            setMessage("Account created successfully! You can now sign in.");

            setRegistered(true);

        }
        catch(requestError)
        {

            // Retrieve the backend error response
            const responseData = requestError.response?.data;

            // Display individual validation errors if available
            if(responseData?.fieldErrors)
            {
                const validationMessages = Object.values(responseData.fieldErrors).join(" ");

                setError(validationMessages);
            }
            else
            {
                setError(responseData?.message || requestError.message || "Registration failed. Please try again.");
            }

        }
        finally
        {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-black px-4 py-10">

            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl p-6 sm:p-10">

                {/* Page heading */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-black">
                        Create Account
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        Register to get started with Banking System.
                    </p>

                </div>

                {/* Success message */}
                {message && (

                    <div
                        role="status"
                        className="mb-6 p-4 bg-green-50 border border-green-300 rounded-lg text-sm text-green-800"
                    >
                        {message}
                    </div>

                )}

                {/* Error message */}
                {error && (

                    <div
                        role="alert"
                        className="mb-6 p-4 bg-red-50 border border-red-300 rounded-lg text-sm text-red-700"
                    >
                        {error}
                    </div>

                )}

                {/* Registration form */}
                <form onSubmit={handleRegister} className="space-y-8">

                    {/* Personal Information */}
                    <section>

                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">
                            Personal Information
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            {/* First Name */}
                            <div>

                                <label htmlFor="firstName" className={labelClassName}>
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    id="firstName"
                                    value={firstName}
                                    onChange={(event) => setFirstName(event.target.value)}
                                    placeholder="Enter your first name"
                                    autoComplete="given-name"
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                            {/* Middle Name */}
                            <div>

                                <label htmlFor="middleName" className={labelClassName}>
                                    Middle Name
                                </label>

                                <input
                                    type="text"
                                    id="middleName"
                                    value={middleName}
                                    onChange={(event) => setMiddleName(event.target.value)}
                                    placeholder="Enter your middle name"
                                    autoComplete="additional-name"
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                            {/* Last Name */}
                            <div>

                                <label htmlFor="lastName" className={labelClassName}>
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    id="lastName"
                                    value={lastName}
                                    onChange={(event) => setLastName(event.target.value)}
                                    placeholder="Enter your last name"
                                    autoComplete="family-name"
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                            {/* Gender */}
                            <div>

                                <label htmlFor="gender" className={labelClassName}>
                                    Gender
                                </label>

                                <select
                                    id="gender"
                                    value={gender}
                                    onChange={(event) => setGender(event.target.value)}
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                >

                                    <option value="">
                                        Select gender
                                    </option>

                                    <option value="Male">
                                        Male
                                    </option>

                                    <option value="Female">
                                        Female
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                    <option value="Prefer not to say">
                                        Prefer not to say
                                    </option>

                                </select>

                            </div>

                            {/* Birth Date */}
                            <div>

                                <label htmlFor="birthDate" className={labelClassName}>
                                    Date of Birth
                                </label>

                                <input
                                    type="date"
                                    id="birthDate"
                                    value={birthDate}
                                    onChange={(event) => setBirthDate(event.target.value)}
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                            {/* Identity Number */}
                            <div>

                                <label htmlFor="idNumber" className={labelClassName}>
                                    Identity Number
                                </label>

                                <input
                                    type="text"
                                    id="idNumber"
                                    value={idNumber}
                                    onChange={(event) => setIdNumber(event.target.value)}
                                    placeholder="Enter your identity number"
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                        </div>

                    </section>

                    {/* Contact Information */}
                    <section>

                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">
                            Contact Information
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            {/* Email */}
                            <div>

                                <label htmlFor="email" className={labelClassName}>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    id="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                />

                            </div>

                            {/* Employment Status */}
                            <div>

                                <label htmlFor="employmentStatus" className={labelClassName}>
                                    Employment Status
                                </label>

                                <select
                                    id="employmentStatus"
                                    value={employmentStatus}
                                    onChange={(event) => setEmploymentStatus(event.target.value)}
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName}
                                >

                                    <option value="">
                                        Select employment status
                                    </option>

                                    <option value="Employed">
                                        Employed
                                    </option>

                                    <option value="Unemployed">
                                        Unemployed
                                    </option>

                                    <option value="Self-employed">
                                        Self-employed
                                    </option>

                                    <option value="Student">
                                        Student
                                    </option>

                                </select>

                            </div>

                            {/* Address */}
                            <div className="sm:col-span-2">

                                <label htmlFor="address" className={labelClassName}>
                                    Residential Address
                                </label>

                                <textarea
                                    id="address"
                                    value={address}
                                    onChange={(event) => setAddress(event.target.value)}
                                    placeholder="Enter your residential address"
                                    rows={3}
                                    required
                                    disabled={loading || registered}
                                    className={inputClassName + " resize-none"}
                                />

                            </div>

                        </div>

                    </section>

                    {/* Security Information */}
                    <section>

                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">
                            Security Information
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            {/* Password */}
                            <div>

                                <label htmlFor="password" className={labelClassName}>
                                    Password
                                </label>

                                <div className="relative">

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder="Enter your password"
                                        minLength={8}
                                        maxLength={72}
                                        autoComplete="new-password"
                                        required
                                        disabled={loading || registered}
                                        className={inputClassName + " pr-20"}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        disabled={loading || registered}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-600 hover:text-black"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>

                                </div>

                                <p className="text-xs text-gray-500 mt-2">
                                    Password must be between 8 and 72 characters.
                                </p>

                            </div>

                            {/* Confirm Password */}
                            <div>

                                <label htmlFor="confirmPassword" className={labelClassName}>
                                    Confirm Password
                                </label>

                                <div className="relative">

                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        id="confirmPassword"
                                        value={confirmPassword}
                                        onChange={(event) => setConfirmPassword(event.target.value)}
                                        placeholder="Confirm your password"
                                        minLength={8}
                                        maxLength={72}
                                        autoComplete="new-password"
                                        required
                                        disabled={loading || registered}
                                        className={inputClassName + " pr-20"}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        disabled={loading || registered}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-600 hover:text-black"
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || registered}
                        className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 active:scale-[0.99] transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >

                        {loading
                            ? "Creating Account..."
                            : registered
                                ? "Account Created"
                                : "Create Account"
                        }

                    </button>

                </form>

                {/* Login Link */}
                <div className="mt-8 pt-6 border-t border-gray-200 text-center">

                    <p className="text-sm text-gray-600">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="text-black font-bold hover:underline underline-offset-4"
                        >
                            Sign in
                        </Link>

                    </p>

                </div>

            </div>

        </div>

    );
}

export default Register;
