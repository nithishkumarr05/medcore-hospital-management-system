import React, { useState, useEffect } from 'react';
import { 
  UserCircle, 
  Calendar, 
  FileText, 
  Pill, 
  FlaskConical, 
  Receipt, 
  Heart, 
  ShieldCheck, 
  Clock,
  Printer
} from 'lucide-react';
import api from '../../services/api';

export const PatientPortalView = () => {
  const [patientData, setPatientData] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortalData = async () => {
      setLoading(true);
      try {
        // Fetch primary demo patient (Rohit Mehra)
        const { data } = await api.get('/patients?limit=1');
        if (data.success && data.data.length > 0) {
          const pat = data.data[0];
          const detailRes = await api.get(`/patients/${pat._id}`);
          if (detailRes.data.success) {
            setPatientData(detailRes.data.data.patient);
            setTimeline(detailRes.data.data.timeline);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortalData();
  }, []);

  if (loading || !patientData) {
    return <div className="text-center py-20 text-slate-400">Loading Patient Health Portal...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Patient Profile Card */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-950 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-2xl font-black text-white">
            {patientData.firstName.charAt(0)}{patientData.lastName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold">{patientData.firstName} {patientData.lastName}</h1>
              <span className="px-2 py-0.5 bg-teal-900/60 border border-teal-400/30 text-[10px] font-bold rounded-lg text-teal-200">
                MRN: {patientData.mrn}
              </span>
            </div>
            <p className="text-xs text-teal-200/80 mt-1">
              {patientData.gender} • Blood Group: <span className="font-bold text-rose-400">{patientData.bloodGroup}</span> • Phone: {patientData.phone}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="px-3 py-1.5 bg-teal-900/40 border border-teal-700/50 rounded-xl">
            <span className="text-[10px] text-teal-300 block">Health ID Status</span>
            <span className="font-bold">Aadhaar Linked</span>
          </div>
        </div>
      </div>

      {/* Allergies & Alerts */}
      {patientData.allergies?.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 font-medium flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
          <span>Known Allergies: <strong>{patientData.allergies.map(a => a.allergen).join(', ')}</strong></span>
        </div>
      )}

      {/* Grid: Consultations & Prescriptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prescriptions */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
            <Pill className="w-4 h-4 text-teal-600" />
            <span>Active Prescriptions & Dosages</span>
          </h3>

          <div className="space-y-3">
            {timeline?.encounters?.flatMap(e => e.prescriptions || []).length > 0 ? (
              timeline.encounters.flatMap(e => e.prescriptions).map((p, idx) => (
                <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-900 dark:text-white">{p.medicineName}</span>
                    <span className="text-teal-600">{p.dosage}</span>
                  </div>
                  <p className="text-slate-500">Frequency: {p.frequency} • Duration: {p.duration}</p>
                  {p.instructions && <p className="text-[11px] text-teal-700 dark:text-teal-400 italic">{p.instructions}</p>}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">No prescriptions found.</p>
            )}
          </div>
        </div>

        {/* Diagnostic Reports */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
            <FlaskConical className="w-4 h-4 text-teal-600" />
            <span>Verified Laboratory & Radiology Reports</span>
          </h3>

          <div className="space-y-3">
            {timeline?.labOrders?.length > 0 ? (
              timeline.labOrders.map(ord => (
                <div key={ord._id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-900 dark:text-white">{ord.orderNumber}</span>
                    <span className="text-emerald-600 font-bold">{ord.overallStatus}</span>
                  </div>
                  <div className="space-y-0.5 pt-1">
                    {ord.tests?.map((t, i) => (
                      <p key={i} className="text-slate-700 dark:text-slate-300 font-medium">
                        • {t.testName} {t.results?.[0] ? `(${t.results[0].observedValue} ${t.results[0].unit})` : ''}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">No laboratory reports published.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
