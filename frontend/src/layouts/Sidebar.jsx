import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Stethoscope, 
  AlertCircle, 
  BedDouble, 
  HeartPulse, 
  FlaskConical, 
  Scan, 
  Pill, 
  Receipt, 
  ShieldCheck, 
  Boxes, 
  Activity, 
  Droplet, 
  Sparkles, 
  BarChart3, 
  Settings, 
  UserCircle,
  Hospital as HospitalIcon,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Sidebar = ({ collapsed, setCollapsed, mobileOpen = false, setMobileOpen = () => {} }) => {
  const { user, role } = useAuth();
  const isCompact = collapsed && !mobileOpen;

  const STAFF_ROLES = [
    'SUPER_ADMIN',
    'HOSPITAL_ADMIN',
    'RECEPTIONIST',
    'DOCTOR',
    'NURSE',
    'LAB_TECHNICIAN',
    'RADIOLOGY_TECHNICIAN',
    'PHARMACIST',
    'BILLING_CASHIER'
  ];

  const navigation = [
    {
      group: 'CLINICAL & PATIENTS',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: STAFF_ROLES },
        { name: 'Patient Registry', path: '/patients', icon: Users, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE'] },
        { name: 'Appointments & Queue', path: '/appointments', icon: Calendar, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE'] },
        { name: 'OPD Consultation', path: '/consultation', icon: Stethoscope, roles: ['SUPER_ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
        { name: 'Emergency / Triage', path: '/emergency', icon: AlertCircle, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
      ]
    },
    {
      group: 'INPATIENT & NURSING',
      items: [
        { name: 'IPD & Bed Map', path: '/ipd', icon: BedDouble, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
        { name: 'Nursing Station', path: '/nursing', icon: HeartPulse, roles: ['SUPER_ADMIN', 'NURSE', 'DOCTOR'] },
        { name: 'Operation Theatre', path: '/ot', icon: Activity, roles: ['SUPER_ADMIN', 'DOCTOR', 'NURSE'] },
      ]
    },
    {
      group: 'DIAGNOSTICS & DRUGS',
      items: [
        { name: 'Laboratory', path: '/laboratory', icon: FlaskConical, roles: ['SUPER_ADMIN', 'LAB_TECHNICIAN', 'DOCTOR'] },
        { name: 'Radiology / PACS', path: '/radiology', icon: Scan, roles: ['SUPER_ADMIN', 'RADIOLOGY_TECHNICIAN', 'DOCTOR'] },
        { name: 'Pharmacy POS', path: '/pharmacy', icon: Pill, roles: ['SUPER_ADMIN', 'PHARMACIST', 'DOCTOR'] },
        { name: 'Blood Bank', path: '/blood-bank', icon: Droplet, roles: ['SUPER_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN'] },
      ]
    },
    {
      group: 'FINANCE & SUPPLY',
      items: [
        { name: 'Billing & Cashier', path: '/billing', icon: Receipt, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_CASHIER'] },
        { name: 'Insurance / TPA', path: '/insurance', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_CASHIER'] },
        { name: 'Inventory & Store', path: '/inventory', icon: Boxes, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST'] },
        { name: 'Housekeeping', path: '/housekeeping', icon: Sparkles, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'NURSE'] },
      ]
    },
    {
      group: 'MANAGEMENT & PORTAL',
      items: [
        { name: 'Reports & MIS', path: '/reports', icon: BarChart3, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'] },
        { name: 'Patient Portal', path: '/patient-portal', icon: UserCircle, roles: ['PATIENT', 'SUPER_ADMIN'] },
        { name: role === 'SUPER_ADMIN' ? 'System & Security Admin' : 'Hospital Staff & Masters', path: '/admin', icon: Settings, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN'] },
      ]
    }
  ];

  const visibleSections = navigation
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => item.roles.includes('*') || item.roles.includes(role) || role === 'SUPER_ADMIN'
      )
    }))
    .filter((section) => section.items.length > 0);

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden no-print"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 lg:z-30 h-screen transition-all duration-300 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCompact ? 'w-20' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <Link 
            to="/" 
            onClick={() => setMobileOpen(false)}
            className="flex items-center space-x-3 overflow-hidden group cursor-pointer hover:opacity-90 transition"
            title="Return to Hospital Landing Page"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-600 group-hover:bg-teal-700 flex items-center justify-center text-white shadow-md shadow-teal-500/20 shrink-0 group-hover:scale-105 transition-all">
              <HospitalIcon className="w-6 h-6" />
            </div>
            {!isCompact && (
              <div className="leading-tight">
                <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white flex items-center">
                  Med<span className="text-teal-600">Core</span>
                </span>
                <span className="text-[10px] uppercase font-semibold text-teal-600 tracking-wider block">
                  Enterprise HMS
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {visibleSections.map((section, idx) => (
            <div key={idx}>
              {!isCompact && (
                <h3 className="px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                  {section.group}
                </h3>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 font-semibold'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                          } ${isCompact ? 'justify-center px-0' : ''}`
                        }
                        title={isCompact ? item.name : undefined}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        {!isCompact && <span className="truncate">{item.name}</span>}
                      </NavLink>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Organization Badge */}
        {!isCompact && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
              {user?.hospital?.name || 'MedCore Central'}
            </p>
            <p className="text-[11px] text-teal-600">v1.0 Production Ready</p>
          </div>
        )}
      </aside>
    </>
  );
};
