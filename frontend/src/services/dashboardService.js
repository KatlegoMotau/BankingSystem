import api from "./api.js";

// Retrieve the logged-in user's profile
async function getCurrentUser() {

    const response = await api.get("/users/me");

    return response.data;
}

// Retrieve the logged-in user's accounts
async function getMyAccounts() {

    const response = await api.get("/accounts/me");

    return response.data;
}

export { getCurrentUser, getMyAccounts };
