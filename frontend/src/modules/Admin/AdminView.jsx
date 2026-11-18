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
  X
} from 'lucide-react';
import api from '../../services/api';

export const AdminView = () => {
  const [tab, setTab] = useState('users'); // users, departments, wards, audit
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [wards, setWards] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // New User Form State
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'DOCTOR',
    phone: '',
    specialty: '',
    consultationFee: 500
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, dRes, wRes, aRes] = await Promise.all([
        api.get('/users'),
        api.get('/hospitals/departments'),
        api.get('/hospitals/wards'),
        api.get('/audit-logs')
      ]);
      if (uRes.data.success) setUsers(uRes.data.data);
      if (dRes.data.success) setDepartments(dRes.data.data);
      if (wRes.data.success) setWards(wRes.data.data);
      if (aRes.data.success) setAuditLogs(aRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users', userForm);
      if (data.success) {
        setShowAddUser(false);
        fetchData();
        alert(`User account created for ${data.data.name} (${data.data.role})`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Settings className="w-6 h-6 text-teal-600" />
            <span>Hospital Administration & Enterprise Security</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            User access management, clinical departments, ward tariffs, and immutable audit trails
          </p>
        </div>

        {tab === 'users' && (
          <button
            onClick={() => setShowAddUser(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Create Staff Account</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'users', label: 'User Roles & Staff', icon: Users },
          { id: 'departments', label: 'Clinical Departments', icon: Building },
          { id: 'wards', label: 'Wards & Bed Tariffs', icon: BedDouble },
          { id: 'audit', label: 'Security Audit Logs', icon: History },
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
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Employee / Staff Name</th>
                  <th className="px-6 py-4">System Role</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Specialty / Fee</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{u.phone || '-'}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {u.specialty ? `${u.specialty} (₹${u.consultationFee})` : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {u.status}
                      </span>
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

      {/* Tab: Audit Logs */}
      {tab === 'audit' && (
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
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {log.module}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {log.userName || 'System'}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {log.userRole || '-'}
                      </td>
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
              <h2 className="text-base font-black text-slate-900 dark:text-white">Create Staff Account</h2>
              <button onClick={() => setShowAddUser(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 mt-4">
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@growwpark.com"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    System Role *
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    <option value="DOCTOR">Doctor</option>
                    <option value="NURSE">Nurse</option>
                    <option value="RECEPTIONIST">Receptionist</option>
                    <option value="LAB_TECHNICIAN">Lab Technician</option>
                    <option value="RADIOLOGY_TECHNICIAN">Radiology Technician</option>
                    <option value="PHARMACIST">Pharmacist</option>
                    <option value="BILLING_CASHIER">Billing Cashier</option>
                    <option value="INSURANCE_TPA">Insurance / TPA</option>
                    <option value="STORE_INVENTORY">Store & Inventory</option>
                    <option value="HOSPITAL_ADMIN">Hospital Admin</option>
                    <option value="MANAGEMENT">Management</option>
                  </select>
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
    </div>
  );
};
