import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  FileCheck, 
  Clock, 
  Plus, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  X
} from 'lucide-react';
import api from '../../services/api';

export const InsuranceView = () => {
  const [claims, setClaims] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddClaim, setShowAddClaim] = useState(false);

  const [formData, setFormData] = useState({
    patient: '',
    insuranceCompany: 'Star Health and Allied Insurance',
    tpaName: 'Medi Assist Insurance TPA Pvt Ltd',
    policyNumber: 'POL-2026-99182',
    preAuthAmount: 50000,
    totalBillAmount: 50000,
    claimedAmount: 50000
  });

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/billing/insurance-claims');
      if (data.success) {
        setClaims(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
    const loadPatients = async () => {
      try {
        const { data } = await api.get('/patients?limit=50');
        if (data.success) {
          setPatients(data.data);
          if (data.data.length > 0) setFormData(prev => ({ ...prev, patient: data.data[0]._id }));
        }
      } catch (e) {}
    };
    loadPatients();
  }, []);

  const handleCreateClaim = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/billing/insurance-claims', formData);
      if (data.success) {
        setShowAddClaim(false);
        fetchClaims();
        alert(`Claim #${data.data.claimNumber} filed with ${formData.insuranceCompany}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to file claim');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-teal-600" />
            <span>Insurance & Third-Party Administrator (TPA) Desk</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cashless hospitalization, policy pre-authorization, query responses, and settlement reconciliation
          </p>
        </div>
        <button
          onClick={() => setShowAddClaim(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New Cashless Pre-Auth Claim</span>
        </button>
      </div>

      {/* Claims Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Claim #</th>
                <th className="px-6 py-4">Patient Information</th>
                <th className="px-6 py-4">Insurance Company & TPA</th>
                <th className="px-6 py-4">Policy #</th>
                <th className="px-6 py-4">Claimed Amount</th>
                <th className="px-6 py-4">Pre-Auth Status</th>
                <th className="px-6 py-4">Claim Lifecycle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {claims.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">No active insurance claims filed.</td>
                </tr>
              ) : (
                claims.map((cl) => (
                  <tr key={cl._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-black text-teal-700 dark:text-teal-400">
                      {cl.claimNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {cl.patient?.firstName} {cl.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">MRN: {cl.patient?.mrn}</p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {cl.insuranceCompany}
                      <p className="text-[10px] text-slate-400">{cl.tpaName}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{cl.policyNumber}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      ₹{cl.claimedAmount?.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                        {cl.preAuthStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        {cl.claimStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pre-auth Modal */}
      {showAddClaim && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Initiate Cashless Pre-Auth Claim</h2>
              <button onClick={() => setShowAddClaim(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClaim} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Select Patient *
                </label>
                <select
                  required
                  value={formData.patient}
                  onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Insurance Provider Company *
                </label>
                <select
                  value={formData.insuranceCompany}
                  onChange={(e) => setFormData({ ...formData, insuranceCompany: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  <option value="Star Health and Allied Insurance">Star Health and Allied Insurance</option>
                  <option value="HDFC ERGO General Insurance">HDFC ERGO General Insurance</option>
                  <option value="ICICI Lombard General Insurance">ICICI Lombard General Insurance</option>
                  <option value="Bajaj Allianz Health Insurance">Bajaj Allianz Health Insurance</option>
                  <option value="Max Bupa / Niva Bupa">Niva Bupa Health Insurance</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Policy Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.policyNumber}
                    onChange={(e) => setFormData({ ...formData, policyNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Pre-Auth Estimate Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.preAuthAmount}
                    onChange={(e) => setFormData({ ...formData, preAuthAmount: Number(e.target.value), claimedAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddClaim(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Submit Pre-Authorization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
