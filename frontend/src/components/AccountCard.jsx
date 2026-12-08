function AccountCard({ account, children }) {

    // Choose a card colour based on the account type
    const cardStyles = {
        SAVINGS: "bg-gradient-to-br from-blue-600 via-blue-800 to-blue-950 text-white",
        CHEQUE: "bg-gradient-to-br from-gray-300 via-gray-400 to-gray-600 text-gray-900",
        BUSINESS: "bg-gradient-to-br from-gray-900 via-black to-gray-950 text-white"
    };

    // Select the correct card colour
    const cardStyle = cardStyles[account.accountType] ||
        "bg-gradient-to-br from-gray-700 to-gray-900 text-white";

    // Format account type
    function formatAccountType(accountType) {

        return accountType
            .toLowerCase()
            .replace(/_/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

    }

    // Format account balance as South African Rand
    function formatBalance(balance) {

        return new Intl.NumberFormat("en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(Number(balance || 0));

    }

    // Format the account number for display
    function formatAccountNumber(accountNumber) {

        return String(accountNumber)
            .replace(/(\d{4})(?=\d)/g, "$1 ");

    }

    return (

        <div>

            {/* Bank Card */}
            <div className={`${cardStyle} relative overflow-hidden rounded-2xl p-6 shadow-lg min-h-[230px] flex flex-col justify-between`}>

                {/* Decorative Background */}
                <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/10"></div>

                <div className="absolute -right-5 -bottom-20 w-48 h-48 rounded-full bg-white/10"></div>

                {/* Card Header */}
                <div className="relative flex items-center justify-between">

                    <div>
                        <p className="text-xs uppercase tracking-widest opacity-75">
                            Banking System
                        </p>

                        <h3 className="text-lg font-bold mt-1">
                            {formatAccountType(account.accountType)} Account
                        </h3>
                    </div>

                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        account.active
                            ? "bg-green-400/20 text-green-800"
                            : "bg-red-400/20 text-red-800"
                    }`}>
                        {account.active ? "ACTIVE" : "INACTIVE"}
                    </span>

                </div>

                {/* Card Chip and Contactless Symbol */}
                <div className="relative flex items-center justify-between mt-5">

                    {/* Decorative Chip */}
                    <div className="w-12 h-9 rounded-md bg-gradient-to-br from-yellow-200 via-yellow-400 to-yellow-600 border border-yellow-700/40 grid grid-cols-2 grid-rows-2 overflow-hidden">

                        <div className="border-r border-b border-yellow-800/40"></div>
                        <div className="border-b border-yellow-800/40"></div>
                        <div className="border-r border-yellow-800/40"></div>
                        <div></div>

                    </div>

                    <span className="text-2xl opacity-80">
                        )))
                    </span>

                </div>

                {/* Account Number */}
                <div className="relative mt-5">

                    <p className="text-xs uppercase tracking-widest opacity-70">
                        Account Number
                    </p>

                    <p className="text-xl sm:text-2xl font-semibold tracking-wider mt-1">
                        {formatAccountNumber(account.accountNumber)}
                    </p>

                </div>

                {/* Card Footer */}
                <div className="relative flex items-end justify-between mt-5">

                    <div>
                        <p className="text-xs uppercase tracking-widest opacity-70">
                            Available Balance
                        </p>

                        <p className="text-xl font-bold mt-1">
                            {formatBalance(account.balance)}
                        </p>
                    </div>

                    <p className="text-xs font-bold tracking-widest opacity-80">
                        {account.active ? "VALID ACCOUNT" : "SUSPENDED"}
                    </p>

                </div>

            </div>

            {/* Optional Actions */}
            {children && (
                <div className="mt-4">
                    {children}
                </div>
            )}

        </div>

    );

}

export default AccountCard;
