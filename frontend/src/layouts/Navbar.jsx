import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Sun, 
  Moon, 
  ChevronDown, 
  LogOut, 
  Shield, 
  Building,
  CheckCheck,
  UserCheck
} from 'lucide-react';
import { useAuth, ROLES } from '../contexts/AuthContext';
import api from '../services/api';

export const Navbar = ({ collapsed }) => {
  const { user, role, logout, switchRole, darkMode, toggleDarkMode } = useAuth();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const { data } = await api.get('/notifications');
        if (data.success) {
          setNotifications(data.data);
        }
      } catch (e) {
        // Silent catch
      }
    };
    fetchNotifs();
  }, []);

  const handleRoleSwitch = async (newRole) => {
    setSwitching(true);
    try {
      await switchRole(newRole);
      setShowRoleMenu(false);
    } catch (e) {
      alert(`Role switch to ${newRole} failed.`);
    } finally {
      setSwitching(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header
      className={`fixed top-0 right-0 z-20 h-16 transition-all duration-300 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 ${
        collapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Hospital Campus Context */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
          <Building className="w-4 h-4 text-teal-600" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {user?.hospital?.name || 'GrowwPark Multi-Specialty Super Hospital'}
          </span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span className="text-teal-600 font-medium">Bengaluru Hub</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-4">
        {/* Quick Role Switcher for Testing all 12 Roles */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            disabled={switching}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800/60 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 text-xs font-semibold hover:bg-teal-100 dark:hover:bg-teal-900/60 transition shadow-sm"
            title="Fast switch between all 12 roles for UAT"
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Role: {ROLES[role]?.label || role}</span>
            <ChevronDown className="w-3 h-3 text-teal-600" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Switch Role Persona (UAT Mode)
              </div>
              <div className="max-h-72 overflow-y-auto py-1">
                {Object.entries(ROLES).map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => handleRoleSwitch(key)}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/80 transition ${
                      role === key ? 'font-bold text-teal-600 bg-teal-50/50 dark:bg-teal-950/20' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{info.label}</span>
                    {role === key && <span className="w-2 h-2 rounded-full bg-teal-600"></span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          aria-label="Toggle Theme"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Hospital Notifications</span>
                <span className="text-[10px] bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full font-semibold">
                  {unreadCount} unread
                </span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No active alerts</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className="p-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-sm">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <div className="text-left hidden md:block leading-tight">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.name || 'Dr. Consultant'}</p>
              <p className="text-[10px] text-teal-600 font-semibold">{ROLES[role]?.label || role}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center space-x-2 transition mt-1 font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
