import api from "./api";

// Get all bank accounts
export const getAllAccounts = async () => {
    const response = await api.get("/accounts");
    return response.data;
};

// Get all transactions
export const getAllTransactions = async () => {
    const response = await api.get("/transactions");
    return response.data;
};
