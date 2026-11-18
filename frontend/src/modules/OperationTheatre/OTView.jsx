import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Calendar, 
  UserCheck, 
  CheckCircle, 
  Clock, 
  Plus, 
  AlertCircle,
  FileCheck2,
  X
} from 'lucide-react';
import api from '../../services/api';

export const OTView = () => {
  const [schedules, setSchedules] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    patient: '',
    leadSurgeon: '',
    procedureName: 'Laparoscopic Cholecystectomy',
    otRoomNumber: 'OT Suite 1 (General Surgery)',
    scheduledStartTime: new Date().toISOString().slice(0, 16),
    estimatedDurationMinutes: 90,
    anesthesiaType: 'GENERAL'
  });

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/ot');
      if (data.success) {
        setSchedules(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
    const loadMasters = async () => {
      try {
        const [pRes, dRes] = await Promise.all([
          api.get('/patients?limit=50'),
          api.get('/users/doctors')
        ]);
        if (pRes.data.success) {
          setPatients(pRes.data.data);
          if (pRes.data.data.length > 0) setForm(prev => ({ ...prev, patient: pRes.data.data[0]._id }));
        }
        if (dRes.data.success) {
          setDoctors(dRes.data.data);
          if (dRes.data.data.length > 0) setForm(prev => ({ ...prev, leadSurgeon: dRes.data.data[0]._id }));
        }
      } catch (e) {}
    };
    loadMasters();
  }, []);

  const handleCreateOT = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/ot', form);
      if (data.success) {
        alert('Operation Theatre scheduled successfully!');
        setShowAddModal(false);
        fetchSchedules();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule OT');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/ot/${id}`, { status });
      if (data.success) fetchSchedules();
    } catch (e) {
      alert('Status update failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Activity className="w-6 h-6 text-teal-600" />
            <span>Operation Theatre (OT) & Surgical Suite Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Surgical team assignment, WHO surgical safety checklist, intraoperative anesthesia, and PACU recovery
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Book Surgical Suite</span>
        </button>
      </div>

      {/* OT Schedules Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">OT Suite</th>
                <th className="px-6 py-4">Patient Information</th>
                <th className="px-6 py-4">Procedure</th>
                <th className="px-6 py-4">Lead Surgeon</th>
                <th className="px-6 py-4">Scheduled Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-400">No surgical cases scheduled.</td>
                </tr>
              ) : (
                schedules.map(ot => (
                  <tr key={ot._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                      {ot.otRoomNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {ot.patient?.firstName} {ot.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">MRN: {ot.patient?.mrn}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-teal-700 dark:text-teal-400">
                      {ot.procedureName}
                      <p className="text-[10px] text-slate-400">{ot.anesthesiaType} Anesthesia</p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                      {ot.leadSurgeon?.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {new Date(ot.scheduledStartTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        ot.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        ot.status === 'SURGERY_IN_PROGRESS' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' :
                        'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                      }`}>
                        {ot.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1.5">
                      {ot.status === 'SCHEDULED' && (
                        <button
                          onClick={() => handleUpdateStatus(ot._id, 'SURGERY_IN_PROGRESS')}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold shadow-sm"
                        >
                          Start Surgery
                        </button>
                      )}
                      {ot.status === 'SURGERY_IN_PROGRESS' && (
                        <button
                          onClick={() => handleUpdateStatus(ot._id, 'IN_PACU_RECOVERY')}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-sm"
                        >
                          Move to PACU
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Book OT Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Schedule Surgical Procedure</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOT} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Patient *
                </label>
                <select
                  required
                  value={form.patient}
                  onChange={(e) => setForm({ ...form, patient: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none"
                >
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Lead Surgeon *
                </label>
                <select
                  required
                  value={form.leadSurgeon}
                  onChange={(e) => setForm({ ...form, leadSurgeon: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none"
                >
                  {doctors.map(d => (
                    <option key={d._id} value={d._id}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Procedure Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.procedureName}
                  onChange={(e) => setForm({ ...form, procedureName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    OT Suite
                  </label>
                  <select
                    value={form.otRoomNumber}
                    onChange={(e) => setForm({ ...form, otRoomNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="OT Suite 1 (Cardio-Thoracic)">OT Suite 1 (Cardio-Thoracic)</option>
                    <option value="OT Suite 2 (Orthopedics & Joint)">OT Suite 2 (Orthopedics & Joint)</option>
                    <option value="OT Suite 3 (Laparoscopic / GI)">OT Suite 3 (Laparoscopic / GI)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Anesthesia Type
                  </label>
                  <select
                    value={form.anesthesiaType}
                    onChange={(e) => setForm({ ...form, anesthesiaType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="GENERAL">General Anesthesia</option>
                    <option value="SPINAL">Spinal Block</option>
                    <option value="EPIDURAL">Epidural</option>
                    <option value="LOCAL">Local / Sedation</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Confirm OT Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
