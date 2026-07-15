import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from '@/lib/auth';
import Landing from '@/pages/Landing';
import AuthPage from '@/pages/AuthPage';
import CustomerDashboard from '@/pages/customer/CustomerDashboard';
import BookOrder from '@/pages/customer/BookOrder';
import OrderDetail from '@/pages/customer/OrderDetail';
import DriverDashboard from '@/pages/driver/DriverDashboard';
import DriverProfile from '@/pages/driver/DriverProfile';
import StaffDashboard from '@/pages/staff/StaffDashboard';
import CustomerDetail from '@/pages/staff/CustomerDetail';
import Marketplace from '@/pages/Marketplace';
import ListingDetail from '@/pages/ListingDetail';
import SellVehicle from '@/pages/SellVehicle';
import FinanceInsurance from '@/pages/FinanceInsurance';
import TrackPublic from '@/pages/TrackPublic';
import './App.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-slate-400">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ style: { background: '#1F1F1F', color: '#F8FAFC', border: '1px solid rgba(255,255,255,0.1)' } }} />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/track" element={<RoleRoute><TrackPublic /></RoleRoute>} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/marketplace/:id" element={<RoleRoute><ListingDetail /></RoleRoute>} />
            <Route path="/sell-vehicle" element={<RoleRoute><SellVehicle /></RoleRoute>} />
            <Route path="/finance-insurance" element={<RoleRoute><FinanceInsurance /></RoleRoute>} />

            <Route path="/customer" element={<RoleRoute role="customer"><CustomerDashboard /></RoleRoute>} />
            <Route path="/customer/book" element={<RoleRoute role="customer"><BookOrder /></RoleRoute>} />
            <Route path="/customer/orders/:id" element={<RoleRoute role="customer"><OrderDetail /></RoleRoute>} />

            <Route path="/driver" element={<RoleRoute role="driver"><DriverDashboard /></RoleRoute>} />
            <Route path="/driver/profile" element={<RoleRoute role="driver"><DriverProfile /></RoleRoute>} />
            <Route path="/staff" element={<RoleRoute role="staff"><StaffDashboard /></RoleRoute>} />
            <Route path="/staff/customers/:id" element={<RoleRoute role="staff"><CustomerDetail /></RoleRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
