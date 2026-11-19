import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const ROLES = {
  SUPER_ADMIN: { label: 'Super Admin', defaultPath: '/dashboard', badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
  HOSPITAL_ADMIN: { label: 'Hospital Admin', defaultPath: '/dashboard', badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300' },
  RECEPTIONIST: { label: 'Receptionist', defaultPath: '/appointments', badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
  DOCTOR: { label: 'Doctor / Consultant', defaultPath: '/consultation', badge: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300' },
  NURSE: { label: 'Nurse / Ward Care', defaultPath: '/nursing', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
  LAB_TECHNICIAN: { label: 'Lab Technician', defaultPath: '/laboratory', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
  RADIOLOGY_TECHNICIAN: { label: 'Radiology Tech', defaultPath: '/radiology', badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300' },
  PHARMACIST: { label: 'Pharmacist', defaultPath: '/pharmacy', badge: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' },
  BILLING_CASHIER: { label: 'Billing Cashier', defaultPath: '/billing', badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300' },
  INSURANCE_TPA: { label: 'Insurance / TPA', defaultPath: '/insurance', badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300' },
  STORE_INVENTORY: { label: 'Store & Inventory', defaultPath: '/inventory', badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' },
  MANAGEMENT: { label: 'Executive Management', defaultPath: '/reports', badge: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200' },
  PATIENT: { label: 'Patient Portal', defaultPath: '/patient-portal', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' }
};

export const ROLE_DASHBOARD_ROUTES = {
  SUPER_ADMIN: '/dashboard',
  HOSPITAL_ADMIN: '/dashboard',
  RECEPTIONIST: '/appointments',
  DOCTOR: '/consultation',
  NURSE: '/nursing',
  LAB_TECHNICIAN: '/laboratory',
  RADIOLOGY_TECHNICIAN: '/radiology',
  PHARMACIST: '/pharmacy',
  BILLING_CASHIER: '/billing',
  INSURANCE_TPA: '/insurance',
  STORE_INVENTORY: '/inventory',
  MANAGEMENT: '/reports',
  PATIENT: '/patient-portal'
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('growwpark_token') || null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('growwpark_theme') === 'dark' ||
    (!localStorage.getItem('growwpark_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('growwpark_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('growwpark_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  // Load user session on mount directly from backend DB verification
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        if (data.success && data.user) {
          setUser(data.user);
          if (data.user.hospital?._id) {
            localStorage.setItem('growwpark_hospital_id', data.user.hospital._id);
          }
        } else {
          logout();
        }
      } catch (err) {
        console.error('Session verification failed:', err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, [token]);

  const login = async (loginIdentifier, password) => {
    const { data } = await api.post('/auth/login', { 
      loginId: loginIdentifier,
      email: loginIdentifier,
      password 
    });

    if (data.success && data.user) {
      localStorage.setItem('growwpark_token', data.token);
      setToken(data.token);
      setUser(data.user);
      if (data.user.hospital?._id) {
        localStorage.setItem('growwpark_hospital_id', data.user.hospital._id);
      }
      return data.user;
    }
  };

  const logout = () => {
    localStorage.removeItem('growwpark_token');
    localStorage.removeItem('growwpark_hospital_id');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || 'GUEST',
        isAuthenticated: !!user,
        loading,
        darkMode,
        toggleDarkMode,
        login,
        logout,
        getRoleDefaultRoute: (r) => ROLE_DASHBOARD_ROUTES[r] || '/dashboard'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
