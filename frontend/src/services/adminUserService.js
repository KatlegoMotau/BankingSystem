import api from "./api";

// Get all registered customers
export const getAllCustomers = async () => {
    const response = await api.get("/users");
    return response.data;
};

// Get all soft-deleted customers
export const getDeletedCustomers = async () => {
    const response = await api.get("/users/deleted");
    return response.data;
};

// Get customer details, including accounts and transactions
export const getCustomerDetails = async (id) => {
    const response = await api.get(`/users/${id}/details`);
    return response.data;
};

// Activate a customer
export const activateCustomer = async (id) => {
    const response = await api.patch(`/users/${id}/activate`);
    return response.data;
};

// Deactivate a customer
export const deactivateCustomer = async (id) => {
    const response = await api.patch(`/users/${id}/deactivate`);
    return response.data;
};

// Soft-delete a customer
export const softDeleteCustomer = async (id) => {
    const response = await api.patch(`/users/${id}/soft-delete`);
    return response.data;
};

// Restore a deleted customer
export const restoreCustomer = async (id) => {
    const response = await api.patch(`/users/${id}/restore`);
    return response.data;
};
