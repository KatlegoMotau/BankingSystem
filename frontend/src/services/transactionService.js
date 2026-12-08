import api from "./api.js";

// Retrieve transactions belonging to a specific account
async function getAccountTransactions(accountNumber) {
    const response = await api.get(`/transactions/account/${accountNumber}`);
    return response.data;
}

// Submit a transfer between two accounts
async function transferFunds(transferData) {
    const response = await api.post("/transactions/transfer", transferData);
    return response.data;
}

// Confirm a pending transaction
async function confirmTransaction(transactionId) {
    const response = await api.patch(
        `/transaction-confirmations/${transactionId}/confirm`
    );

    return response.data;
}

// Reject a pending transaction
async function rejectTransaction(transactionId) {
    const response = await api.patch(
        `/transaction-confirmations/${transactionId}/reject`
    );

    return response.data;
}

export {
    getAccountTransactions,
    transferFunds,
    confirmTransaction,
    rejectTransaction
};