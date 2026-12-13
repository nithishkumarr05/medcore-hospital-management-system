import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Plus, 
  Activity, 
  Heart, 
  UserCheck, 
  Phone, 
  ArrowRight, 
  ShieldAlert,
  Clock,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export const EmergencyView = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTriageModal, setShowTriageModal] = useState(false);

  const [formData, setFormData] = useState({
    patient: '',
    triagePriority: 'YELLOW_EMERGENT',
    arrivalMode: 'AMBULANCE',
    chiefComplaints: '',
    bpSys: '130',
    bpDia: '85',
    pulse: '88',
    spo2: '96',
    immediateTreatmentGiven: '',
    disposition: 'OBSERVATION'
  });

  const fetchEmergencies = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/emergency');
      if (data.success) {
        setEmergencies(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['emergency', 'patients'], () => fetchEmergencies(true));

  useEffect(() => {
    fetchEmergencies();
    const loadPatients = async () => {
      try {
        const { data } = await api.get('/patients?limit=50');
        if (data.success) setPatients(data.data);
      } catch (e) {}
    };
    loadPatients();
  }, []);

  const handleTriageSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        patient: formData.patient,
        triagePriority: formData.triagePriority,
        arrivalMode: formData.arrivalMode,
        chiefComplaints: formData.chiefComplaints,
        vitals: {
          bloodPressureSys: Number(formData.bpSys),
          bloodPressureDia: Number(formData.bpDia),
          pulseRate: Number(formData.pulse),
          spo2: Number(formData.spo2)
        },
        immediateTreatmentGiven: formData.immediateTreatmentGiven,
        disposition: formData.disposition
      };

      const { data } = await api.post('/emergency', payload);
      if (data.success) {
        setShowTriageModal(false);
        fetchEmergencies();
        alert(`Emergency case ${data.data.caseNumber} registered with priority ${data.data.triagePriority}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register emergency case');
    }
  };

  const priorityColors = {
    RED_RESUSCITATION: { bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300', badge: 'bg-rose-600 text-white' },
    YELLOW_EMERGENT: { bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300', badge: 'bg-amber-500 text-white' },
    GREEN_NON_URGENT: { bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300', badge: 'bg-emerald-600 text-white' }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <AlertCircle className="w-6 h-6 text-rose-600" />
            <span>Emergency & Casualty Triage</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Emergency department intake, Manchester/ESI triage scoring, resuscitation, and dispositions
          </p>
        </div>
        <button
          onClick={() => setShowTriageModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Intake Emergency Case</span>
        </button>
      </div>

      {/* Triage Priority Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-3xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-rose-600">Priority 1 (Immediate)</span>
            <h3 className="text-xl font-black text-rose-900 dark:text-rose-200 mt-1">RED / Resuscitation</h3>
            <p className="text-xs text-rose-700/80 mt-0.5">Cardiac arrest, severe trauma, shock</p>
          </div>
          <div className="text-3xl font-black text-rose-600">
            {emergencies.filter(e => e.triagePriority === 'RED_RESUSCITATION').length}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-amber-600">Priority 2 (Emergent)</span>
            <h3 className="text-xl font-black text-amber-900 dark:text-amber-200 mt-1">YELLOW / Urgent</h3>
            <p className="text-xs text-amber-700/80 mt-0.5">Chest pain, severe pain, asthma attack</p>
          </div>
          <div className="text-3xl font-black text-amber-600">
            {emergencies.filter(e => e.triagePriority === 'YELLOW_EMERGENT').length}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-600">Priority 3 (Non-Urgent)</span>
            <h3 className="text-xl font-black text-emerald-900 dark:text-emerald-200 mt-1">GREEN / Stable</h3>
            <p className="text-xs text-emerald-700/80 mt-0.5">Minor sprains, cuts, stable vitals</p>
          </div>
          <div className="text-3xl font-black text-emerald-600">
            {emergencies.filter(e => e.triagePriority === 'GREEN_NON_URGENT').length}
          </div>
        </div>
      </div>

      {/* Emergency Active Cases List */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Active Casualty & Triage Desk</h3>
          <p className="text-xs text-slate-500">Live observation status and immediate interventions</p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {emergencies.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">No active casualty cases currently admitted.</div>
          ) : (
            emergencies.map(em => (
              <div key={em._id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                      em.triagePriority === 'RED_RESUSCITATION' ? 'bg-rose-600 text-white' :
                      em.triagePriority === 'YELLOW_EMERGENT' ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'
                    }`}>
                      {em.triagePriority.replace('_', ' ')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {em.caseNumber} - {em.patient?.firstName} {em.patient?.lastName}
                    </span>
                    <span className="text-xs text-slate-400">MRN: {em.patient?.mrn}</span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Chief Complaint: <span className="font-normal text-slate-600 dark:text-slate-400">{em.chiefComplaints}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium">
                      BP: {em.vitals?.bloodPressureSys}/{em.vitals?.bloodPressureDia}
                    </span>
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium">
                      Pulse: {em.vitals?.pulseRate} bpm
                    </span>
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium">
                      SpO2: {em.vitals?.spo2}%
                    </span>
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium">
                      Arrival: {em.arrivalMode}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 self-end md:self-center">
                  <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                    Disposition: {em.disposition}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Triage Registration Modal */}
      {showTriageModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Emergency Casualty Intake & Triage</h2>
              <button onClick={() => setShowTriageModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTriageSubmit} className="space-y-4 mt-4">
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
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Triage Priority *
                  </label>
                  <select
                    value={formData.triagePriority}
                    onChange={(e) => setFormData({ ...formData, triagePriority: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-rose-600"
                  >
                    <option value="RED_RESUSCITATION">RED - Immediate Resuscitation</option>
                    <option value="YELLOW_EMERGENT">YELLOW - Emergent / Urgent</option>
                    <option value="GREEN_NON_URGENT">GREEN - Non-Urgent / Ambulatory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Mode of Arrival
                  </label>
                  <select
                    value={formData.arrivalMode}
                    onChange={(e) => setFormData({ ...formData, arrivalMode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="AMBULANCE">Ambulance (108 / Private)</option>
                    <option value="WALK_IN">Walk-in with Family</option>
                    <option value="TRANSFER">Transfer from Clinic</option>
                    <option value="POLICE">Police Escort (MLC)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Emergency Chief Complaints *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Severe crushing retrosternal pain, diaphoretic, altered sensorium"
                  value={formData.chiefComplaints}
                  onChange={(e) => setFormData({ ...formData, chiefComplaints: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">BP Sys</label>
                  <input
                    type="number"
                    value={formData.bpSys}
                    onChange={(e) => setFormData({ ...formData, bpSys: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">BP Dia</label>
                  <input
                    type="number"
                    value={formData.bpDia}
                    onChange={(e) => setFormData({ ...formData, bpDia: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Pulse</label>
                  <input
                    type="number"
                    value={formData.pulse}
                    onChange={(e) => setFormData({ ...formData, pulse: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">SpO2</label>
                  <input
                    type="number"
                    value={formData.spo2}
                    onChange={(e) => setFormData({ ...formData, spo2: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Immediate Treatment Given
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sublingual Sorbitrate, IV Cannulation, High-flow Oxygen"
                  value={formData.immediateTreatmentGiven}
                  onChange={(e) => setFormData({ ...formData, immediateTreatmentGiven: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTriageModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30"
                >
                  Intake to Casualty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
