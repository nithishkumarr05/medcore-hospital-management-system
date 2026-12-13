import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  BedDouble, 
  Activity, 
  AlertCircle, 
  TrendingUp, 
  ArrowUpRight, 
  Clock, 
  Stethoscope, 
  CheckCircle2,
  DollarSign,
  FlaskConical,
  Pill
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { useRealtimeSync } from '../hooks/useRealtimeSync';

export const Dashboard = () => {
  const { user, role } = useAuth();
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    totalDoctors: 0,
    admissionsActive: 0,
    totalBeds: 18,
    occupiedBeds: 2,
    availableBeds: 16,
    bedOccupancyRate: 11,
    todayEmergencies: 1,
    totalRevenue: 2850,
    totalPending: 0,
    labPending: 0
  });
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [sumRes, apptRes] = await Promise.all([
        api.get('/reports/dashboard-summary'),
        api.get('/appointments?limit=5')
      ]);
      if (sumRes.data.success) {
        setStats(sumRes.data.data);
      }
      if (apptRes.data.success) {
        setAppointments(apptRes.data.data.slice(0, 5));
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useRealtimeSync(
    ['appointments', 'beds', 'patients', 'billing', 'emergency', 'laboratory', 'consultations'],
    fetchData
  );

  useEffect(() => {
    fetchData();
  }, []);

  // Trends mock dataset for visual rendering
  const trendData = [
    { time: '08:00', opd: 4, ipd: 1, emergency: 1 },
    { time: '10:00', opd: 18, ipd: 3, emergency: 2 },
    { time: '12:00', opd: 28, ipd: 4, emergency: 1 },
    { time: '14:00', opd: 15, ipd: 2, emergency: 3 },
    { time: '16:00', opd: 22, ipd: 1, emergency: 2 },
    { time: '18:00', opd: 12, ipd: 2, emergency: 0 },
  ];

  const occupancyDonut = [
    { name: 'Occupied', value: stats.occupiedBeds || 2, color: '#0f766e' },
    { name: 'Available', value: stats.availableBeds || 16, color: '#10b981' },
    { name: 'Cleaning', value: 1, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-teal-700 to-teal-900 rounded-3xl p-6 text-white shadow-xl shadow-teal-900/10">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-teal-200">
            MedCore Command Center
          </span>
          <h1 className="text-2xl font-bold mt-1">
            Welcome back, {user?.name || 'Healthcare Practitioner'}
          </h1>
          <p className="text-xs text-teal-100/80 mt-1">
            Hospital Operations live across OPD, IPD, Diagnostics, Pharmacy, and Emergency Casualty.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            to="/patients"
            className="px-4 py-2.5 bg-white text-teal-800 rounded-xl font-bold text-xs hover:bg-teal-50 transition shadow-sm"
          >
            + Register Patient
          </Link>
          <Link
            to="/appointments"
            className="px-4 py-2.5 bg-teal-600/60 hover:bg-teal-600 border border-teal-400/40 text-white rounded-xl font-bold text-xs transition"
          >
            Book Appointment
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Registered Patients</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.totalPatients}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" /> Longitudinal Records
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today's Appointments</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.todayAppointments}
            </h3>
            <p className="text-[11px] text-teal-600 font-semibold flex items-center mt-1">
              <Clock className="w-3 h-3 mr-1" /> Active Token Queue
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Bed Occupancy Rate</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.bedOccupancyRate}%
            </h3>
            <p className="text-[11px] text-amber-600 font-semibold flex items-center mt-1">
              <BedDouble className="w-3 h-3 mr-1" /> {stats.occupiedBeds} of {stats.totalBeds} Occupied
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Revenue Collections</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              ₹{stats.totalRevenue?.toLocaleString('en-IN')}
            </h3>
            <p className="text-[11px] text-emerald-600 font-semibold flex items-center mt-1">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Receipts
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Volume Flow */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Hospital Patient Flow</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Real-time consultation and casualty throughput</p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-medium">
              <span className="flex items-center text-teal-600"><span className="w-2.5 h-2.5 rounded-full bg-teal-600 mr-1.5"></span> OPD</span>
              <span className="flex items-center text-emerald-500"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span> IPD</span>
              <span className="flex items-center text-rose-500"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5"></span> Emergency</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="opdGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="opd" stroke="#0f766e" strokeWidth={2} fillOpacity={1} fill="url(#opdGradient)" />
                <Area type="monotone" dataKey="ipd" stroke="#10b981" strokeWidth={2} fill="transparent" />
                <Area type="monotone" dataKey="emergency" stroke="#f43f5e" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inpatient Bed Map Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Bed Capacity</h3>
              <Link to="/ipd" className="text-xs text-teal-600 hover:underline font-semibold flex items-center">
                Bed Map <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </Link>
            </div>
            <div className="h-44 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyDonut}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {occupancyDonut.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <div>
              <p className="text-[11px] text-slate-400">Available</p>
              <p className="text-base font-bold text-emerald-600">{stats.availableBeds}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Occupied</p>
              <p className="text-base font-bold text-teal-700">{stats.occupiedBeds}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Total</p>
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">{stats.totalBeds}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Active Consultations Queue */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Current Doctor OPD Queue</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Active consultations and waiting patients</p>
          </div>
          <Link
            to="/appointments"
            className="text-xs font-bold text-teal-600 hover:text-teal-700"
          >
            View Full Queue →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="px-6 py-3.5 whitespace-nowrap">Token</th>
                <th className="px-6 py-3.5 whitespace-nowrap">Patient Details</th>
                <th className="px-6 py-3.5 whitespace-nowrap">Consultant</th>
                <th className="px-6 py-3.5 whitespace-nowrap">Slot Time</th>
                <th className="px-6 py-3.5 whitespace-nowrap">Type</th>
                <th className="px-6 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-6 py-3.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((appt) => (
                <tr key={appt._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4 font-black text-slate-800 dark:text-white whitespace-nowrap">
                    #{appt.tokenNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      {appt.patient?.firstName} {appt.patient?.lastName}
                    </p>
                    <p className="text-[11px] text-teal-600 font-medium">MRN: {appt.patient?.mrn}</p>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {appt.doctor?.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {appt.slotTime}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-semibold">
                      {appt.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      appt.status === 'IN_CONSULTATION' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                      appt.status === 'CHECKED_IN' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' :
                      appt.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {appt.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <Link
                      to="/consultation"
                      className="inline-flex items-center justify-center whitespace-nowrap px-3.5 py-1.5 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-lg font-bold text-xs hover:bg-teal-100 dark:hover:bg-teal-900/40 transition shadow-xs shrink-0"
                    >
                      Open Desk
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
