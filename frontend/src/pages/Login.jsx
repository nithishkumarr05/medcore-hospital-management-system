import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Hospital, 
  Lock, 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  Activity, 
  HeartPulse, 
  BedDouble, 
  Sparkles,
  CheckCircle2,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('dr.sharma@growwpark.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify email and password.');
    } finally {
      setLoading(false);
    }
  };

  const quickRoles = [
    { role: 'Doctor (Cardio)', email: 'dr.sharma@growwpark.com' },
    { role: 'Super Admin', email: 'superadmin@growwpark.com' },
    { role: 'Hospital Admin', email: 'admin@growwpark.com' },
    { role: 'Receptionist', email: 'reception@growwpark.com' },
    { role: 'Ward Nurse', email: 'nurse.priya@growwpark.com' },
    { role: 'Lab Tech', email: 'lab.vikram@growwpark.com' },
    { role: 'Pharmacist', email: 'pharma.suresh@growwpark.com' },
    { role: 'Billing Cashier', email: 'billing.kavita@growwpark.com' },
    { role: 'Patient Portal', email: 'patient.rohit@growwpark.com' },
  ];

  return (
    <div className="h-screen w-screen max-h-screen overflow-hidden relative flex flex-col justify-between bg-slate-950 font-sans select-none">
      {/* High-Resolution Medical Hospital Background Image with Gradient Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 scale-105"
        style={{ 
          backgroundImage: `url('/hospital-bg.jpg')`
        }}
      >
        {/* Multilayered Medical Dark Teal & Slate Vignette */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-teal-950/90 backdrop-blur-[2px]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,118,110,0.35),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.15),transparent_50%)]"></div>
      </div>

      {/* Top Navbar Header */}
      <header className="relative z-10 px-6 py-2.5 flex items-center justify-between border-b border-white/10 backdrop-blur-md bg-slate-900/40">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/30">
            <Hospital className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <span className="font-black text-base tracking-tight text-white flex items-center">
              Groww<span className="text-teal-400">Park</span>
            </span>
            <span className="text-[9px] uppercase tracking-widest text-teal-300/80 font-bold block">
              Enterprise Hospital Management System
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-4 text-xs font-semibold text-slate-300">
          <span className="flex items-center text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
            System Operational • v1.0 Production
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-300 flex items-center">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400 mr-1" /> NABH & EHR Compliant
          </span>
        </div>
      </header>

      {/* Main Center Content: Side-by-Side on Desktop, Centered on Mobile/Tablet */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-1 sm:px-8">
        <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-12">
          
          {/* Left Column: Hospital Value Proposition & Live Telemetry (Visible on lg+) */}
          <div className="hidden lg:flex flex-col space-y-4 text-white max-w-lg">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/30 text-teal-300 text-xs font-bold w-fit">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Next-Gen Healthcare SaaS Platform</span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-black leading-tight tracking-tight text-white">
              Intelligent Clinical Operations & Patient Care
            </h1>

            <p className="text-xs text-slate-300 leading-relaxed">
              Unified healthcare ERP integrating Outpatient Consultation, Emergency Triage, 
              Interactive Inpatient Bed Maps, Pharmacy POS, Laboratory LIS, and Automated Billing.
            </p>

            {/* Quick Feature Metric Badges */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center space-x-2 text-teal-400 mb-0.5">
                  <Stethoscope className="w-4 h-4" />
                  <span className="text-xs font-bold text-white">OPD & Consultation</span>
                </div>
                <p className="text-[10px] text-slate-400">Live token queue & e-prescriptions</p>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center space-x-2 text-emerald-400 mb-0.5">
                  <BedDouble className="w-4 h-4" />
                  <span className="text-xs font-bold text-white">Interactive Bed Map</span>
                </div>
                <p className="text-[10px] text-slate-400">Color-coded ward occupancy & MAR</p>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center space-x-2 text-rose-400 mb-0.5">
                  <HeartPulse className="w-4 h-4" />
                  <span className="text-xs font-bold text-white">Casualty Triage</span>
                </div>
                <p className="text-[10px] text-slate-400">Red, Yellow, Green priority intake</p>
              </div>

              <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center space-x-2 text-amber-400 mb-0.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold text-white">12 RBAC Roles</span>
                </div>
                <p className="text-[10px] text-slate-400">Scoped multi-department security</p>
              </div>
            </div>
          </div>

          {/* Right Column: Compact, Non-Scrolling Login Card */}
          <div className="w-full max-w-sm sm:max-w-md bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 dark:border-slate-800 p-5 sm:p-6 transition-all duration-300">
            {/* Form Brand Header */}
            <div className="text-center mb-3">
              <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white mx-auto mb-1.5 shadow-md shadow-teal-500/30">
                <Hospital className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                Groww<span className="text-teal-600">Park</span>
              </h2>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Hospital Portal Access
              </p>
            </div>

            {error && (
              <div className="mb-3 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-[11px] font-semibold text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@growwpark.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-slate-100 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-slate-100 font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-bold rounded-xl text-xs transition shadow-md shadow-teal-600/30 flex items-center justify-center space-x-1.5 disabled:opacity-50 mt-1 cursor-pointer"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick 1-Click Demo Personas (Fits cleanly without scrolling) */}
            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick Demo Roles
                </span>
                <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">
                  Key: password123
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {quickRoles.map((qr) => {
                  const isSelected = email === qr.email;
                  return (
                    <button
                      key={qr.email}
                      type="button"
                      onClick={() => {
                        setEmail(qr.email);
                        setPassword('password123');
                      }}
                      className={`text-[10px] py-1.5 px-1.5 rounded-lg border font-semibold truncate transition text-center cursor-pointer ${
                        isSelected
                          ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-700 dark:text-teal-300 ring-1 ring-teal-500/40'
                          : 'border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                      title={qr.role}
                    >
                      {qr.role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 px-6 py-2 text-center text-[10px] text-slate-400 border-t border-white/10 backdrop-blur-md bg-slate-900/40 flex items-center justify-between">
        <span className="hidden sm:inline">GrowwPark Technologies Private Limited • All Rights Reserved</span>
        <span className="mx-auto sm:mx-0 flex items-center space-x-1">
          <ShieldCheck className="w-3 h-3 text-teal-400 inline" />
          <span>256-Bit SSL Encrypted Healthcare Infrastructure</span>
        </span>
      </footer>
    </div>
  );
};
