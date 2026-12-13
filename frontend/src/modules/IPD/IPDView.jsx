import React, { useState, useEffect } from 'react';
import { 
  BedDouble, 
  Plus, 
  ArrowRightLeft, 
  LogOut, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export const IPDView = () => {
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [selectedWard, setSelectedWard] = useState('');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [activeBed, setActiveBed] = useState(null);

  // Forms
  const [admitForm, setAdmitForm] = useState({
    patient: '',
    admittingDoctor: '',
    reasonForAdmission: '',
    provisionalDiagnosis: ''
  });

  const [transferForm, setTransferForm] = useState({
    newWard: '',
    newBed: '',
    transferReason: ''
  });

  const [dischargeForm, setDischargeForm] = useState({
    hospitalCourse: 'Patient admitted with acute condition. Treated with IV medications and continuous monitoring. Vitals stabilized.',
    proceduresPerformed: 'Serial ECG, Bedside 2D Echo, Cardiac Enzymes',
    dischargeCondition: 'STABLE',
    followUpInstructions: 'Review in OPD after 10 days. Report to casualty in case of recurrent chest pain or breathing difficulty.'
  });

  const fetchBedsAndWards = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [bedRes, wardRes] = await Promise.all([
        api.get('/hospitals/beds', { params: selectedWard ? { ward: selectedWard } : {} }),
        api.get('/hospitals/wards')
      ]);
      if (bedRes.data.success) setBeds(bedRes.data.data);
      if (wardRes.data.success) setWards(wardRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['beds'], () => fetchBedsAndWards(true));

  useEffect(() => {
    fetchBedsAndWards();
  }, [selectedWard]);

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const [pRes, dRes] = await Promise.all([
          api.get('/patients?limit=50'),
          api.get('/users/doctors')
        ]);
        if (pRes.data.success) setPatients(pRes.data.data);
        if (dRes.data.success) setDoctors(dRes.data.data);
      } catch (e) {}
    };
    fetchMasters();
  }, []);

  const handleBedClick = (bed) => {
    setActiveBed(bed);
    if (bed.status === 'AVAILABLE') {
      setShowAdmitModal(true);
    }
  };

  const handleAdmitSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        patient: admitForm.patient,
        admittingDoctor: admitForm.admittingDoctor,
        ward: activeBed.ward._id || activeBed.ward,
        bed: activeBed._id,
        reasonForAdmission: admitForm.reasonForAdmission,
        provisionalDiagnosis: admitForm.provisionalDiagnosis
      };

      const { data } = await api.post('/admissions', payload);
      if (data.success) {
        setShowAdmitModal(false);
        fetchBedsAndWards();
        alert(`Patient admitted to Bed ${activeBed.bedNumber}! Admission #${data.data.admissionNumber}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to admit patient');
    }
  };

  const handleDischargeSubmit = async (e) => {
    e.preventDefault();
    if (!activeBed?.currentAdmission) return;
    try {
      const admissionId = activeBed.currentAdmission._id || activeBed.currentAdmission;
      const { data } = await api.post(`/admissions/${admissionId}/discharge`, {
        dischargeSummary: dischargeForm
      });
      if (data.success) {
        setShowDischargeModal(false);
        fetchBedsAndWards();
        alert('Patient discharged! Bed sent to CLEANING. Final IPD Bill generated automatically.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Discharge failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <BedDouble className="w-6 h-6 text-teal-600" />
            <span>Inpatient (IPD) & Interactive Bed Map</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time visual ward bed census, admission workflow, bed transfers, and automated discharge billing
          </p>
        </div>

        {/* Ward Selector Filter */}
        <div className="flex items-center space-x-3">
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none shadow-sm"
          >
            <option value="">All Hospital Wards</option>
            {wards.map(w => (
              <option key={w._id} value={w._id}>{w.name} ({w.type}) - ₹{w.chargePerDay}/day</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bed Status Legend */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-6">
          <span className="flex items-center font-bold text-emerald-700 dark:text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></span> Available ({beds.filter(b => b.status === 'AVAILABLE').length})
          </span>
          <span className="flex items-center font-bold text-teal-700 dark:text-teal-400">
            <span className="w-3 h-3 rounded-full bg-teal-600 mr-2"></span> Occupied ({beds.filter(b => b.status === 'OCCUPIED').length})
          </span>
          <span className="flex items-center font-bold text-amber-700 dark:text-amber-400">
            <span className="w-3 h-3 rounded-full bg-amber-500 mr-2"></span> Cleaning ({beds.filter(b => b.status === 'CLEANING').length})
          </span>
          <span className="flex items-center font-bold text-slate-500">
            <span className="w-3 h-3 rounded-full bg-slate-400 mr-2"></span> Maintenance ({beds.filter(b => b.status === 'MAINTENANCE').length})
          </span>
        </div>
        <p className="text-[11px] text-slate-400 italic">Click an empty bed to admit, or an occupied bed to manage transfer/discharge</p>
      </div>

      {/* Interactive Bed Map Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {beds.map((bed) => {
          const isOccupied = bed.status === 'OCCUPIED';
          const isAvailable = bed.status === 'AVAILABLE';
          const isCleaning = bed.status === 'CLEANING';

          return (
            <div
              key={bed._id}
              onClick={() => handleBedClick(bed)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer shadow-sm relative overflow-hidden flex flex-col justify-between h-44 ${
                isOccupied
                  ? 'bg-teal-50/80 dark:bg-teal-950/40 border-teal-300 dark:border-teal-800 hover:shadow-md hover:border-teal-400'
                  : isAvailable
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 hover:shadow-md hover:border-emerald-500'
                  : isCleaning
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 hover:border-amber-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
              }`}
            >
              {/* Header: Bed Number & Ward */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                    isOccupied ? 'bg-teal-600 text-white' :
                    isAvailable ? 'bg-emerald-600 text-white' :
                    isCleaning ? 'bg-amber-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {bed.bedNumber}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">{bed.roomNumber}</span>
                </div>
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate">
                  {bed.ward?.name || 'General Ward'}
                </p>
                <p className="text-[10px] text-slate-400">₹{bed.ward?.chargePerDay}/day</p>
              </div>

              {/* Status Details */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                {isOccupied && bed.currentAdmission ? (
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                      {bed.currentAdmission.patient?.firstName} {bed.currentAdmission.patient?.lastName}
                    </p>
                    <p className="text-[10px] text-teal-700 dark:text-teal-400 font-bold">
                      {bed.currentAdmission.patient?.mrn}
                    </p>
                    <div className="mt-2 flex space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveBed(bed);
                          setShowDischargeModal(true);
                        }}
                        className="w-full py-1 bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold rounded-lg shadow-sm"
                      >
                        Discharge & Bill
                      </button>
                    </div>
                  </div>
                ) : isOccupied ? (
                  <div className="text-center py-1 space-y-1">
                    <span className="text-[10px] text-teal-700 dark:text-teal-400 font-bold block">Occupied Bed</span>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await api.patch(`/hospitals/beds/${bed._id}/status`, { status: 'AVAILABLE' });
                        fetchBedsAndWards(true);
                      }}
                      className="w-full py-1 bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold rounded-lg"
                    >
                      Release Bed
                    </button>
                  </div>
                ) : isAvailable ? (
                  <div className="text-center py-2">
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-black flex items-center justify-center">
                      + Click to Admit
                    </span>
                  </div>
                ) : (
                  <div className="text-center py-1 space-y-1.5">
                    <div className="text-[10px] font-bold text-amber-700 dark:text-amber-400 flex items-center justify-center space-x-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Housekeeping Active</span>
                    </div>
                    {isCleaning && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await api.patch(`/hospitals/beds/${bed._id}/status`, { status: 'AVAILABLE' });
                          fetchBedsAndWards(true);
                        }}
                        className="w-full py-1 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg shadow-xs cursor-pointer"
                      >
                        Mark Clean & Ready
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inpatient Admission Modal */}
      {showAdmitModal && activeBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Admit Patient to Bed {activeBed.bedNumber}
                </h2>
                <p className="text-xs text-slate-500">
                  Ward: {activeBed.ward?.name} (₹{activeBed.ward?.chargePerDay}/day)
                </p>
              </div>
              <button onClick={() => setShowAdmitModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdmitSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Select Patient *
                </label>
                <select
                  required
                  value={admitForm.patient}
                  onChange={(e) => setAdmitForm({ ...admitForm, patient: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName} ({p.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Admitting Doctor *
                </label>
                <select
                  required
                  value={admitForm.admittingDoctor}
                  onChange={(e) => setAdmitForm({ ...admitForm, admittingDoctor: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  <option value="">-- Choose Doctor --</option>
                  {doctors.map(d => (
                    <option key={d._id} value={d._id}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Reason for Admission *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unstable Angina, Post-operative recovery, Severe Pneumonia"
                  value={admitForm.reasonForAdmission}
                  onChange={(e) => setAdmitForm({ ...admitForm, reasonForAdmission: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Provisional Diagnosis
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acute Coronary Syndrome"
                  value={admitForm.provisionalDiagnosis}
                  onChange={(e) => setAdmitForm({ ...admitForm, provisionalDiagnosis: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAdmitModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Confirm IPD Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discharge & Final IPD Billing Modal */}
      {showDischargeModal && activeBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Discharge Summary & IPD Final Bill
                </h2>
                <p className="text-xs text-slate-500">
                  Patient: {activeBed.currentAdmission?.patient?.firstName} {activeBed.currentAdmission?.patient?.lastName}
                </p>
              </div>
              <button onClick={() => setShowDischargeModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDischargeSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Hospital Course & Summary
                </label>
                <textarea
                  rows="3"
                  value={dischargeForm.hospitalCourse}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, hospitalCourse: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Condition at Discharge
                </label>
                <select
                  value={dischargeForm.dischargeCondition}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeCondition: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-emerald-600"
                >
                  <option value="STABLE">Stable / Improved</option>
                  <option value="AGAINST_MEDICAL_ADVICE">Discharge Against Medical Advice (LAMA)</option>
                  <option value="TRANSFERRED">Transferred to Higher Tertiary Center</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Follow-up Instructions
                </label>
                <textarea
                  rows="2"
                  value={dischargeForm.followUpInstructions}
                  onChange={(e) => setDischargeForm({ ...dischargeForm, followUpInstructions: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                Note: Upon confirmation, bed charges and nursing fees will be computed based on days of stay, bed released to Housekeeping for sanitization, and the final bill moved to Cashier ledger.
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowDischargeModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Generate Final Bill & Discharge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
