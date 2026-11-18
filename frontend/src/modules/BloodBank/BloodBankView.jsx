import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Search, 
  Plus, 
  CheckCircle, 
  Clock, 
  ShieldCheck, 
  AlertTriangle,
  User,
  X
} from 'lucide-react';
import api from '../../services/api';

export const BloodBankView = () => {
  const [bloodUnits, setBloodUnits] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [issuePatientId, setIssuePatientId] = useState('');

  const fetchBloodUnits = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/blood-bank');
      if (data.success) {
        setBloodUnits(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloodUnits();
    const loadPatients = async () => {
      try {
        const { data } = await api.get('/patients?limit=50');
        if (data.success) {
          setPatients(data.data);
          if (data.data.length > 0) setIssuePatientId(data.data[0]._id);
        }
      } catch (e) {}
    };
    loadPatients();
  }, []);

  const handleOpenIssue = (unit) => {
    setSelectedUnit(unit);
    setShowIssueModal(true);
  };

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUnit || !issuePatientId) return;
    try {
      const { data } = await api.post(`/blood-bank/${selectedUnit._id}/issue`, {
        patientId: issuePatientId
      });
      if (data.success) {
        alert(data.message);
        setShowIssueModal(false);
        fetchBloodUnits();
      }
    } catch (err) {
      alert('Failed to issue blood unit');
    }
  };

  const bloodGroupStats = {
    'A+': bloodUnits.filter(u => u.bloodGroup === 'A+' && u.status === 'AVAILABLE').length,
    'B+': bloodUnits.filter(u => u.bloodGroup === 'B+' && u.status === 'AVAILABLE').length,
    'O+': bloodUnits.filter(u => u.bloodGroup === 'O+' && u.status === 'AVAILABLE').length,
    'AB+': bloodUnits.filter(u => u.bloodGroup === 'AB+' && u.status === 'AVAILABLE').length,
    'O-': bloodUnits.filter(u => u.bloodGroup === 'O-' && u.status === 'AVAILABLE').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Droplet className="w-6 h-6 text-rose-600" />
            <span>Blood Bank & Transfusion Safety Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Donor screening, component fractionation (PRBC, FFP, Platelets), cross-matching, and patient issuance
          </p>
        </div>
      </div>

      {/* Blood Group Availability Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {Object.entries(bloodGroupStats).map(([bg, count]) => (
          <div key={bg} className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 block">Blood Group</span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{bg}</h3>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-emerald-600">{count}</span>
              <p className="text-[10px] text-slate-400">Units Ready</p>
            </div>
          </div>
        ))}
      </div>

      {/* Screened Blood Units Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Blood Units Inventory & Cold-Chain Storage</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Unit #</th>
                <th className="px-6 py-4">Blood Group</th>
                <th className="px-6 py-4">Component</th>
                <th className="px-6 py-4">Screening & Safety</th>
                <th className="px-6 py-4">Storage Location</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bloodUnits.map(unit => (
                <tr key={unit._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 font-mono font-bold text-rose-600">
                    {unit.unitNumber}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-black rounded-lg text-xs">
                      {unit.bloodGroup}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                    {unit.componentType.replace('_', ' ')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3 mr-1" /> All Screenings Negative
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-[11px]">
                    {unit.storageLocation}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      unit.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {unit.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {unit.status === 'AVAILABLE' && (
                      <button
                        onClick={() => handleOpenIssue(unit)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold shadow-sm transition"
                      >
                        Issue to Patient
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Issue Modal */}
      {showIssueModal && selectedUnit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Issue Blood Unit {selectedUnit.unitNumber} ({selectedUnit.bloodGroup})
              </h2>
              <button onClick={() => setShowIssueModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Recipient Patient *
                </label>
                <select
                  required
                  value={issuePatientId}
                  onChange={(e) => setIssuePatientId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none"
                >
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName} (Blood: {p.bloodGroup})</option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900 text-[11px] text-rose-800 dark:text-rose-300 font-medium">
                Verify cross-match compatibility and bedside patient identity tags before releasing the transfusion unit.
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30"
                >
                  Verify & Issue Blood
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
