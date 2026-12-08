import api from "./api.js";

// Retrieve the logged-in user's personal details
async function getMyDetails() {
    const response = await api.get("/users/me");
    return response.data;
}

// Update the logged-in user's personal details
async function updateMyDetails(userData) {
    const response = await api.put("/users/me", userData);
    return response.data;
}

// Retrieve the logged-in user's bank accounts
async function getMyAccounts() {
    const response = await api.get("/accounts/me");
    return response.data;
}

// Deactivate a bank account
async function deactivateAccount(accountNumber) {
    const response = await api.patch(
        `/accounts/${accountNumber}/deactivate`
    );

    return response.data;
}

// Activate a bank account
async function activateAccount(accountNumber) {
    const response = await api.patch(
        `/accounts/${accountNumber}/activate`
    );

    return response.data;
}

// Change the logged-in user's password
async function changeMyPassword(passwordData) {
    const response = await api.patch(
        "/users/me/change-password",
        passwordData
    );

    return response.data;
}

export {getMyDetails, updateMyDetails, getMyAccounts, deactivateAccount, activateAccount, changeMyPassword};