import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SellerApplications from './pages/SellerApplications';
import SellerApplicationDetail from './pages/SellerApplicationDetail';
import DeliveryApplications from './pages/DeliveryApplications';
import DeliveryApplicationDetail from './pages/DeliveryApplicationDetail';
import KycSubmissions from './pages/KycSubmissions';
import KycDetail from './pages/KycDetail';
import Users from './pages/Users';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('adminToken');
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/"          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/sellers"   element={<ProtectedRoute><SellerApplications /></ProtectedRoute>} />
        <Route path="/sellers/:id" element={<ProtectedRoute><SellerApplicationDetail /></ProtectedRoute>} />
        <Route path="/delivery"  element={<ProtectedRoute><DeliveryApplications /></ProtectedRoute>} />
        <Route path="/delivery/:id" element={<ProtectedRoute><DeliveryApplicationDetail /></ProtectedRoute>} />
        <Route path="/kyc"       element={<ProtectedRoute><KycSubmissions /></ProtectedRoute>} />
        <Route path="/kyc/:id"   element={<ProtectedRoute><KycDetail /></ProtectedRoute>} />
        <Route path="/users"     element={<ProtectedRoute><Users /></ProtectedRoute>} />
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
