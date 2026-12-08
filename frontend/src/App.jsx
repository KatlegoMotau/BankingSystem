import { Routes, Route, Navigate } from 'react-router-dom';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Account from "./pages/Account.jsx";
import Details from "./pages/Details.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    return (
        <Routes>

            {/* Authentication pages */}
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* User Dashboard */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute allowedRole="APP_USER">
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

            {/* Account */}
            <Route
                path="/account"
                element={
                    <ProtectedRoute allowedRole="APP_USER">
                        <Account />
                    </ProtectedRoute>
                }
            />

            {/* Details */}
            <Route
                path="/details"
                element={
                    <ProtectedRoute allowedRole="APP_USER">
                        <Details />
                    </ProtectedRoute>
                }
            />

            {/* Admin Dashboard */}
            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute allowedRole="ADMIN">
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Admin Customer Management */}
            <Route
                path="/admin/users"
                element={
                    <ProtectedRoute allowedRole="ADMIN">
                        <AdminUsers />
                    </ProtectedRoute>
                }
            />

            {/* Default route */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Unknown routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
    );
}

export default App;
