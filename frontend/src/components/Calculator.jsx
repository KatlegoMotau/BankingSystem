import { useState } from "react";

function Calculator({ type, onClose }) {

    // Stores the calculator input values
    const [amount, setAmount] = useState("");
    const [interestRate, setInterestRate] = useState("");
    const [duration, setDuration] = useState("");
    const [durationType, setDurationType] = useState("years");

    // Stores the calculated results
    const [results, setResults] = useState(null);
    const [error, setError] = useState("");

    const isFinance = type === "finance";

    // Format amounts as South African Rand
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(value);
    };

    // Calculate the results
    const calculate = (event) => {
        event.preventDefault();

        setError("");
        setResults(null);

        const principal = Number(amount);
        const annualRate = Number(interestRate);
        const period = Number(duration);

        // Validate the inputs
        if (amount === "" || interestRate === "" || duration === "" || principal <= 0 || annualRate < 0 || period <= 0)
        {
            setError("Please enter valid values in all fields.");
            return;
        }

        const monthlyRate = annualRate / 100 / 12;

        let months;

        if(isFinance)
        {
            months = period * 12;
        }
        else
        {
            months = durationType === "years"
                ? period * 12
                : period;
        }

        if (isFinance) {

            // Calculate the monthly loan instalment
            let monthlyPayment;

            if(monthlyRate === 0)
            {
                monthlyPayment = principal / months;
            }
            else
            {
                monthlyPayment =
                    principal *
                    monthlyRate *
                    Math.pow(1 + monthlyRate, months) /
                    (Math.pow(1 + monthlyRate, months) - 1);
            }

            const totalAmount = monthlyPayment * months;
            const totalInterest = totalAmount - principal;

            setResults({
                totalAmount,
                totalInterest,
                monthlyPayment
            });

        }
        else
        {
            // Calculate compound investment growth
            const totalAmount =
                principal * Math.pow(1 + monthlyRate, months);

            const totalInterest = totalAmount - principal;

            setResults({
                totalAmount,
                totalInterest
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

                {/* Modal heading */}
                <div className="mb-6 flex items-center justify-between">

                    <h2 className="text-xl font-bold text-gray-900">
                        {isFinance
                            ? "Finance Calculator"
                            : "Investment Calculator"}
                    </h2>

                    <button
                        onClick={onClose}
                        className="text-2xl text-gray-500 hover:text-gray-900"
                    >
                        &times;
                    </button>

                </div>

                {/* Calculator form */}
                <form onSubmit={calculate} className="space-y-4">

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            {isFinance ? "Loan Amount (R)" : "Investment Amount (R)"}
                        </label>

                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-gray-700"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Annual Interest Rate (%)
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={interestRate}
                            onChange={(e) => setInterestRate(e.target.value)}
                            placeholder="Enter interest rate"
                            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-gray-700"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            {isFinance ? "Duration (Years)" : "Investment Duration"}
                        </label>

                        <div className="flex gap-2">

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                placeholder="Enter duration"
                                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-gray-700"
                            />

                            {!isFinance && (
                                <select
                                    value={durationType}
                                    onChange={(e) => setDurationType(e.target.value)}
                                    className="rounded-lg border border-gray-300 p-3 outline-none focus:border-gray-700"
                                >
                                    <option value="months">Months</option>
                                    <option value="years">Years</option>
                                </select>
                            )}

                        </div>
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-gray-900 p-3 font-semibold text-white transition hover:bg-gray-700"
                    >
                        Calculate
                    </button>

                </form>

                {/* Calculation results */}
                {results && (
                    <div className="mt-6 space-y-3 rounded-lg bg-gray-100 p-4">

                        <h3 className="font-bold text-gray-900">
                            Calculation Results
                        </h3>

                        <div className="flex justify-between gap-4 text-sm">
                            <span className="text-gray-600">
                                Total Amount
                            </span>

                            <span className="font-semibold text-gray-900">
                                {formatCurrency(results.totalAmount)}
                            </span>
                        </div>

                        <div className="flex justify-between gap-4 text-sm">
                            <span className="text-gray-600">
                                {isFinance ? "Total Interest Paid" : "Total Interest Earned"}
                            </span>

                            <span className="font-semibold text-gray-900">
                                {formatCurrency(results.totalInterest)}
                            </span>
                        </div>

                        {isFinance && (
                            <div className="flex justify-between gap-4 border-t border-gray-300 pt-3 text-sm">
                                <span className="text-gray-600">
                                    Monthly Instalment
                                </span>

                                <span className="font-bold text-gray-900">
                                    {formatCurrency(results.monthlyPayment)}
                                </span>
                            </div>
                        )}

                    </div>
                )}

            </div>

        </div>
    );
}

export default Calculator;
