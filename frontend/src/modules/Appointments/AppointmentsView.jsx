import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  UserCheck, 
  Plus, 
  Search, 
  Filter, 
  Phone, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Volume2,
  Tv,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useRealtimeSync } from '../../hooks/useRealtimeSync';

export const AppointmentsView = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);

  // Booking Form State
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    slotTime: '10:00 AM',
    type: 'OPD',
    reason: ''
  });

  const fetchAppointments = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {};
      if (selectedDoctor) params.doctorId = selectedDoctor;
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get('/appointments', { params });
      if (data.success) {
        setAppointments(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useRealtimeSync(['appointments', 'patients'], () => fetchAppointments(true));

  useEffect(() => {
    fetchAppointments();
  }, [selectedDoctor, statusFilter]);

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const [docRes, patRes] = await Promise.all([
          api.get('/users/doctors'),
          api.get('/patients?limit=50')
        ]);
        if (docRes.data.success) setDoctors(docRes.data.data);
        if (patRes.data.success) setPatients(patRes.data.data);
      } catch (e) {}
    };
    fetchMasters();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status: newStatus });
      if (data.success) {
        fetchAppointments();
      }
    } catch (err) {
      alert('Failed to update appointment status');
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/appointments', formData);
      if (data.success) {
        setShowBookModal(false);
        fetchAppointments();
        alert(`Appointment booked successfully! Assigned Token #${data.data.tokenNumber}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book appointment');
    }
  };

  // Find currently called patient
  const inConsultationAppt = appointments.find(a => a.status === 'IN_CONSULTATION');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <CalendarIcon className="w-6 h-6 text-teal-600" />
            <span>Appointment & Token Queue Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time OPD token flow, doctor scheduling, walk-ins, and reminders
          </p>
        </div>
        <div className="flex items-center space-x-2.5 self-start">
          <Link
            to="/token-display"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-teal-300 border border-slate-700 font-bold text-xs rounded-xl shadow-sm transition"
          >
            <Tv className="w-4 h-4" />
            <span>Live Token Board</span>
          </Link>
          <button
            onClick={() => setShowBookModal(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
        </div>
      </div>

      {/* Live Token Calling Board */}
      <div className="bg-gradient-to-r from-slate-900 to-teal-950 rounded-3xl p-6 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="w-20 h-20 rounded-2xl bg-teal-500/20 border border-teal-400/40 flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-teal-300">TOKEN</span>
            <span className="text-3xl font-black text-white">
              {inConsultationAppt ? `#${inConsultationAppt.tokenNumber}` : '--'}
            </span>
          </div>
          <div>
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-teal-400 bg-teal-900/60 px-2 py-0.5 rounded-full mb-1">
              <Volume2 className="w-3 h-3 mr-1 animate-pulse" /> Live Now In Chamber
            </span>
            <h3 className="text-xl font-bold">
              {inConsultationAppt ? `${inConsultationAppt.patient?.firstName} ${inConsultationAppt.patient?.lastName}` : 'No patient currently inside'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Consultant: {inConsultationAppt ? inConsultationAppt.doctor?.name : 'Chamber Ready'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs">
          <div className="text-center px-4 py-2 bg-slate-800/60 rounded-xl border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">In Waiting</span>
            <span className="text-base font-bold text-teal-300">
              {appointments.filter(a => a.status === 'CHECKED_IN' || a.status === 'SCHEDULED').length}
            </span>
          </div>
          <div className="text-center px-4 py-2 bg-slate-800/60 rounded-xl border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">Completed Today</span>
            <span className="text-base font-bold text-emerald-400">
              {appointments.filter(a => a.status === 'COMPLETED').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Doctors / Consultants</option>
            {doctors.map(d => (
              <option key={d._id} value={d._id}>{d.name} ({d.specialty})</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="IN_CONSULTATION">In Consultation</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Queue List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[850px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap">Token #</th>
                <th className="px-6 py-4 whitespace-nowrap">Patient Information</th>
                <th className="px-6 py-4 whitespace-nowrap">Doctor</th>
                <th className="px-6 py-4 whitespace-nowrap">Slot Time</th>
                <th className="px-6 py-4 whitespace-nowrap">Status</th>
                <th className="px-6 py-4 whitespace-nowrap">Fee Status</th>
                <th className="px-6 py-4 text-right whitespace-nowrap">Queue Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">No scheduled appointments for this filter.</td>
                </tr>
              ) : (
                appointments.map(appt => (
                  <tr key={appt._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-black text-sm text-teal-700 dark:text-teal-400">
                      #{appt.tokenNumber}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {appt.patient?.firstName} {appt.patient?.lastName}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        MRN: {appt.patient?.mrn} | {appt.patient?.phone}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                      {appt.doctor?.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {appt.slotTime}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        appt.status === 'IN_CONSULTATION' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                        appt.status === 'CHECKED_IN' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' :
                        appt.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {appt.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        appt.isPaid ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}>
                        {appt.isPaid ? 'PAID (₹' + appt.consultationFee + ')' : 'UNPAID'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                      {appt.status === 'SCHEDULED' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'CHECKED_IN')}
                          className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[11px] font-bold transition whitespace-nowrap"
                        >
                          Check In
                        </button>
                      )}
                      {appt.status === 'CHECKED_IN' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'IN_CONSULTATION')}
                          className="px-2.5 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg text-[11px] font-bold transition whitespace-nowrap"
                        >
                          Call In
                        </button>
                      )}
                      {appt.status === 'IN_CONSULTATION' && (
                        <button
                          onClick={() => handleStatusChange(appt._id, 'COMPLETED')}
                          className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-bold transition whitespace-nowrap"
                        >
                          Complete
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

      {/* Book Appointment Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Book Doctor Appointment</h2>
              <button onClick={() => setShowBookModal(false)} className="p-2 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Select Patient (MRN / Name) *
                </label>
                <select
                  required
                  value={formData.patient}
                  onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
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
                  Select Doctor *
                </label>
                <select
                  required
                  value={formData.doctor}
                  onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                >
                  <option value="">-- Choose Doctor --</option>
                  {doctors.map(d => (
                    <option key={d._id} value={d._id}>{d.name} - {d.specialty} (Fee: ₹{d.consultationFee})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.appointmentDate}
                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Slot Time *
                  </label>
                  <select
                    value={formData.slotTime}
                    onChange={(e) => setFormData({ ...formData, slotTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="02:30 PM">02:30 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Reason for Visit
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chest discomfort, routine follow up, fever"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  Generate Token & Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
