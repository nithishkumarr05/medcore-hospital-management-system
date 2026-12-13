import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Building, 
  Users, 
  History, 
  BedDouble, 
  Plus,
  Lock,
  X,
  KeyRound,
  UserCheck,
  UserX,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const AdminView = () => {
  const { role } = useAuth();
  const isSuperAdmin = role === 'SUPER_ADMIN';

  const [tab, setTab] = useState('users'); // users, departments, wards, hospitals, audit
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [wards, setWards] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Hospital Form State (Super Admin only)
  const [showAddHospital, setShowAddHospital] = useState(false);
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    code: '',
    email: '',
    phone: '',
    city: 'Bengaluru',
    state: 'Karnataka'
  });

  // New User Form State
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    loginId: '',
    password: 'password123',
    role: 'DOCTOR',
    phone: '',
    specialty: '',
    consultationFee: 500
  });

  // Password Reset Modal State
  const [resetModalUser, setResetModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState('password123');
  const [resetLoading, setResetLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const requests = [
        api.get('/users'),
        api.get('/hospitals/departments'),
        api.get('/hospitals/wards')
      ];
      if (isSuperAdmin) {
        requests.push(api.get('/hospitals'), api.get('/audit-logs'));
      }

      const [uRes, dRes, wRes, hRes, aRes] = await Promise.all(requests);
      if (uRes.data.success) setUsers(uRes.data.data);
      if (dRes.data.success) setDepartments(dRes.data.data);
      if (wRes.data.success) setWards(wRes.data.data);
      if (hRes?.data?.success) setHospitals(hRes.data.data);
      if (aRes?.data?.success) setAuditLogs(aRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isSuperAdmin]);

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/hospitals', {
        name: hospitalForm.name,
        code: hospitalForm.code.toUpperCase(),
        email: hospitalForm.email,
        phone: hospitalForm.phone,
        address: {
          city: hospitalForm.city,
          state: hospitalForm.state,
          country: 'India'
        }
      });
      if (data.success) {
        setShowAddHospital(false);
        setHospitalForm({ name: '', code: '', email: '', phone: '', city: 'Bengaluru', state: 'Karnataka' });
        fetchData();
        alert(`Hospital organization "${data.data.name}" created!`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create hospital.');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users', userForm);
      if (data.success) {
        setShowAddUser(false);
        setUserForm({
          name: '',
          email: '',
          loginId: '',
          password: 'password123',
          role: 'DOCTOR',
          phone: '',
          specialty: '',
          consultationFee: 500
        });
        fetchData();
        alert(`Account created for ${data.data.name} (Role: ${data.data.role}, Login ID: ${data.data.loginId})`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user account.');
    }
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const confirmChange = window.confirm(`Change account status of ${user.name} to ${nextStatus}?`);
    if (!confirmChange) return;

    try {
      const { data } = await api.put(`/users/${user._id}`, { status: nextStatus });
      if (data.success) {
        setUsers(users.map(u => u._id === user._id ? { ...u, status: nextStatus } : u));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update account status.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModalUser) return;
    setResetLoading(true);
    try {
      const { data } = await api.post(`/users/${resetModalUser._id}/reset-password`, {
        newPassword
      });
      if (data.success) {
        alert(data.message || `Password reset successfully for ${resetModalUser.name}`);
        setResetModalUser(null);
        setNewPassword('password123');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
              <Settings className="w-6 h-6 text-teal-600" />
              <span>{isSuperAdmin ? 'Enterprise System & Security Governance' : 'Hospital Staff & Campus Administration'}</span>
            </h1>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isSuperAdmin
                ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
            }`}>
              {isSuperAdmin ? 'Super Admin Scope' : 'Hospital Admin Scope'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isSuperAdmin
              ? 'Multi-hospital organization setup, administrator provisioning, role credentials, and immutable security audit trails'
              : 'Hospital staff accounts, clinical departments, and ward tariff management (Campus-scoped)'}
          </p>
        </div>

        <div className="flex items-center space-x-2 self-start">
          {tab === 'users' && (
            <button
              onClick={() => setShowAddUser(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Staff Account</span>
            </button>
          )}
          {tab === 'hospitals' && isSuperAdmin && (
            <button
              onClick={() => setShowAddHospital(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Hospital Campus</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'users', label: 'User Accounts & Roles', icon: Users },
          { id: 'departments', label: 'Clinical Departments', icon: Building },
          { id: 'wards', label: 'Wards & Bed Tariffs', icon: BedDouble },
          ...(isSuperAdmin
            ? [
                { id: 'hospitals', label: 'Hospital Organizations', icon: ShieldCheck },
                { id: 'audit', label: 'Security Audit Logs', icon: History }
              ]
            : [])
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center space-x-2 px-4 py-3 text-xs font-bold transition border-b-2 -mb-px ${
                tab === t.id
                  ? 'border-teal-600 text-teal-600 dark:text-teal-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab: Users & Roles */}
      {tab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Active Staff Accounts ({users.length})
              </h2>
              <p className="text-[11px] text-slate-500">
                Each account possesses dedicated Login credentials and role-specific dashboard access.
              </p>
            </div>
            <button
              onClick={fetchData}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Employee / Staff Name</th>
                  <th className="px-6 py-4">Login ID</th>
                  <th className="px-6 py-4">System Role</th>
                  <th className="px-6 py-4">Email Address</th>
                  <th className="px-6 py-4">Specialty / Fee</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60">
                        {u.loginId || u.email?.split('@')[0]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {u.specialty ? `${u.specialty} (₹${u.consultationFee})` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {!isSuperAdmin && ['SUPER_ADMIN', 'HOSPITAL_ADMIN'].includes(u.role) ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                          <Lock className="w-3 h-3" />
                          <span>Protected Admin</span>
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              u.status === 'ACTIVE'
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300'
                            }`}
                            title={u.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => {
                              setResetModalUser(u);
                              setNewPassword('password123');
                            }}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                            title="Reset Account Password"
                          >
                            Reset Key
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Departments */}
      {tab === 'departments' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {departments.map(d => (
            <div key={d._id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-teal-600">
                {d.code} • {d.type}
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">{d.name}</h3>
              <p className="text-xs text-slate-500">{d.description || 'Clinical department'}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Wards */}
      {tab === 'wards' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {wards.map(w => (
            <div key={w._id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {w.type}
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">{w.name}</h3>
              <p className="text-xs text-slate-500">{w.floor}</p>
              <p className="text-sm font-black text-teal-700 dark:text-teal-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                ₹{w.chargePerDay?.toLocaleString('en-IN')} / Day
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Hospitals (Super Admin Only) */}
      {tab === 'hospitals' && isSuperAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitals.map((h) => (
            <div key={h._id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {h.code}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {h.status}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">{h.name}</h3>
              <p className="text-xs text-slate-500">
                {h.address?.city || 'Bengaluru'}, {h.address?.state || 'Karnataka'} • {h.phone}
              </p>
              <p className="text-[11px] text-slate-400">
                Reg: {h.registrationNumber || 'N/A'} • GSTIN: {h.gstin || 'N/A'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Audit Logs (Super Admin Only) */}
      {tab === 'audit' && isSuperAdmin && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Module</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400">No security audit logs yet.</td>
                  </tr>
                ) : (
                  auditLogs.map(log => (
                    <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {log.action}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.module}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.user?.name || 'System Service'}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.user?.role || '-'}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Staff Account Modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">Create Staff Account</h2>
                <p className="text-xs text-slate-500">Assign role and specific Login ID credentials</p>
              </div>
              <button onClick={() => setShowAddUser(false)} className="p-2 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ramesh Gupta"
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Login ID (Unique)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. dr.ramesh (defaults to email prefix)"
                    value={userForm.loginId}
                    onChange={(e) => setUserForm({ ...userForm, loginId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@medcore.com"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Initial Password *
                  </label>
                  <input
                    type="text"
                    required
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    System Role *
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    <option value="DOCTOR">Doctor / Consultant</option>
                    <option value="NURSE">Nurse / Ward Care</option>
                    <option value="RECEPTIONIST">Receptionist</option>
                    <option value="LAB_TECHNICIAN">Lab Technician</option>
                    <option value="RADIOLOGY_TECHNICIAN">Radiology Technician</option>
                    <option value="PHARMACIST">Pharmacist</option>
                    <option value="BILLING_CASHIER">Billing Cashier</option>
                    {isSuperAdmin && (
                      <>
                        <option value="HOSPITAL_ADMIN">Hospital Admin</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98801 xxxxx"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              {userForm.role === 'DOCTOR' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                      Clinical Specialty
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Neurologist"
                      value={userForm.specialty}
                      onChange={(e) => setUserForm({ ...userForm, specialty: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                      Consultation Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={userForm.consultationFee}
                      onChange={(e) => setUserForm({ ...userForm, consultationFee: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Hospital Modal (Super Admin Only) */}
      {showAddHospital && isSuperAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white">Register New Hospital Campus</h3>
              <button onClick={() => setShowAddHospital(false)} className="p-1.5 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateHospital} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Hospital Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MedCore South Branch"
                  value={hospitalForm.name}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Campus Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="MC-SOUTH"
                    value={hospitalForm.code}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 80 xxxx xxxx"
                    value={hospitalForm.phone}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Contact Email *</label>
                <input
                  type="email"
                  required
                  placeholder="south@medcore.com"
                  value={hospitalForm.email}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">City</label>
                  <input
                    type="text"
                    value={hospitalForm.city}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">State</label>
                  <input
                    type="text"
                    value={hospitalForm.state}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, state: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
              <div className="pt-3 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowAddHospital(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">
                  Create Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <KeyRound className="w-5 h-5 text-teal-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reset Staff Password</h3>
              </div>
              <button onClick={() => setResetModalUser(null)} className="p-1.5 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-3 mt-4">
              <p className="text-xs text-slate-500">
                Set a new password for <strong className="text-slate-800 dark:text-slate-200">{resetModalUser.name}</strong> ({resetModalUser.role})
              </p>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  New Password
                </label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition shadow-md disabled:opacity-50"
                >
                  {resetLoading ? 'Resetting...' : 'Save New Key'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
