import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { 
  Hospital, 
  Lock, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  HelpCircle, 
  X, 
  CheckCircle2, 
  KeyRound,
  Stethoscope,
  BedDouble,
  HeartPulse,
  Sparkles,
  Info,
  UserCheck,
  FileText,
  FlaskConical,
  Receipt,
  Activity,
  UserPlus
} from 'lucide-react';
import { useAuth, ROLE_DASHBOARD_ROUTES } from '../contexts/AuthContext';
import api from '../services/api';

export const Login = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('type') === 'patient' || searchParams.get('portal') === 'patient' ? 'patient' : 'staff';
  
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isRegistering, setIsRegistering] = useState(false);

  // Login states
  const [loginIdentifier, setLoginIdentifier] = useState(initialTab === 'patient' ? 'patient.rohit' : '');
  const [password, setPassword] = useState(initialTab === 'patient' ? 'password123' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Patient Registration states
  const [regData, setRegData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    gender: 'MALE',
    dateOfBirth: '1995-01-01',
    bloodGroup: 'B+',
    password: ''
  });
  const [regLoading, setRegLoading] = useState(false);
  
  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(null);

  // Directory of Role Accounts for quick reference
  const [showAccountGuide, setShowAccountGuide] = useState(false);

  const { login, registerPatient } = useAuth();
  const navigate = useNavigate();

  // Sync state if URL search param changes
  useEffect(() => {
    const paramType = searchParams.get('type') || searchParams.get('portal');
    if (paramType === 'patient' && activeTab !== 'patient') {
      setActiveTab('patient');
      setIsRegistering(false);
      setLoginIdentifier('patient.rohit');
      setPassword('password123');
      setError('');
    } else if (paramType === 'staff' && activeTab !== 'staff') {
      setActiveTab('staff');
      setIsRegistering(false);
      setLoginIdentifier('');
      setPassword('');
      setError('');
    }
  }, [searchParams]);

  const handleTabSwitch = (targetTab) => {
    setActiveTab(targetTab);
    setIsRegistering(false);
    setError('');
    setSearchParams({ type: targetTab });
    if (targetTab === 'patient') {
      setLoginIdentifier('patient.rohit');
      setPassword('password123');
    } else {
      setLoginIdentifier('');
      setPassword('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(loginIdentifier, password);
      if (user) {
        // Dynamic Role-Based Redirection determined strictly by the database account
        const targetRoute = ROLE_DASHBOARD_ROUTES[user.role] || (user.role === 'PATIENT' ? '/patient-portal' : '/dashboard');
        navigate(targetRoute, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify your Login ID and Password.');
    } finally {
      setLoading(false);
    }
  };

  const handlePatientRegister = async (e) => {
    e.preventDefault();
    setError('');
    setRegLoading(true);
    try {
      const res = await registerPatient(regData);
      if (res && res.success) {
        navigate('/patient-portal', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Patient registration failed. Please verify your details.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotMessage(null);
    try {
      const { data } = await api.post('/auth/forgot-password', {
        loginId: forgotInput,
        email: forgotInput
      });
      setForgotMessage({
        type: 'success',
        text: data.message || 'Password reset request dispatched to Hospital Administrator.'
      });
    } catch (err) {
      setForgotMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to process request. Please check your Login ID / Email.'
      });
    } finally {
      setForgotLoading(false);
    }
  };

  const roleAccountsList = [
    { role: 'Super Admin', loginId: 'superadmin', email: 'superadmin@growwpark.com', destination: 'Super Admin Dashboard (/dashboard)' },
    { role: 'Hospital Admin', loginId: 'admin', email: 'admin@growwpark.com', destination: 'Hospital Admin Dashboard (/dashboard)' },
    { role: 'Receptionist', loginId: 'reception', email: 'reception@growwpark.com', destination: 'Reception Queue (/appointments)' },
    { role: 'Doctor / Consultant', loginId: 'dr.sharma', email: 'dr.sharma@growwpark.com', destination: 'Clinical Workspace (/consultation)' },
    { role: 'Nurse / Ward Care', loginId: 'nurse.priya', email: 'nurse.priya@growwpark.com', destination: 'Nursing Station (/nursing)' },
    { role: 'Lab Technician', loginId: 'lab.vikram', email: 'lab.vikram@growwpark.com', destination: 'Laboratory LIS (/laboratory)' },
    { role: 'Radiology Tech', loginId: 'rad.rahul', email: 'rad.rahul@growwpark.com', destination: 'Radiology PACS (/radiology)' },
    { role: 'Pharmacist', loginId: 'pharma.suresh', email: 'pharma.suresh@growwpark.com', destination: 'Pharmacy POS (/pharmacy)' },
    { role: 'Billing Cashier', loginId: 'billing.kavita', email: 'billing.kavita@growwpark.com', destination: 'Billing & Cashier (/billing)' },
    { role: 'Insurance / TPA', loginId: 'insurance.arun', email: 'insurance.arun@growwpark.com', destination: 'Claims & TPA (/insurance)' },
    { role: 'Store / Inventory', loginId: 'store.manish', email: 'store.manish@growwpark.com', destination: 'Inventory Store (/inventory)' },
    { role: 'Executive Management', loginId: 'mgmt.director', email: 'mgmt.director@growwpark.com', destination: 'MIS & Analytics (/reports)' },
    { role: 'Patient Portal', loginId: 'patient.rohit', email: 'patient.rohit@growwpark.com', destination: 'Patient Self-Service (/patient-portal)' },
  ];

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between bg-slate-950 font-sans select-none overflow-x-hidden overflow-y-auto">
      {/* High-Resolution Medical Hospital Background Image with Multi-layered Backdrop */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700 scale-105"
        style={{ 
          backgroundImage: `url('/hospital-bg.jpg')`
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-teal-950/90 backdrop-blur-[2px]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,118,110,0.35),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.15),transparent_50%)]"></div>
      </div>

      {/* Top Header */}
      <header className="relative z-10 px-6 py-2.5 flex items-center justify-between border-b border-white/10 backdrop-blur-md bg-slate-900/40">
        <Link 
          to="/" 
          className="flex items-center space-x-3 group cursor-pointer hover:opacity-90 transition-opacity"
          title="Return to Hospital Landing Page"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/30 group-hover:scale-105 transition-transform">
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
        </Link>

        <div className="flex items-center space-x-3 text-xs font-semibold text-slate-300">
          {activeTab === 'staff' ? (
            <button
              type="button"
              onClick={() => setShowAccountGuide(true)}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-400/40 text-[11px] font-bold transition cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Staff Account Directory</span>
            </button>
          ) : (
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/40 text-[11px] font-bold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Patient Portal Access</span>
            </div>
          )}
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="hidden sm:flex items-center text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400 mr-1" /> RBAC & EHR Compliant
          </span>
        </div>
      </header>

      {/* Main Center Content: Strict Zero-Scroll Layout */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-2 sm:px-8">
        <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-12">
          
          {/* Left Column: Contextual Overview (Adapts to Active Tab) */}
          <div className="hidden lg:flex flex-col space-y-4 text-white max-w-lg">
            {activeTab === 'patient' ? (
              <>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold w-fit">
                  <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                  <span>Patient Health Records Portal</span>
                </div>

                <h1 className="text-3xl xl:text-4xl font-black leading-tight tracking-tight text-white">
                  {isRegistering ? 'Create Your Personal Patient Health Account' : 'Access Your Prescriptions, Lab Reports & Medical History'}
                </h1>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Welcome to the GrowwPark Patient Portal. Securely view your verified doctor consultation notes, 
                  digital e-prescriptions, diagnostic test reports, and billing receipts from any device.
                </p>

                {/* Patient Feature Badges */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-teal-400 mb-0.5">
                      <FileText className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">Digital Prescriptions</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Doctor advised medicines & dosage</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-sky-400 mb-0.5">
                      <FlaskConical className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">Lab & Scan Reports</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Verified pathology & radiology files</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-emerald-400 mb-0.5">
                      <Activity className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">Clinical Timeline</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Longitudinal visit history & vitals</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-amber-400 mb-0.5">
                      <Receipt className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">Invoices & Receipts</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Itemized billing & payment records</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/30 text-teal-300 text-xs font-bold w-fit">
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  <span>Next-Gen Healthcare SaaS Platform</span>
                </div>

                <h1 className="text-3xl xl:text-4xl font-black leading-tight tracking-tight text-white">
                  Intelligent Clinical Operations & Multi-Role Healthcare ERP
                </h1>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Secure, authenticated access for Doctors, Nurses, Administrators, Technicians, Pharmacists, 
                  and Cashiers. Every user logs in with their unique account credentials and is routed to their assigned workstation.
                </p>

                {/* Staff Feature Badges */}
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
                      <span className="text-xs font-bold text-white">Inpatient Bed Map</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Color-coded ward occupancy & MAR</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-rose-400 mb-0.5">
                      <HeartPulse className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">Emergency Triage</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Red, Yellow, Green priority intake</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                    <div className="flex items-center space-x-2 text-amber-400 mb-0.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span className="text-xs font-bold text-white">12 RBAC Roles</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Strict server-verified access control</p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Login or Patient Register Card */}
          <div className="w-full max-w-sm sm:max-w-md bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 dark:border-slate-800 p-4 sm:p-5 transition-all duration-300 my-auto">
            
            {/* Visual Portal Mode Switcher Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 mb-2">
              <button
                type="button"
                onClick={() => handleTabSwitch('staff')}
                className={`py-1.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                  activeTab === 'staff'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Hospital className="w-3.5 h-3.5" />
                <span>Hospital Staff</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('patient')}
                className={`py-1.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                  activeTab === 'patient'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Patient Portal</span>
              </button>
            </div>

            {/* Form Brand Header */}
            <Link 
              to="/" 
              className="block text-center mb-2 group cursor-pointer"
              title="Return to Hospital Landing Page"
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white mx-auto mb-1 shadow-md transition-all group-hover:scale-105 ${
                activeTab === 'patient'
                  ? 'bg-gradient-to-tr from-sky-600 to-teal-500 shadow-sky-500/30'
                  : 'bg-teal-600 group-hover:bg-teal-700 shadow-teal-500/30'
              }`}>
                {activeTab === 'patient' ? <UserCheck className="w-4 h-4" /> : <Hospital className="w-4 h-4" />}
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                Groww<span className="text-teal-600">Park</span>
              </h2>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold mt-0.5">
                {activeTab === 'patient' 
                  ? (isRegistering ? 'New Patient Registration' : 'Patient Health Portal') 
                  : 'Enterprise Hospital Management System'}
              </p>
            </Link>

            {error && (
              <div className="mb-2.5 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold text-center animate-in fade-in">
                {error}
              </div>
            )}

            {/* CASE 1: PATIENT REGISTRATION FORM */}
            {activeTab === 'patient' && isRegistering ? (
              <form onSubmit={handlePatientRegister} className="space-y-2">
                {/* Row 1: First & Last Name */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">First Name</label>
                    <input
                      type="text"
                      required
                      value={regData.firstName}
                      onChange={(e) => setRegData({ ...regData, firstName: e.target.value })}
                      placeholder="e.g. Suresh"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Last Name</label>
                    <input
                      type="text"
                      required
                      value={regData.lastName}
                      onChange={(e) => setRegData({ ...regData, lastName: e.target.value })}
                      placeholder="e.g. Kumar"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Row 2: Phone & Email */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Mobile Phone</label>
                    <input
                      type="tel"
                      required
                      value={regData.phone}
                      onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                      placeholder="10-digit number"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      placeholder="e.g. suresh@example.com"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Row 3: Gender, Blood Group & Password */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Gender</label>
                    <select
                      value={regData.gender}
                      onChange={(e) => setRegData({ ...regData, gender: e.target.value })}
                      className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Blood</label>
                    <select
                      value={regData.bloodGroup}
                      onChange={(e) => setRegData({ ...regData, bloodGroup: e.target.value })}
                      className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="UNKNOWN">Unknown</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-0.5">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      placeholder="Min 6 chars"
                      className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-md shadow-teal-600/30 flex items-center justify-center space-x-1.5 disabled:opacity-50 mt-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{regLoading ? 'Creating Patient Account...' : 'Register & Access Portal'}</span>
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegistering(false);
                      setError('');
                    }}
                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition cursor-pointer"
                  >
                    ← Already registered? <span className="font-bold underline text-teal-600 dark:text-teal-400">Sign In here</span>
                  </button>
                </div>
              </form>
            ) : (
              /* CASE 2: REGULAR SIGN IN FORM (Staff or Patient) */
              <>
                <form onSubmit={handleLogin} className="space-y-2.5">
                  {/* Login ID or Email Field */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      {activeTab === 'patient' ? 'Patient ID / Email / Mobile' : 'Staff Login ID or Email'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder={activeTab === 'patient' ? 'e.g. Registered email or phone' : 'e.g. dr.sharma, superadmin'}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-slate-100 font-medium transition"
                      />
                    </div>
                  </div>

                  {/* Password Field with Show/Hide Toggle */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotInput(loginIdentifier);
                          setForgotMessage(null);
                          setShowForgotModal(true);
                        }}
                        className="text-[10px] font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter account password"
                        className="w-full pl-9 pr-9 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-slate-100 font-medium transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Sign In Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-bold rounded-xl text-xs transition shadow-md shadow-teal-600/30 flex items-center justify-center space-x-1.5 disabled:opacity-50 mt-1 cursor-pointer"
                  >
                    <span>{loading ? 'Authenticating...' : (activeTab === 'patient' ? 'Sign In to Patient Portal' : 'Sign In as Hospital Staff')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>

                {/* Patient Portal Helpers (Register Link) */}
                {activeTab === 'patient' && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {/* Register CTA Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegistering(true);
                        setError('');
                      }}
                      className="w-full py-1.5 px-3 rounded-xl border border-teal-500/40 hover:border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>New Patient? Register for Portal</span>
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center">
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {activeTab === 'patient'
                  ? 'Patients can access prescriptions, medical records & test reports.'
                  : 'Hospital authentication governed by backend RBAC security.'}
              </p>
            </div>
          </div>

        </div>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 px-6 py-2.5 text-center text-[10px] text-slate-400 border-t border-white/10 backdrop-blur-md bg-slate-900/40 flex items-center justify-between">
        <span className="hidden sm:inline">GrowwPark Technologies Private Limited • All Rights Reserved</span>
        <span className="mx-auto sm:mx-0 flex items-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-400 inline" />
          <span>256-Bit SSL Encrypted Healthcare Infrastructure • ISO 27001</span>
        </span>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Account Password Recovery</h3>
                <p className="text-xs text-slate-500">Submit your Login ID or registered Email address</p>
              </div>
            </div>

            {forgotMessage && (
              <div className={`p-3 rounded-xl mb-4 text-xs font-medium ${
                forgotMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              }`}>
                {forgotMessage.text}
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Registered Identifier
                </label>
                <input
                  type="text"
                  required
                  value={forgotInput}
                  onChange={(e) => setForgotInput(e.target.value)}
                  placeholder="e.g. dr.sharma or superadmin@growwpark.com"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="px-4 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md transition disabled:opacity-50"
                >
                  {forgotLoading ? 'Submitting Request...' : 'Send Recovery Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Account Directory Modal (Reference for Testing all 12 Roles) */}
      {showAccountGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Hospital Staff Account Directory</h3>
                  <p className="text-xs text-slate-500">All 12 role accounts and login identifiers</p>
                </div>
              </div>
              <button
                onClick={() => setShowAccountGuide(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto my-3 flex-1 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <table className="w-full text-left">
                <thead className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 dark:bg-slate-800/50 sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Role</th>
                    <th className="py-2 px-3">Login ID</th>
                    <th className="py-2 px-3">Email Address</th>
                    <th className="py-2 px-3">Automatic Landing View</th>
                    <th className="py-2 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {roleAccountsList.map((acc) => (
                    <tr key={acc.loginId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{acc.role}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-teal-600 dark:text-teal-400">{acc.loginId}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{acc.email}</td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">{acc.destination}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab(acc.role === 'Patient Portal' ? 'patient' : 'staff');
                            setLoginIdentifier(acc.loginId);
                            setShowAccountGuide(false);
                          }}
                          className="px-2.5 py-1 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900 text-teal-700 dark:text-teal-300 rounded-lg font-bold text-[10px] transition cursor-pointer"
                        >
                          Select ID
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Each account logs in independently without on-screen role selection.</span>
              <button
                type="button"
                onClick={() => setShowAccountGuide(false)}
                className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold transition text-slate-700 dark:text-slate-300"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
