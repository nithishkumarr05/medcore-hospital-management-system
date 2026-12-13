import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { TokenDisplayBoard } from './pages/TokenDisplayBoard';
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

// Protected Route Guard for Staff & Clinical Workspaces
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-teal-400 font-bold text-sm">
        Initializing MedCore HMS Enterprise Session...
      </div>
    );
  }

  if (!isAuthenticated) {
    const isPatientPath = typeof window !== 'undefined' && window.location.pathname.includes('patient');
    return <Navigate to={isPatientPath ? "/login?type=patient" : "/login?type=staff"} replace />;
  }

  return children;
};

// Prevents PATIENT accounts from accessing internal Hospital Staff routes
const StaffOnlyRoute = ({ children }) => {
  const { user } = useAuth();
  if (user?.role === 'PATIENT') {
    return <Navigate to="/patient-portal" replace />;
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

// Fallback Route Handler
const RouteFallback = () => {
  const { isAuthenticated, user, getRoleDefaultRoute } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getRoleDefaultRoute(user.role)} replace />;
  }
  return <Navigate to="/" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Hospital Website, Landing Page & Waiting Hall Live Token Display */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/token-display" element={<TokenDisplayBoard />} />

          {/* Secure Staff & Patient Login Page */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />

          {/* Protected Clinical, Administrative & Operational Modules */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<StaffOnlyRoute><Dashboard /></StaffOnlyRoute>} />
            <Route path="/patients" element={<StaffOnlyRoute><PatientList /></StaffOnlyRoute>} />
            <Route path="/appointments" element={<StaffOnlyRoute><AppointmentsView /></StaffOnlyRoute>} />
            <Route path="/consultation" element={<StaffOnlyRoute><ConsultationWorkspace /></StaffOnlyRoute>} />
            <Route path="/emergency" element={<StaffOnlyRoute><EmergencyView /></StaffOnlyRoute>} />
            <Route path="/ipd" element={<StaffOnlyRoute><IPDView /></StaffOnlyRoute>} />
            <Route path="/nursing" element={<StaffOnlyRoute><NursingStation /></StaffOnlyRoute>} />
            <Route path="/pharmacy" element={<StaffOnlyRoute><PharmacyView /></StaffOnlyRoute>} />
            <Route path="/laboratory" element={<StaffOnlyRoute><LaboratoryView /></StaffOnlyRoute>} />
            <Route path="/radiology" element={<StaffOnlyRoute><RadiologyView /></StaffOnlyRoute>} />
            <Route path="/billing" element={<StaffOnlyRoute><BillingView /></StaffOnlyRoute>} />
            <Route path="/insurance" element={<StaffOnlyRoute><InsuranceView /></StaffOnlyRoute>} />
            <Route path="/inventory" element={<StaffOnlyRoute><InventoryView /></StaffOnlyRoute>} />
            <Route path="/blood-bank" element={<StaffOnlyRoute><BloodBankView /></StaffOnlyRoute>} />
            <Route path="/ot" element={<StaffOnlyRoute><OTView /></StaffOnlyRoute>} />
            <Route path="/housekeeping" element={<StaffOnlyRoute><HousekeepingView /></StaffOnlyRoute>} />
            <Route path="/reports" element={<StaffOnlyRoute><ReportsView /></StaffOnlyRoute>} />
            <Route path="/patient-portal" element={<PatientPortalView />} />
            <Route path="/admin" element={<StaffOnlyRoute><AdminView /></StaffOnlyRoute>} />
          </Route>

          {/* Catch-all Wildcard Route */}
          <Route path="*" element={<RouteFallback />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
