import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Hospital,
  Volume2,
  Clock,
  RefreshCw,
  Stethoscope,
  Users,
  CheckCircle2,
  ArrowLeft,
  Tv
} from 'lucide-react';
import api from '../services/api';
import { useRealtimeSync } from '../hooks/useRealtimeSync';

export const TokenDisplayBoard = () => {
  const [queue, setQueue] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [queueMode, setQueueMode] = useState('TODAY');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());

  const fetchTokenBoard = useCallback(async () => {
    try {
      const params = {};
      if (selectedDoctor) params.doctorId = selectedDoctor;
      const { data } = await api.get('/appointments/public/token-board', { params });
      if (data.success) {
        setQueue(data.data || []);
        setDoctors(data.doctors || []);
        setQueueMode(data.queueMode || 'TODAY');
        setLastUpdated(data.updatedAt ? new Date(data.updatedAt) : new Date());
      }
    } catch (err) {
      console.error('Failed to refresh token board:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor]);

  const { isLive } = useRealtimeSync(['appointments'], fetchTokenBoard);

  useEffect(() => {
    fetchTokenBoard();
    const pollTimer = setInterval(fetchTokenBoard, 30000);
    return () => clearInterval(pollTimer);
  }, [fetchTokenBoard]);

  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const nowServing = queue.filter((a) => a.status === 'IN_CONSULTATION');
  const waitingQueue = queue.filter((a) => ['CHECKED_IN', 'SCHEDULED'].includes(a.status));
  const completedCount = queue.filter((a) => a.status === 'COMPLETED').length;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      {/* Top Waiting Hall Header */}
      <header className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link
            to="/"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Return to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Hospital className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black tracking-tight flex items-center space-x-2">
              <span>Med<span className="text-teal-400">Core</span> OPD Live Token Display</span>
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>LIVE</span>
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">
              {queueMode === 'TODAY' ? "Today's Active OPD Consultation Queue" : 'Latest Active OPD Consultation Queue'} • {isLive ? 'Instant Real-Time Sync Active' : 'Auto-syncing'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Consulting Clinics</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.specialty || d.department?.name || 'OPD'})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={fetchTokenBoard}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-teal-300 flex items-center space-x-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <div className="px-4 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-right">
            <p className="text-sm font-black font-mono text-teal-300 leading-tight">
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
            <p className="text-[10px] text-slate-400">
              {now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
      </header>

      {/* Main Split Display Grid */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: NOW SERVING (IN_CONSULTATION) */}
        <section className="lg:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-widest text-emerald-400 flex items-center space-x-2">
              <Volume2 className="w-5 h-5 animate-pulse" />
              <span>Now Serving in Consultation</span>
            </h2>
            <span className="text-xs font-bold text-slate-400">{nowServing.length} Active</span>
          </div>

          {loading ? (
            <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center text-slate-400 text-sm">
              Loading live OPD queue...
            </div>
          ) : nowServing.length > 0 ? (
            <div className="space-y-4">
              {nowServing.map((item) => (
                <div
                  key={item._id}
                  className="p-6 rounded-3xl bg-gradient-to-br from-teal-900/90 via-slate-900 to-emerald-950/90 border-2 border-emerald-400/50 shadow-2xl shadow-emerald-950/50 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                      <Stethoscope className="w-3 h-3" />
                      <span>Please Proceed to Cabin</span>
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white truncate">
                      {item.patientDisplay}
                    </h3>
                    <p className="text-xs font-mono text-teal-300">{item.mrn}</p>
                    <div className="pt-2">
                      <p className="text-sm font-bold text-slate-100">{item.doctor?.name}</p>
                      <p className="text-xs text-slate-400">
                        {item.doctor?.specialty || item.department?.name || 'OPD Clinic'} • {item.slotTime}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 rounded-2xl bg-emerald-500 text-slate-950 text-center shrink-0 shadow-lg">
                    <span className="text-[10px] font-black uppercase tracking-widest block">Token</span>
                    <span className="text-4xl sm:text-5xl font-black font-mono leading-none">
                      #{item.tokenNumber}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-slate-900/70 border border-slate-800 text-center space-y-2">
              <Tv className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300">No Patient Currently Inside Cabin</p>
              <p className="text-xs text-slate-500">Doctors will call the next token from the waiting queue shortly.</p>
            </div>
          )}

          {/* Quick Stats Footer Card */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-[10px] uppercase font-bold text-slate-400">Serving</p>
              <p className="text-2xl font-black text-emerald-400 mt-1">{nowServing.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-[10px] uppercase font-bold text-slate-400">Waiting</p>
              <p className="text-2xl font-black text-amber-400 mt-1">{waitingQueue.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-[10px] uppercase font-bold text-slate-400">Completed</p>
              <p className="text-2xl font-black text-teal-400 mt-1">{completedCount}</p>
            </div>
          </div>
        </section>

        {/* RIGHT: WAITING / NEXT IN LINE */}
        <section className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h2 className="text-sm font-black uppercase tracking-widest text-amber-400 flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Upcoming Queue (Waiting Hall)</span>
            </h2>
            <span className="text-xs font-semibold text-slate-400">
              {lastUpdated ? `Synced ${lastUpdated.toLocaleTimeString()}` : ''}
            </span>
          </div>

          {waitingQueue.length > 0 ? (
            <div className="divide-y divide-slate-800/80 mt-2">
              {waitingQueue.map((item, idx) => (
                <div
                  key={item._id}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className={`w-16 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-mono ${
                      item.status === 'CHECKED_IN'
                        ? 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                        : 'bg-slate-800 border border-slate-700 text-slate-300'
                    }`}>
                      <span className="text-[9px] font-sans font-bold uppercase">Token</span>
                      <span className="text-xl font-black leading-none">#{item.tokenNumber}</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-base font-bold text-white truncate">{item.patientDisplay}</p>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-[10px] font-bold text-teal-300">
                            NEXT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {item.doctor?.name} • {item.doctor?.specialty || item.department?.name || 'OPD'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-1">
                    <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                      item.status === 'CHECKED_IN'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                    }`}>
                      {item.status === 'CHECKED_IN' ? 'Checked In' : 'Scheduled'}
                    </span>
                    <p className="text-[11px] text-slate-400 flex items-center justify-end">
                      <Clock className="w-3 h-3 mr-1" />
                      {item.slotTime}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-2 text-slate-500">
              <CheckCircle2 className="w-10 h-10 text-slate-700" />
              <p className="text-sm font-bold text-slate-400">Waiting Queue is Clear</p>
              <p className="text-xs text-slate-500">New OPD registrations and online bookings appear here automatically.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
