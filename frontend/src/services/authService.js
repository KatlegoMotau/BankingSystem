import api from "./api.js";

// Register a new user
async function registerUser(userData) {

    const response = await api.post(
        "/users/register",
        userData
    );

    return response.data;
}

// Login an existing user
async function loginUser(loginData) {

    const response = await api.post(
        "/auth/login",
        loginData
    );

    return response.data;
}

export { registerUser, loginUser };
