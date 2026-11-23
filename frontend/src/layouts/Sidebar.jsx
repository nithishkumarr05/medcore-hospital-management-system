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
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, role } = useAuth();

  const navigation = [
    {
      group: 'CLINICAL & PATIENTS',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['*'] },
        { name: 'Patient Registry', path: '/patients', icon: Users, roles: ['*'] },
        { name: 'Appointments & Queue', path: '/appointments', icon: Calendar, roles: ['*'] },
        { name: 'OPD Consultation', path: '/consultation', icon: Stethoscope, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
        { name: 'Emergency / Triage', path: '/emergency', icon: AlertCircle, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'] },
      ]
    },
    {
      group: 'INPATIENT & NURSING',
      items: [
        { name: 'IPD & Bed Map', path: '/ipd', icon: BedDouble, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'MANAGEMENT'] },
        { name: 'Nursing Station', path: '/nursing', icon: HeartPulse, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'NURSE', 'DOCTOR'] },
        { name: 'Operation Theatre', path: '/ot', icon: Activity, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE'] },
      ]
    },
    {
      group: 'DIAGNOSTICS & DRUGS',
      items: [
        { name: 'Laboratory', path: '/laboratory', icon: FlaskConical, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'LAB_TECHNICIAN', 'DOCTOR'] },
        { name: 'Radiology / PACS', path: '/radiology', icon: Scan, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RADIOLOGY_TECHNICIAN', 'DOCTOR'] },
        { name: 'Pharmacy POS', path: '/pharmacy', icon: Pill, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST', 'DOCTOR'] },
        { name: 'Blood Bank', path: '/blood-bank', icon: Droplet, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN'] },
      ]
    },
    {
      group: 'FINANCE & SUPPLY',
      items: [
        { name: 'Billing & Cashier', path: '/billing', icon: Receipt, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_CASHIER', 'MANAGEMENT'] },
        { name: 'Insurance / TPA', path: '/insurance', icon: ShieldCheck, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'INSURANCE_TPA', 'BILLING_CASHIER'] },
        { name: 'Inventory & Store', path: '/inventory', icon: Boxes, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'STORE_INVENTORY', 'PHARMACIST'] },
        { name: 'Housekeeping', path: '/housekeeping', icon: Sparkles, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'NURSE', 'MANAGEMENT'] },
      ]
    },
    {
      group: 'MANAGEMENT & PORTAL',
      items: [
        { name: 'Reports & MIS', path: '/reports', icon: BarChart3, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'MANAGEMENT', 'DOCTOR'] },
        { name: 'Patient Portal', path: '/patient-portal', icon: UserCircle, roles: ['*'] },
        { name: 'Admin & Masters', path: '/admin', icon: Settings, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN'] },
      ]
    }
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
        <Link 
          to="/" 
          className="flex items-center space-x-3 overflow-hidden group cursor-pointer hover:opacity-90 transition"
          title="Return to Hospital Landing Page"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-600 group-hover:bg-teal-700 flex items-center justify-center text-white shadow-md shadow-teal-500/20 shrink-0 group-hover:scale-105 transition-all">
            <HospitalIcon className="w-6 h-6" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white flex items-center">
                Groww<span className="text-teal-600">Park</span>
              </span>
              <span className="text-[10px] uppercase font-semibold text-teal-600 tracking-wider block">
                Enterprise HMS
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navigation.map((section, idx) => (
          <div key={idx}>
            {!collapsed && (
              <h3 className="px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                {section.group}
              </h3>
            )}
            <div className="space-y-1">
              {section.items
                .filter(item => item.roles.includes('*') || item.roles.includes(role) || role === 'SUPER_ADMIN')
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                        } ${collapsed ? 'justify-center px-0' : ''}`
                      }
                      title={collapsed ? item.name : undefined}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {!collapsed && <span className="truncate">{item.name}</span>}
                    </NavLink>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Organization Badge */}
      {!collapsed && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
            {user?.hospital?.name || 'GrowwPark Central'}
          </p>
          <p className="text-[11px] text-teal-600">v1.0 Production Ready</p>
        </div>
      )}
    </aside>
  );
};
