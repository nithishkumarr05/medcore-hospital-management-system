import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { PatientList } from './modules/Patients/PatientList';
import { AppointmentsView } from './modules/Appointments/AppointmentsView';
import { ConsultationWorkspace } from './modules/Consultation/ConsultationWorkspace';
import { EmergencyView } from './modules/Emergency/EmergencyView';
import { IPDView } from './modules/IPD/IPDView';
import { NursingStation } from './modules/Nursing/NursingStation';
import { PharmacyView } from './modules/Pharmacy/PharmacyView';
import { LaboratoryView } from './modules/Laboratory/LaboratoryView';
import { RadiologyView } from './modules/Radiology/RadiologyView';
import { BillingView } from './modules/Billing/BillingView';
import { InsuranceView } from './modules/Insurance/InsuranceView';
import { InventoryView } from './modules/Inventory/InventoryView';
import { BloodBankView } from './modules/BloodBank/BloodBankView';
import { OTView } from './modules/OperationTheatre/OTView';
import { HousekeepingView } from './modules/Housekeeping/HousekeepingView';
import { ReportsView } from './modules/Reports/ReportsView';
import { PatientPortalView } from './modules/PatientPortal/PatientPortalView';
import { AdminView } from './modules/Admin/AdminView';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-teal-400 font-bold text-sm">
        Initializing GrowwPark HMS Enterprise Session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Guard (prevents logged in users from seeing login again)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, getRoleDefaultRoute } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={getRoleDefaultRoute(user.role)} replace />;
  }

  return children;
};

// Automatic Landing Redirect based on authenticated user's role
const RoleHomeRedirect = () => {
  const { user, getRoleDefaultRoute } = useAuth();
  return <Navigate to={getRoleDefaultRoute(user?.role)} replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<RoleHomeRedirect />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="patients" element={<PatientList />} />
            <Route path="appointments" element={<AppointmentsView />} />
            <Route path="consultation" element={<ConsultationWorkspace />} />
            <Route path="emergency" element={<EmergencyView />} />
            <Route path="ipd" element={<IPDView />} />
            <Route path="nursing" element={<NursingStation />} />
            <Route path="pharmacy" element={<PharmacyView />} />
            <Route path="laboratory" element={<LaboratoryView />} />
            <Route path="radiology" element={<RadiologyView />} />
            <Route path="billing" element={<BillingView />} />
            <Route path="insurance" element={<InsuranceView />} />
            <Route path="inventory" element={<InventoryView />} />
            <Route path="blood-bank" element={<BloodBankView />} />
            <Route path="ot" element={<OTView />} />
            <Route path="housekeeping" element={<HousekeepingView />} />
            <Route path="reports" element={<ReportsView />} />
            <Route path="patient-portal" element={<PatientPortalView />} />
            <Route path="admin" element={<AdminView />} />
          </Route>

          <Route path="*" element={<RoleHomeRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
