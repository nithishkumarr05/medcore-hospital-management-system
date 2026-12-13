import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  Pill,
  FlaskConical,
  Receipt,
  ShieldCheck,
  Clock,
  Printer,
  Plus,
  X,
  CheckCircle2,
  Tv,
  Stethoscope,
  AlertTriangle
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

const STATUS_BADGES = {
  SCHEDULED: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  CHECKED_IN: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  IN_CONSULTATION: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  COMPLETED: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  CANCELLED: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  NO_SHOW: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  PAID: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  UNPAID: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  REFUNDED: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
};

export const PatientPortalView = () => {
  const { user } = useAuth();
  const [patientData, setPatientData] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Print Preview Modals
  const [printPrescription, setPrintPrescription] = useState(null);
  const [printLabOrder, setPrintLabOrder] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);

  // Book Appointment Modal
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookedAppt, setBookedAppt] = useState(null);
  const [bookError, setBookError] = useState('');
  const [bookForm, setBookForm] = useState({
    doctor: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    slotTime: '10:30 AM',
    type: 'ONLINE',
    reason: ''
  });

  const fetchPortalData = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [portalRes, docRes] = await Promise.all([
        api.get('/patients/my/portal'),
        api.get('/users/doctors').catch(() => ({ data: { success: false, data: [] } }))
      ]);

      if (portalRes.data.success) {
        setPatientData(portalRes.data.data.patient);
        setTimeline(portalRes.data.data.timeline);
      }
      if (docRes.data?.success) {
        setDoctors(docRes.data.data || []);
        if (docRes.data.data?.length > 0 && !bookForm.doctor) {
          setBookForm((prev) => ({ ...prev, doctor: docRes.data.data[0]._id }));
        }
      }
    } catch (err) {
      console.error(err);
      if (!silent) {
        setError(err.response?.data?.message || 'Unable to load your Patient Health Portal.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['appointments', 'consultations', 'laboratory', 'billing'], () => fetchPortalData(true));

  useEffect(() => {
    fetchPortalData();
  }, [user]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setBookError('');
    setBookingSubmitting(true);
    try {
      const payload = {
        ...bookForm,
        patient: patientData?._id
      };
      const { data } = await api.post('/appointments', payload);
      if (data.success) {
        setBookedAppt(data.data);
        fetchPortalData();
      }
    } catch (err) {
      setBookError(err.response?.data?.message || 'Failed to book appointment. Please try again.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleCancelAppointment = async (apptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const { data } = await api.patch(`/appointments/${apptId}/status`, { status: 'CANCELLED' });
      if (data.success) {
        fetchPortalData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel appointment');
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400 text-sm font-semibold">Loading Patient Health Portal...</div>;
  }

  if (error || !patientData) {
    return (
      <div className="max-w-xl mx-auto mt-16 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Patient Record Unavailable</h2>
        <p className="text-xs text-slate-500">{error || 'No patient profile is linked to this login.'}</p>
      </div>
    );
  }

  const anyPrintModalOpen = Boolean(printPrescription || printLabOrder || printInvoice);
  const appointments = timeline?.appointments || [];
  const encounters = timeline?.encounters || [];
  const labOrders = timeline?.labOrders || [];
  const invoices = timeline?.invoices || [];
  const totalPrescriptions = encounters.reduce((sum, e) => sum + (e.prescriptions?.length || 0), 0);
  const totalBalanceDue = invoices.reduce((sum, inv) => sum + (inv.balanceAmount || 0), 0);

  return (
    <>
      <div className={`space-y-6 max-w-6xl mx-auto ${anyPrintModalOpen ? 'no-print' : ''}`}>
        {/* Patient Profile Card */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-2xl font-black text-white shrink-0">
              {patientData.firstName?.charAt(0)}{patientData.lastName?.charAt(0)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold">{patientData.firstName} {patientData.lastName}</h1>
                <span className="px-2.5 py-0.5 bg-teal-950/70 border border-teal-400/30 text-[11px] font-mono font-bold rounded-lg text-teal-200">
                  MRN: {patientData.mrn}
                </span>
              </div>
              <p className="text-xs text-teal-100/80 mt-1">
                {patientData.gender} • Blood Group: <span className="font-bold text-rose-300">{patientData.bloodGroup}</span> • Phone: {patientData.phone}
              </p>
              {patientData.email && (
                <p className="text-[11px] text-teal-200/70 mt-0.5">{patientData.email}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/token-display"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
            >
              <Tv className="w-4 h-4 text-teal-300" />
              <span>Live Token Board</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setBookedAppt(null);
                setBookError('');
                setShowBookModal(true);
              }}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-950/30 flex items-center space-x-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Book OPD Appointment</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Appointments</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{appointments.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Prescribed Medicines</p>
            <p className="text-2xl font-black text-teal-600 mt-1">{totalPrescriptions}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Lab Reports</p>
            <p className="text-2xl font-black text-sky-600 mt-1">{labOrders.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Balance Due</p>
            <p className={`text-2xl font-black mt-1 ${totalBalanceDue > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              ₹{totalBalanceDue.toFixed(0)}
            </p>
          </div>
        </div>

        {/* Allergies & Alerts */}
        {patientData.allergies?.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 font-medium flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Known Allergies: <strong>{patientData.allergies.map(a => a.allergen).join(', ')}</strong></span>
          </div>
        )}

        {/* Section 1: My Appointments & Token Queue */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-teal-600" />
              <span>My Appointments & OPD Token Status</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                setBookedAppt(null);
                setBookError('');
                setShowBookModal(true);
              }}
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Booking</span>
            </button>
          </div>

          {appointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {appointments.map((appt) => (
                <div
                  key={appt._id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-teal-600/10 border border-teal-600/20 text-teal-700 dark:text-teal-300 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold uppercase">Token</span>
                      <span className="text-sm font-black leading-none">#{appt.tokenNumber}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {appt.doctor?.name || 'Consultant Doctor'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {appt.doctor?.specialty || appt.department?.name || 'General OPD'}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center mt-0.5">
                        <Clock className="w-3 h-3 mr-1 text-teal-600" />
                        {new Date(appt.appointmentDate).toLocaleDateString()} • {appt.slotTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end space-y-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${STATUS_BADGES[appt.status] || STATUS_BADGES.SCHEDULED}`}>
                      {appt.status.replace('_', ' ')}
                    </span>
                    {appt.status === 'SCHEDULED' && (
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(appt._id)}
                        className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No appointments booked yet. Click "Book OPD Appointment" to schedule a visit.</p>
          )}
        </div>

        {/* Section 2: Prescriptions & Lab Reports */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Consultations & Prescriptions */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
              <Pill className="w-4 h-4 text-teal-600" />
              <span>Consultations & Digital Prescriptions</span>
            </h3>

            <div className="space-y-3">
              {encounters.length > 0 ? (
                encounters.map((enc) => (
                  <div key={enc._id} className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                          <span>{enc.doctor?.name || 'Attending Doctor'}</span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(enc.encounterDate).toLocaleDateString()} • {enc.doctor?.specialty || enc.type}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrintPrescription(enc)}
                        className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-teal-700 dark:text-teal-300 rounded-lg font-bold text-[10px] flex items-center space-x-1 transition cursor-pointer shrink-0"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Print Rx</span>
                      </button>
                    </div>

                    {enc.diagnoses?.length > 0 && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        <span className="font-bold">Diagnosis:</span> {enc.diagnoses.map(d => d.description).join(', ')}
                      </p>
                    )}

                    {enc.prescriptions?.length > 0 ? (
                      <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                        {enc.prescriptions.map((p, idx) => (
                          <div key={idx} className="flex justify-between items-start">
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-100">{p.medicineName}</span>
                              <p className="text-[11px] text-slate-500">{p.frequency} • {p.duration}</p>
                            </div>
                            <span className="font-bold text-teal-600 shrink-0">{p.dosage}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">No medicines prescribed in this visit.</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No consultation records or prescriptions found.</p>
              )}
            </div>
          </div>

          {/* Diagnostic Lab Reports */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
              <FlaskConical className="w-4 h-4 text-teal-600" />
              <span>Verified Laboratory Reports</span>
            </h3>

            <div className="space-y-3">
              {labOrders.length > 0 ? (
                labOrders.map((ord) => (
                  <div key={ord._id} className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white font-mono">{ord.orderNumber}</span>
                        <span className="ml-2 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                          {ord.overallStatus}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrintLabOrder(ord)}
                        className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-teal-700 dark:text-teal-300 rounded-lg font-bold text-[10px] flex items-center space-x-1 transition cursor-pointer shrink-0"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Print Report</span>
                      </button>
                    </div>
                    <div className="space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                      {ord.tests?.map((t, i) => (
                        <div key={i} className="text-slate-700 dark:text-slate-300">
                          <span className="font-bold">• {t.testName}</span>
                          {t.results?.length > 0 && (
                            <div className="pl-3 mt-0.5 space-y-0.5 text-[11px]">
                              {t.results.map((r, ri) => (
                                <p key={ri} className={r.isAbnormal ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                                  {r.parameterName}: {r.observedValue} {r.unit} {r.referenceRange ? `(Ref: ${r.referenceRange})` : ''} {r.isAbnormal ? '▲ ABNORMAL' : ''}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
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

        {/* Section 3: My Bills & Payment Receipts */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center space-x-2">
            <Receipt className="w-4 h-4 text-teal-600" />
            <span>My Bills & Payment Receipts</span>
          </h3>

          {invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400">
                    <th className="py-2.5 pr-4">Invoice #</th>
                    <th className="py-2.5 pr-4">Department / Type</th>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4 text-right">Total</th>
                    <th className="py-2.5 pr-4 text-right">Paid</th>
                    <th className="py-2.5 pr-4 text-right">Balance</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {invoices.map((inv) => (
                    <tr key={inv._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono font-bold text-slate-900 dark:text-white">{inv.invoiceNumber}</td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{inv.type}</td>
                      <td className="py-3 pr-4 text-slate-500">{new Date(inv.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 pr-4 text-right font-bold">₹{inv.totalAmount?.toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right text-emerald-600 font-semibold">₹{inv.paidAmount?.toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right text-rose-600 font-semibold">₹{inv.balanceAmount?.toFixed(2)}</td>
                      <td className="py-3 pr-4">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${STATUS_BADGES[inv.paymentStatus] || STATUS_BADGES.UNPAID}`}>
                          {inv.paymentStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setPrintInvoice(inv)}
                          className="px-2.5 py-1 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 text-teal-700 dark:text-teal-300 rounded-lg font-bold text-[10px] inline-flex items-center space-x-1 transition cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print Receipt</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No billing invoices generated yet.</p>
          )}
        </div>
      </div>

      {/* BOOK OPD APPOINTMENT MODAL */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowBookModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookedAppt ? (
              <>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Book OPD Appointment</h3>
                    <p className="text-xs text-slate-500">Instant token assignment linked to your MRN ({patientData.mrn})</p>
                  </div>
                </div>

                {bookError && (
                  <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 text-xs font-semibold">
                    {bookError}
                  </div>
                )}

                <form onSubmit={handleBookAppointment} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                      Select Doctor *
                    </label>
                    <select
                      required
                      value={bookForm.doctor}
                      onChange={(e) => setBookForm({ ...bookForm, doctor: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                    >
                      <option value="">Choose a Specialist</option>
                      {doctors.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name} ({d.specialty || d.department?.name || 'General'}) — ₹{d.consultationFee || 500}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                        Date *
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={bookForm.appointmentDate}
                        onChange={(e) => setBookForm({ ...bookForm, appointmentDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                        Time Slot *
                      </label>
                      <select
                        value={bookForm.slotTime}
                        onChange={(e) => setBookForm({ ...bookForm, slotTime: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                      >
                        <option value="09:30 AM">09:30 AM</option>
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="11:30 AM">11:30 AM</option>
                        <option value="02:30 PM">02:30 PM</option>
                        <option value="04:30 PM">04:30 PM</option>
                        <option value="05:30 PM">05:30 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                      Reason / Symptoms
                    </label>
                    <textarea
                      rows={2}
                      value={bookForm.reason}
                      onChange={(e) => setBookForm({ ...bookForm, reason: e.target.value })}
                      placeholder="Briefly describe your symptoms or checkup purpose"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowBookModal(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={bookingSubmitting}
                      className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {bookingSubmitting ? 'Booking...' : 'Confirm Appointment'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Appointment Confirmed!</h3>
                  <p className="text-xs text-slate-500 mt-1">Your OPD token is now registered in the live hospital queue.</p>
                </div>
                <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-left space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned Token:</span>
                    <span className="font-mono font-black text-teal-700 dark:text-teal-300 text-base">#{bookedAppt.tokenNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doctor:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{bookedAppt.doctor?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date & Slot:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {new Date(bookedAppt.appointmentDate).toLocaleDateString()} • {bookedAppt.slotTime}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRINTABLE DIGITAL PRESCRIPTION MODAL */}
      {printPrescription && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-5 border-b border-slate-200">
              <div>
                <h1 className="text-xl font-black text-teal-800">MEDCORE MULTI-SPECIALTY HOSPITAL</h1>
                <p className="text-xs text-slate-600">42 Healthcare Boulevard, Koramangala, Bengaluru - 560034</p>
                <p className="text-xs text-slate-600">Phone: +91 80 4567 8900 | Reg: KA-MED-2026-9988</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-teal-700">OPD e-PRESCRIPTION</span>
                <p className="text-xs font-bold text-slate-700 mt-1">
                  Date: {new Date(printPrescription.encounterDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 my-5 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Details</span>
                <p className="font-bold text-sm text-slate-900">{patientData.firstName} {patientData.lastName}</p>
                <p className="text-slate-600">MRN: {patientData.mrn} • {patientData.gender} • {patientData.bloodGroup}</p>
                <p className="text-slate-600">Phone: {patientData.phone}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Consulting Physician</span>
                <p className="font-bold text-sm text-slate-900">{printPrescription.doctor?.name || 'Attending Doctor'}</p>
                <p className="text-slate-600">{printPrescription.doctor?.specialty || 'General Medicine'}</p>
              </div>
            </div>

            {printPrescription.vitals && (
              <div className="mb-4 p-3 rounded-xl border border-slate-200 text-xs flex flex-wrap gap-4">
                {printPrescription.vitals.bloodPressureSys && (
                  <span><strong>BP:</strong> {printPrescription.vitals.bloodPressureSys}/{printPrescription.vitals.bloodPressureDia} mmHg</span>
                )}
                {printPrescription.vitals.pulseRate && (
                  <span><strong>Pulse:</strong> {printPrescription.vitals.pulseRate} bpm</span>
                )}
                {printPrescription.vitals.temperatureF && (
                  <span><strong>Temp:</strong> {printPrescription.vitals.temperatureF} °F</span>
                )}
                {printPrescription.vitals.spo2 && (
                  <span><strong>SpO2:</strong> {printPrescription.vitals.spo2}%</span>
                )}
              </div>
            )}

            {printPrescription.diagnoses?.length > 0 && (
              <div className="mb-4 text-xs">
                <span className="font-bold uppercase text-[10px] text-slate-500">Clinical Diagnosis: </span>
                <span className="font-semibold text-slate-900">
                  {printPrescription.diagnoses.map(d => `${d.description}${d.icd10Code ? ` (${d.icd10Code})` : ''}`).join('; ')}
                </span>
              </div>
            )}

            <div className="mb-6">
              <p className="text-sm font-black text-teal-800 mb-2">Rx (Prescribed Medications)</p>
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Medicine Name</th>
                    <th className="p-2.5">Dosage</th>
                    <th className="p-2.5">Frequency</th>
                    <th className="p-2.5">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {printPrescription.prescriptions?.map((p, i) => (
                    <tr key={i}>
                      <td className="p-2.5">{i + 1}</td>
                      <td className="p-2.5 font-bold">
                        {p.medicineName}
                        {p.instructions && <p className="text-[10px] font-normal text-slate-500">{p.instructions}</p>}
                      </td>
                      <td className="p-2.5">{p.dosage}</td>
                      <td className="p-2.5">{p.frequency}</td>
                      <td className="p-2.5">{p.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {printPrescription.clinicalNotes && (
              <p className="text-xs text-slate-600 mb-6">
                <strong>Advice / Notes:</strong> {printPrescription.clinicalNotes}
              </p>
            )}

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end space-x-3 no-print">
              <button
                type="button"
                onClick={() => setPrintPrescription(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Prescription</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE LABORATORY REPORT MODAL */}
      {printLabOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-5 border-b border-slate-200">
              <div>
                <h1 className="text-xl font-black text-teal-800">MEDCORE DIAGNOSTICS & PATHOLOGY LAB</h1>
                <p className="text-xs text-slate-600">42 Healthcare Boulevard, Koramangala, Bengaluru - 560034</p>
                <p className="text-xs text-slate-600">NABL Accredited Laboratory | ISO 15189 Certified</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-teal-700">LAB TEST REPORT</span>
                <p className="text-sm font-black text-slate-900 mt-1">{printLabOrder.orderNumber}</p>
                <p className="text-xs text-slate-500">{new Date(printLabOrder.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 my-5 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Details</span>
                <p className="font-bold text-sm text-slate-900">{patientData.firstName} {patientData.lastName}</p>
                <p className="text-slate-600">MRN: {patientData.mrn} • {patientData.gender}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Report Status</span>
                <p className="font-bold text-emerald-700 text-sm">{printLabOrder.overallStatus}</p>
                {printLabOrder.barcode && <p className="text-slate-600">Barcode: {printLabOrder.barcode}</p>}
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {printLabOrder.tests?.map((t, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <div className="bg-slate-100 px-3 py-2 font-bold text-slate-800 flex justify-between">
                    <span>{t.testName}</span>
                    <span className="text-[10px] uppercase text-slate-500">{t.status}</span>
                  </div>
                  {t.results?.length > 0 ? (
                    <table className="w-full text-left">
                      <thead className="border-b border-slate-200 text-[10px] text-slate-500 uppercase">
                        <tr>
                          <th className="p-2.5">Parameter</th>
                          <th className="p-2.5">Observed Value</th>
                          <th className="p-2.5">Unit</th>
                          <th className="p-2.5">Reference Range</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {t.results.map((r, ri) => (
                          <tr key={ri}>
                            <td className="p-2.5 font-medium">{r.parameterName}</td>
                            <td className={`p-2.5 font-bold ${r.isAbnormal ? 'text-rose-600' : 'text-slate-900'}`}>
                              {r.observedValue} {r.isAbnormal ? '(H/L)' : ''}
                            </td>
                            <td className="p-2.5 text-slate-600">{r.unit}</td>
                            <td className="p-2.5 text-slate-600">{r.referenceRange}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="p-3 text-slate-500 italic">Results pending verification.</p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end space-x-3 no-print">
              <button
                type="button"
                onClick={() => setPrintLabOrder(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Lab Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE TAX INVOICE / PAYMENT RECEIPT MODAL */}
      {printInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start pb-6 border-b border-slate-200">
              <div>
                <h1 className="text-xl font-black text-teal-800">MEDCORE MULTI-SPECIALTY HOSPITAL</h1>
                <p className="text-xs text-slate-600">42 Healthcare Boulevard, Koramangala, Bengaluru - 560034</p>
                <p className="text-xs text-slate-600">GSTIN: 29AAACG1234D1Z5 | Reg: KA-MED-2026-9988</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">PATIENT RECEIPT / INVOICE</span>
                <p className="text-sm font-black text-slate-900 mt-1">{printInvoice.invoiceNumber}</p>
                <p className="text-xs text-slate-500">{new Date(printInvoice.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 my-6 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Billed To (Patient)</span>
                <p className="font-bold text-slate-900 text-sm">{patientData.firstName} {patientData.lastName}</p>
                <p className="text-slate-600">MRN: {patientData.mrn}</p>
                <p className="text-slate-600">Phone: {patientData.phone}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Status</span>
                <p className="font-bold text-emerald-700 text-sm">{printInvoice.paymentStatus}</p>
                <p className="text-slate-600">Bill Type: {printInvoice.type}</p>
              </div>
            </div>

            <table className="w-full text-left text-xs mb-6">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-2">Item Description</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {printInvoice.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-medium">{item.description}</td>
                    <td className="py-2.5 text-center">{item.quantity}</td>
                    <td className="py-2.5 text-right">₹{item.unitPrice}</td>
                    <td className="py-2.5 text-right font-bold">₹{item.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-200 pt-4 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Amount:</span>
                <span>₹{printInvoice.subtotal?.toFixed(2)}</span>
              </div>
              {printInvoice.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>GST ({printInvoice.taxPercent}%):</span>
                  <span>₹{printInvoice.taxAmount?.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-base text-slate-900 pt-2 border-t border-slate-200">
                <span>Net Amount:</span>
                <span>₹{printInvoice.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Amount Paid:</span>
                <span>₹{printInvoice.paidAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-rose-700 font-bold">
                <span>Balance Due:</span>
                <span>₹{printInvoice.balanceAmount?.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end space-x-3 no-print">
              <button
                type="button"
                onClick={() => setPrintInvoice(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
