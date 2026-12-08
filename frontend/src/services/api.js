import axios from "axios";

// Backend API base URL
const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach the JWT to requests
api.interceptors.request.use(
    (config) => {

        const token = sessionStorage.getItem("token");

        if(token)
        {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
