import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Activity, 
  Heart, 
  FileText, 
  Pill, 
  FlaskConical, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  User, 
  Calendar,
  AlertTriangle,
  Send
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const ConsultationWorkspace = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Clinical Form Fields
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [bpSys, setBpSys] = useState('120');
  const [bpDia, setBpDia] = useState('80');
  const [pulse, setPulse] = useState('74');
  const [temp, setTemp] = useState('98.4');
  const [spo2, setSpo2] = useState('99');
  const [weight, setWeight] = useState('70');
  const [physicalExam, setPhysicalExam] = useState('');
  const [icdCode, setIcdCode] = useState('I10');
  const [diagnosisDesc, setDiagnosisDesc] = useState('Essential (primary) hypertension');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [followUpDays, setFollowUpDays] = useState('14');

  // Multi-item Prescriptions
  const [prescriptions, setPrescriptions] = useState([
    { medicineName: 'Augmentin 625 Duo', dosage: '625 mg', frequency: '1-0-1 (After Food)', duration: '5 days', instructions: 'Take with warm water' }
  ]);

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [patRes, medRes] = await Promise.all([
          api.get('/patients?limit=20'),
          api.get('/pharmacy/medicines')
        ]);
        if (patRes.data.success && patRes.data.data.length > 0) {
          setPatients(patRes.data.data);
          setSelectedPatientId(patRes.data.data[0]._id);
        }
        if (medRes.data.success) {
          setMedicines(medRes.data.data);
        }
      } catch (err) {}
    };
    fetchInit();
  }, []);

  useEffect(() => {
    if (!selectedPatientId) return;
    const loadPatientDetail = async () => {
      try {
        const { data } = await api.get(`/patients/${selectedPatientId}`);
        if (data.success) {
          setPatientData(data.data.patient);
        }
      } catch (e) {}
    };
    loadPatientDetail();
  }, [selectedPatientId]);

  const handleAddPrescriptionItem = () => {
    setPrescriptions([
      ...prescriptions,
      { medicineName: medicines[0]?.brandName || 'Paracetamol 650', dosage: '500 mg', frequency: '1-0-1', duration: '5 days', instructions: '' }
    ]);
  };

  const handleRemovePrescription = (idx) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== idx));
  };

  const handleSaveConsultation = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) return alert('Please select an active patient');

    setSubmitting(true);
    try {
      const payload = {
        patient: selectedPatientId,
        chiefComplaints: [{ complaint: chiefComplaints || 'Routine health review', duration: '1 week' }],
        vitals: {
          bloodPressureSys: Number(bpSys),
          bloodPressureDia: Number(bpDia),
          pulseRate: Number(pulse),
          temperatureF: Number(temp),
          spo2: Number(spo2),
          weightKg: Number(weight)
        },
        physicalExamination: physicalExam,
        diagnoses: [{ icd10Code: icdCode, description: diagnosisDesc, type: 'FINAL' }],
        clinicalNotes,
        prescriptions,
        followUpDate: new Date(Date.now() + Number(followUpDays) * 24 * 60 * 60 * 1000)
      };

      const { data } = await api.post('/consultations', payload);
      if (data.success) {
        alert('Consultation finalized! Longitudinal record updated and prescription registered.');
        setChiefComplaints('');
        setPhysicalExam('');
        setClinicalNotes('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save consultation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Stethoscope className="w-6 h-6 text-teal-600" />
            <span>Doctor Consultation Desk (OPD)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clinical examination, vital tracking, ICD-10 diagnosis, prescription pad, and investigations
          </p>
        </div>

        {/* Patient Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500">Active Patient:</span>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 shadow-sm focus:outline-none"
          >
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.mrn} - {p.firstName} {p.lastName}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Banner */}
      {patientData && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold flex items-center justify-center text-lg shadow-sm">
              {patientData.firstName.charAt(0)}{patientData.lastName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {patientData.firstName} {patientData.lastName}
                </h3>
                <span className="px-2 py-0.5 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 rounded text-[10px] font-bold">
                  {patientData.mrn}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {patientData.gender} | Blood: <span className="font-bold text-rose-600">{patientData.bloodGroup}</span> | Phone: {patientData.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            {patientData.allergies?.length > 0 && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                Allergy: {patientData.allergies[0].allergen}
              </div>
            )}
            {patientData.chronicConditions?.length > 0 && (
              <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-semibold">
                {patientData.chronicConditions.join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Consultation Form */}
      <form onSubmit={handleSaveConsultation} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Clinical Notes & Vitals */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vitals Panel */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
              <Activity className="w-4 h-4 text-teal-600" />
              <span>Patient Vital Signs</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">BP Sys (mmHg)</label>
                <input
                  type="number"
                  value={bpSys}
                  onChange={(e) => setBpSys(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">BP Dia (mmHg)</label>
                <input
                  type="number"
                  value={bpDia}
                  onChange={(e) => setBpDia(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Pulse (bpm)</label>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Temp (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">SpO2 (%)</label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Weight (Kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Complaints & Physical Examination */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Chief Complaints & History of Illness *
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Complains of retrosternal burning sensation for 3 days, aggravated after food..."
                value={chiefComplaints}
                onChange={(e) => setChiefComplaints(e.target.value)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Physical Examination & Systemic Findings
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Chest clear, S1 S2 normal, abdomen soft non-tender, no pedal edema..."
                value={physicalExam}
                onChange={(e) => setPhysicalExam(e.target.value)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  ICD-10 Code
                </label>
                <input
                  type="text"
                  value={icdCode}
                  onChange={(e) => setIcdCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Clinical Diagnosis *
                </label>
                <input
                  type="text"
                  required
                  value={diagnosisDesc}
                  onChange={(e) => setDiagnosisDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Multi-Item Prescription Pad */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
                <Pill className="w-4 h-4 text-teal-600" />
                <span>e-Prescription Pad</span>
              </h3>
              <button
                type="button"
                onClick={handleAddPrescriptionItem}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-bold rounded-xl text-xs hover:bg-teal-100 transition border border-teal-200 dark:border-teal-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Drug</span>
              </button>
            </div>

            <div className="space-y-3">
              {prescriptions.map((rx, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-5 gap-3 items-center">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Medicine Name / Brand"
                      value={rx.medicineName}
                      onChange={(e) => {
                        const updated = [...prescriptions];
                        updated[idx].medicineName = e.target.value;
                        setPrescriptions(updated);
                      }}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Dosage (e.g. 500mg)"
                      value={rx.dosage}
                      onChange={(e) => {
                        const updated = [...prescriptions];
                        updated[idx].dosage = e.target.value;
                        setPrescriptions(updated);
                      }}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Frequency (1-0-1)"
                      value={rx.frequency}
                      onChange={(e) => {
                        const updated = [...prescriptions];
                        updated[idx].frequency = e.target.value;
                        setPrescriptions(updated);
                      }}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Days (5d)"
                      value={rx.duration}
                      onChange={(e) => {
                        const updated = [...prescriptions];
                        updated[idx].duration = e.target.value;
                        setPrescriptions(updated);
                      }}
                      className="w-20 px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePrescription(idx)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Follow-up, Summary & Sign-off */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Advice & Follow-Up</h3>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Clinical Advice / Instructions
              </label>
              <textarea
                rows="4"
                placeholder="Dietary precautions, rest, avoid heavy lifting, drink adequate water..."
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                Follow-up Scheduling
              </label>
              <select
                value={followUpDays}
                onChange={(e) => setFollowUpDays(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
              >
                <option value="3">Review after 3 Days</option>
                <option value="7">Review after 1 Week</option>
                <option value="14">Review after 2 Weeks</option>
                <option value="30">Review after 1 Month</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl text-xs transition shadow-lg shadow-teal-600/30 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Finalizing...' : 'Finalize & Sign Consultation'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
