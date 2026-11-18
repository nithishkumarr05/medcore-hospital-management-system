import React, { useState, useEffect } from 'react';
import { 
  HeartPulse, 
  Activity, 
  Pill, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Droplet, 
  FileText,
  User,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const NursingStation = () => {
  const { user } = useAuth();
  const [admissions, setAdmissions] = useState([]);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [loading, setLoading] = useState(true);

  // Vitals & Nursing Note Form
  const [bpSys, setBpSys] = useState('120');
  const [bpDia, setBpDia] = useState('80');
  const [pulse, setPulse] = useState('72');
  const [temp, setTemp] = useState('98.4');
  const [spo2, setSpo2] = useState('98');
  const [intakeOral, setIntakeOral] = useState('300');
  const [intakeIv, setIntakeIv] = useState('500');
  const [outputUrine, setOutputUrine] = useState('600');
  const [shift, setShift] = useState('MORNING');
  const [nurseNotes, setNurseNotes] = useState('');

  // MAR Drug Administration Form
  const [marDrug, setMarDrug] = useState('Aspirin 75mg');
  const [marDosage, setMarDosage] = useState('75 mg');
  const [marRoute, setMarRoute] = useState('ORAL');

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admissions?status=ADMITTED');
      if (data.success) {
        setAdmissions(data.data);
        if (data.data.length > 0 && !selectedAdmission) {
          setSelectedAdmission(data.data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmissions();
  }, []);

  const handleSaveVitals = async (e) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    try {
      const payload = {
        vitals: {
          bloodPressureSys: Number(bpSys),
          bloodPressureDia: Number(bpDia),
          pulseRate: Number(pulse),
          temperatureF: Number(temp),
          spo2: Number(spo2)
        },
        intakeOralMl: Number(intakeOral),
        intakeIvMl: Number(intakeIv),
        outputUrineMl: Number(outputUrine),
        shift,
        notes: nurseNotes || 'Routine observation round. Vitals charted, IV cannula patent.'
      };

      const { data } = await api.post(`/admissions/${selectedAdmission._id}/nursing-notes`, payload);
      if (data.success) {
        alert('Nursing observation note & vitals recorded!');
        setSelectedAdmission(data.data);
        setNurseNotes('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record nursing note');
    }
  };

  const handleAdministerMed = async (e) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    try {
      const payload = {
        medicineName: marDrug,
        dosage: marDosage,
        route: marRoute,
        status: 'GIVEN'
      };

      const { data } = await api.post(`/admissions/${selectedAdmission._id}/medication-admin`, payload);
      if (data.success) {
        alert(`Dose administered & recorded in MAR: ${marDrug}`);
        setSelectedAdmission(data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record MAR');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <HeartPulse className="w-6 h-6 text-teal-600" />
            <span>Nursing Station & Inpatient Ward Care</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bedside vitals charting, Medication Administration Record (MAR), intake/output, and shift handovers
          </p>
        </div>

        {/* Inpatient Bed Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500">Admitted Patient:</span>
          <select
            value={selectedAdmission?._id || ''}
            onChange={(e) => {
              const adm = admissions.find(a => a._id === e.target.value);
              setSelectedAdmission(adm);
            }}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 shadow-sm focus:outline-none"
          >
            {admissions.map(a => (
              <option key={a._id} value={a._id}>
                Bed {a.bed?.bedNumber} - {a.patient?.firstName} {a.patient?.lastName} ({a.ward?.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedAdmission && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Vitals Charting & Notes */}
          <div className="lg:col-span-2 space-y-6">
            {/* Vitals Form */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-teal-600" />
                  <span>Bedside Vitals & Fluid Balance Charting</span>
                </h3>
                <span className="text-xs text-teal-600 font-bold bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-lg">
                  Bed: {selectedAdmission.bed?.bedNumber} ({selectedAdmission.ward?.name})
                </span>
              </div>

              <form onSubmit={handleSaveVitals} className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">BP Sys</label>
                    <input
                      type="number"
                      value={bpSys}
                      onChange={(e) => setBpSys(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">BP Dia</label>
                    <input
                      type="number"
                      value={bpDia}
                      onChange={(e) => setBpDia(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Pulse (bpm)</label>
                    <input
                      type="number"
                      value={pulse}
                      onChange={(e) => setPulse(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Temp (°F)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={temp}
                      onChange={(e) => setTemp(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">SpO2 (%)</label>
                    <input
                      type="number"
                      value={spo2}
                      onChange={(e) => setSpo2(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Oral Intake (ml)</label>
                    <input
                      type="number"
                      value={intakeOral}
                      onChange={(e) => setIntakeOral(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">IV Fluid Intake (ml)</label>
                    <input
                      type="number"
                      value={intakeIv}
                      onChange={(e) => setIntakeIv(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Urine Output (ml)</label>
                    <input
                      type="number"
                      value={outputUrine}
                      onChange={(e) => setOutputUrine(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Nurse Clinical Observations & Shift Handover Note
                  </label>
                  <textarea
                    rows="2"
                    placeholder="Patient alert, oriented x 3. Denies acute pain. Regular cardiac rhythm..."
                    value={nurseNotes}
                    onChange={(e) => setNurseNotes(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30 transition"
                  >
                    Save Vitals & Observations
                  </button>
                </div>
              </form>
            </div>

            {/* Past Observations Log */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Recorded Nursing Logs & Intake/Output
              </h3>

              <div className="space-y-3 max-h-60 overflow-y-auto">
                {selectedAdmission.nursingNotes?.length > 0 ? (
                  selectedAdmission.nursingNotes.map((note, i) => (
                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-teal-600">{note.nurseName || 'Ward Nurse'} ({note.shift} Shift)</span>
                        <span className="text-slate-400">{new Date(note.recordedAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{note.notes}</p>
                      <div className="text-[10px] text-slate-400 flex space-x-3">
                        <span>BP: {note.vitals?.bloodPressureSys}/{note.vitals?.bloodPressureDia}</span>
                        <span>Pulse: {note.vitals?.pulseRate}</span>
                        <span>In: {(note.intakeOralMl || 0) + (note.intakeIvMl || 0)}ml</span>
                        <span>Out: {note.outputUrineMl || 0}ml</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No previous nursing notes recorded for this admission.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Medication Administration Record (MAR) */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
                <Pill className="w-4 h-4 text-emerald-600" />
                <span>e-MAR Medication Administration</span>
              </h3>

              <form onSubmit={handleAdministerMed} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Medication Name</label>
                  <input
                    type="text"
                    required
                    value={marDrug}
                    onChange={(e) => setMarDrug(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Dosage</label>
                    <input
                      type="text"
                      required
                      value={marDosage}
                      onChange={(e) => setMarDosage(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Route</label>
                    <select
                      value={marRoute}
                      onChange={(e) => setMarRoute(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    >
                      <option value="ORAL">Oral</option>
                      <option value="IV">IV Infusion / Bolus</option>
                      <option value="IM">Intramuscular</option>
                      <option value="SC">Subcutaneous</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center justify-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Record Dose Administered</span>
                </button>
              </form>

              {/* MAR Doses Given List */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-[11px] font-bold uppercase text-slate-400">Administered Doses Log</span>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {selectedAdmission.medicationAdministrations?.length > 0 ? (
                    selectedAdmission.medicationAdministrations.map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-100">{m.medicineName} ({m.dosage})</p>
                          <p className="text-[10px] text-slate-400">By {m.administeredByName || 'Staff'} • {m.route}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {m.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">No medications recorded yet today.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
