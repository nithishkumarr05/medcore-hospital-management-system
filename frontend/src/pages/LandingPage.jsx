import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Hospital, 
  PhoneCall, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  Stethoscope, 
  Heart, 
  Brain, 
  Bone, 
  Baby, 
  Activity, 
  Award, 
  MapPin, 
  Mail, 
  Phone, 
  ArrowRight, 
  CheckCircle2, 
  Star, 
  User, 
  BedDouble, 
  Sparkles, 
  ChevronRight, 
  X, 
  AlertCircle,
  Building,
  Microscope,
  Zap,
  LogIn,
  Menu
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

export const LandingPage = () => {
  const { isAuthenticated, user, getRoleDefaultRoute } = useAuth();
  const navigate = useNavigate();

  // Mobile Menu State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('Cardiology');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    phone: '',
    email: '',
    date: new Date().toISOString().split('T')[0],
    slot: '10:00 AM - 10:30 AM',
    reason: ''
  });

  const doctorsList = [
    {
      id: 'doc-1',
      name: 'Dr. Arvind Sharma',
      qualification: 'MBBS, MD (Med), DM (Cardiology), FACC',
      department: 'Cardiology',
      designation: 'Director & Chief Interventional Cardiologist',
      experience: '18+ Years',
      opdTimings: 'Mon - Sat: 09:30 AM - 01:30 PM',
      fee: '₹800',
      room: 'OPD Suite 102',
      image: '/doctors/dr-arvind.jpg?v=2',
      rating: 4.9
    },
    {
      id: 'doc-2',
      name: 'Dr. Ananya Roy',
      qualification: 'MBBS, MD (Internal Medicine), PGD (Diabetology)',
      department: 'General Medicine',
      designation: 'Senior Consultant Physician & Diabetologist',
      experience: '14+ Years',
      opdTimings: 'Mon - Sat: 10:00 AM - 02:00 PM',
      fee: '₹500',
      room: 'OPD Suite 105',
      image: '/doctors/dr-ananya.jpg',
      rating: 4.8
    },
    {
      id: 'doc-3',
      name: 'Dr. Vikramaditya Rao',
      qualification: 'MBBS, MS (Orthopedics), MCh (Joint Replacement)',
      department: 'Orthopedics',
      designation: 'Senior Robotic Joint & Trauma Surgeon',
      experience: '16+ Years',
      opdTimings: 'Mon, Wed, Fri: 11:00 AM - 04:00 PM',
      fee: '₹750',
      room: 'OPD Suite 204',
      image: '/doctors/dr-vikram.jpg',
      rating: 4.9
    },
    {
      id: 'doc-4',
      name: 'Dr. Meenakshi Sundaram',
      qualification: 'MBBS, MD (Pediatrics), Fellowship in Neonatology (UK)',
      department: 'Pediatrics',
      designation: 'Chief of Pediatrics & Neonatal Intensive Care',
      experience: '15+ Years',
      opdTimings: 'Mon - Sat: 09:00 AM - 01:00 PM',
      fee: '₹600',
      room: 'Pediatric Care Block 3',
      image: '/doctors/dr-meenakshi.jpg',
      rating: 4.9
    }
  ];

  const specialties = [
    {
      name: 'Cardiology & Heart Care',
      icon: Heart,
      color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/50',
      description: 'Advanced Cath Lab, Angiography, 24x7 Primary Angioplasty, Heart Failure Clinic and Pacemaker Implantations.',
      procedures: ['Coronary Angiography', '24x7 Primary PCI', 'Echocardiography (2D/3D)', 'Arrhythmia Management']
    },
    {
      name: 'Neurology & Neurosurgery',
      icon: Brain,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-900/50',
      description: 'Comprehensive Stroke Unit, Brain and Spine Micro-surgeries, Epilepsy diagnosis, Neuro-rehabilitation center.',
      procedures: ['Acute Stroke Thrombectomy', 'Minimally Invasive Spine Surgery', 'EEG / EMG Labs', 'Parkinson Care']
    },
    {
      name: 'Orthopedics & Joint Care',
      icon: Bone,
      color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-900/50',
      description: 'Robotic-assisted Knee and Hip Replacement, Sports Medicine Arthroscopy, and Complex Polytrauma Management.',
      procedures: ['Robotic Knee Replacement', 'Hip Arthoplasty', 'Keyhole Arthroscopy', 'Complex Fracture Trauma']
    },
    {
      name: 'Pediatrics & Neonatology',
      icon: Baby,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900/50',
      description: 'Level-3 Neonatal ICU (NICU), Pediatric ICU (PICU), Developmental Pediatrics, and Complete Childhood Immunization.',
      procedures: ['Level-3 NICU Incubators', 'Pediatric Pulmonology', 'Newborn Screening', 'Adolescent Medicine']
    },
    {
      name: 'Emergency & Critical Care',
      icon: Activity,
      color: 'text-red-600 bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900/50',
      description: '24/7 Resuscitation & Trauma bay, Rapid Triage (Red/Yellow/Green), Advanced Multi-organ Support ICUs.',
      procedures: ['10-Min Cardiac Triage', 'Polytrauma Resuscitation', 'Advanced Invasive Ventilation', 'Dedicated Fleet Ambulance']
    },
    {
      name: 'Laboratory & Radiology PACS',
      icon: Microscope,
      color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-900/50',
      description: 'Fully automated biochemistry, pathology, 3T MRI, 128-Slice CT, and instantaneous digital reporting.',
      procedures: ['3T MRI & High-speed CT', 'Digital X-Ray / OPG', 'Automated Immunoassay', 'Real-Time Web Report Access']
    }
  ];

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingLoading(true);
    try {
      const { data } = await api.post('/appointments/public/book', {
        patientName: bookingForm.patientName,
        phone: bookingForm.phone,
        email: bookingForm.email,
        doctorName: selectedDoctor,
        department: selectedDepartment,
        appointmentDate: bookingForm.date,
        slotTime: bookingForm.slot,
        reason: bookingForm.reason
      });

      if (data.success) {
        setBookingSuccess({
          token: `#${data.data.tokenNumber}`,
          mrn: data.data.mrn,
          doctor: `${data.data.doctorName} (${data.data.specialty})`,
          date: new Date(data.data.appointmentDate).toLocaleDateString(),
          slot: data.data.slotTime,
          patientName: data.data.patientName
        });
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Unable to confirm booking. Please check your details and try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const openBookingForDoctor = (docName, dept) => {
    setSelectedDoctor(docName);
    setSelectedDepartment(dept);
    setBookingSuccess(null);
    setBookingError('');
    setShowBookingModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 selection:bg-teal-500 selection:text-white w-full overflow-x-hidden">
      
      {/* 1. TOP ANNOUNCEMENT & EMERGENCY STRIP */}
      <div className="w-full bg-slate-950 text-slate-300 text-xs py-1.5 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center space-x-2 truncate">
            <span className="flex items-center text-emerald-400 font-bold shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-1.5 shrink-0"></span>
              <span className="hidden sm:inline">NABH & NABL Accredited Center</span>
              <span className="sm:hidden">NABH & NABL Accredited</span>
            </span>
            <span className="text-slate-600 hidden md:inline">•</span>
            <span className="text-slate-400 hidden lg:inline">ISO 9001:2015</span>
            <span className="text-slate-600 hidden md:inline">•</span>
            <span className="text-teal-400 font-medium hidden md:inline truncate">Bengaluru Central Campus</span>
          </div>

          <div className="shrink-0 flex items-center">
            <a 
              href="tel:+918045678900" 
              className="flex items-center space-x-1.5 text-rose-400 font-bold hover:text-rose-300 transition text-[11px]"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="hidden sm:inline">Ambulance Hotline:</span>
              <span className="text-rose-300 font-extrabold">108</span>
              <span className="hidden lg:inline text-rose-400/80">/ +91 80 4567 8900</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR - MODERN COMFORTABLE SIZE (h-16) & FULLY RESPONSIVE */}
      <header className="w-full sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center space-x-2 sm:space-x-2.5 shrink-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-600/30 group-hover:scale-105 transition-transform shrink-0">
              <Hospital className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center space-x-1.5">
                <span className="text-base sm:text-lg md:text-xl font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  Med<span className="text-teal-600">Core</span>
                </span>
                <span className="text-[8px] sm:text-[9px] font-extrabold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 px-1.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800 whitespace-nowrap">
                  HEALTHCARE
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap hidden md:block">
                Multi-Specialty Hospital
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2 text-xs xl:text-sm font-bold text-slate-600 dark:text-slate-300">
            <a 
              href="#specialties" 
              className="px-2.5 xl:px-3 py-1.5 rounded-lg hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 transition whitespace-nowrap"
            >
              Specialties
            </a>
            <a 
              href="#doctors" 
              className="px-2.5 xl:px-3 py-1.5 rounded-lg hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 transition whitespace-nowrap"
            >
              Find Doctor
            </a>
            <a 
              href="#infrastructure" 
              className="px-2.5 xl:px-3 py-1.5 rounded-lg hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 transition whitespace-nowrap"
            >
              Facilities
            </a>
            <a 
              href="#contact" 
              className="px-2.5 xl:px-3 py-1.5 rounded-lg hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 transition whitespace-nowrap"
            >
              Contact
            </a>
            <Link
              to="/token-display"
              className="px-2.5 xl:px-3 py-1.5 rounded-lg text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition whitespace-nowrap"
            >
              Live Tokens
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 xl:space-x-2.5 shrink-0">
            {/* Emergency 24x7 Pill (Desktop XL) */}
            <a 
              href="tel:+918045678900"
              className="hidden xl:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200/90 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 font-bold text-xs whitespace-nowrap shrink-0 hover:bg-rose-100 transition shadow-xs"
              title="Immediate Trauma & Ambulance Dispatch"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              <PhoneCall className="w-3.5 h-3.5 text-rose-500" />
              <span className="whitespace-nowrap">24x7 Emergency</span>
            </a>

            {/* Patient Portal (Hidden on mobile < sm, visible on tablet & desktop) */}
            <Link
              to={isAuthenticated && user?.role === 'PATIENT' ? "/patient-portal" : "/login?type=patient"}
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs whitespace-nowrap shrink-0 transition shadow-xs"
            >
              <User className="w-3.5 h-3.5 text-teal-600" />
              <span className="whitespace-nowrap">Patient Portal</span>
            </Link>

            {/* Staff / Doctor Login or Dashboard Button */}
            {isAuthenticated ? (
              <button
                onClick={() => navigate(getRoleDefaultRoute(user?.role))}
                className="px-3 sm:px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs whitespace-nowrap shrink-0 transition shadow-md shadow-teal-600/25 flex items-center space-x-1 sm:space-x-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Workspace</span>
              </button>
            ) : (
              <Link
                to="/login?type=staff"
                className="px-3 sm:px-4 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-bold text-xs whitespace-nowrap shrink-0 transition shadow-md shadow-teal-600/25 flex items-center space-x-1 sm:space-x-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">Staff Login</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle (Screen < 1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl px-4 py-4 space-y-3 animate-in slide-in-from-top-2 shadow-xl">
            {/* Primary Action Buttons for Mobile */}
            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <Link
                to={isAuthenticated && user?.role === 'PATIENT' ? "/patient-portal" : "/login?type=patient"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-xs text-slate-800 dark:text-slate-200 hover:bg-slate-100 transition"
              >
                <User className="w-3.5 h-3.5 text-teal-600" />
                <span>Patient Portal</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSelectedDoctor('');
                  setSelectedDepartment('Cardiology');
                  setBookingSuccess(null);
                  setShowBookingModal(true);
                }}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-teal-600 text-white font-bold text-xs shadow-sm hover:bg-teal-700 transition cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book OPD</span>
              </button>
            </div>

            {/* Navigation Anchor Links */}
            <div className="space-y-1">
              <a 
                href="#specialties" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 transition"
              >
                <span>Specialties & Departments</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a 
                href="#doctors" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 transition"
              >
                <span>Find Doctor & OPD Timings</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a 
                href="#infrastructure" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 transition"
              >
                <span>Facilities & Smart Beds</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a 
                href="#contact" 
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 transition"
              >
                <span>Campus Location & 24x7 Hours</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
            </div>

            {/* Emergency Hotline Strip */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <a 
                href="tel:+918045678900" 
                className="flex items-center space-x-1.5 text-rose-600 font-bold text-xs py-1"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Emergency: 108 / +91 80 4567 8900</span>
              </a>
              {!isAuthenticated && (
                <Link 
                  to="/login?type=staff"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-1 bg-teal-600 text-white rounded-lg text-xs font-bold"
                >
                  Staff Login
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden pt-6 pb-12 sm:pt-8 sm:pb-16 lg:py-24 bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 border-b border-slate-200 dark:border-slate-800">
        {/* Subtle Decorative Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#0f766e_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.04] dark:opacity-[0.1]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-[11px] sm:text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 shrink-0" />
                <span>Modern Healthcare & Rapid Clinical Response</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 dark:text-white leading-[1.15]">
                Advanced Healthcare Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500">Modern Technology</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Experience world-class medical excellence at MedCore Hospital. 
                Combining premier specialist doctors, 24/7 Level-1 trauma resuscitation, 
                robotic surgical suites, and instantaneous OPD token bookings.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoctor('');
                    setSelectedDepartment('Cardiology');
                    setBookingSuccess(null);
                    setShowBookingModal(true);
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-xl shadow-teal-600/30 hover:shadow-teal-600/40 transition flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book OPD Appointment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#specialties"
                  className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm transition shadow-sm flex items-center justify-center space-x-2"
                >
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  <span>Explore Specialties</span>
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 sm:gap-4">
                <div className="space-y-0.5">
                  <div className="text-sm sm:text-base lg:text-lg font-black text-slate-900 dark:text-white flex items-center">
                    <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 mr-1 shrink-0" />
                    <span className="truncate">NABH Level</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 leading-tight">Highest Standard</p>
                </div>

                <div className="space-y-0.5">
                  <div className="text-sm sm:text-base lg:text-lg font-black text-slate-900 dark:text-white flex items-center">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 mr-1 shrink-0" />
                    <span className="truncate">10 Mins</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 leading-tight">Emergency Triage</p>
                </div>

                <div className="space-y-0.5">
                  <div className="text-sm sm:text-base lg:text-lg font-black text-slate-900 dark:text-white flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 mr-1 shrink-0" />
                    <span className="truncate">100% Digital</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 leading-tight">Paperless EHR</p>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative mt-4 lg:mt-0">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 group">
                <img 
                  src="/growwpark-hero.jpg?v=clean" 
                  alt="MedCore Healthcare Medical Campus"  
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/hospital-campus.jpg';
                  }}
                  className="w-full h-64 sm:h-80 md:h-96 lg:h-[430px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>

                {/* Floating Telemetry Pill 1: Live Status */}
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-white/40 dark:border-slate-800 shadow-xl flex items-center space-x-2 sm:space-x-3">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center font-bold shrink-0">
                    <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] sm:text-xs font-black text-slate-900 dark:text-white flex items-center">
                      Live Hospital Status
                      <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1.5 animate-ping"></span>
                    </span>
                    <p className="text-[9px] sm:text-[10px] text-slate-500">OPD & Trauma Center Operational</p>
                  </div>
                </div>

                {/* Floating Pill 2: Doctor Experience */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-white/40 dark:border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                      ))}
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 ml-1">4.9 / 5.0</span>
                    </div>
                    <p className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
                      "Premier cardiology & inpatient care in Bengaluru"
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-1 rounded-lg self-start sm:self-auto shrink-0">
                    25,000+ Recovered
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. QUICK STATS BANNER */}
      <section className="bg-teal-900 dark:bg-slate-900 text-white py-12 border-y border-teal-800 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-emerald-400">24/7</div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-100">Emergency & Trauma</h3>
              <p className="text-xs text-teal-200/80">Level-1 Resuscitation & Critical ICU</p>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-teal-300">50+</div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-100">Specialist Doctors</h3>
              <p className="text-xs text-teal-200/80">Senior MD, DM & MCh Faculty</p>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-cyan-300">200+</div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-100">Inpatient Beds</h3>
              <p className="text-xs text-teal-200/80">Modular ICUs & Deluxe Suites</p>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-amber-300">99.8%</div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-100">Patient Satisfaction</h3>
              <p className="text-xs text-teal-200/80">Transparent Billing & Fast Discharge</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. SPECIALTIES & DEPARTMENTS */}
      <section id="specialties" className="py-20 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-black uppercase tracking-widest text-teal-600 bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
            Centres of Clinical Excellence
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Specialized Care Across Every Medical Frontier
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Our multi-disciplinary departments combine cutting-edge therapeutic diagnostic protocols 
            with compassionate clinical attention.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {specialties.map((spec, i) => {
            const Icon = spec.icon;
            return (
              <div 
                key={i} 
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border mb-5 ${spec.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                    {spec.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                    {spec.description}
                  </p>
                  
                  {/* Procedures List */}
                  <div className="space-y-1.5 mb-6">
                    {spec.procedures.map((p, idx) => (
                      <div key={idx} className="flex items-center text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 mr-2 shrink-0" />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openBookingForDoctor('', spec.name.split('&')[0].trim())}
                  className="w-full py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300 font-bold text-xs transition border border-slate-200 dark:border-slate-700/80 flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <span>Consult Specialty</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FIND A DOCTOR & CONSULTATION TIMINGS */}
      <section id="doctors" className="py-20 bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-teal-600 bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
                Senior Medical Faculty
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-2">
                Consult With Eminent Specialists
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Direct OPD appointments, verified license credentials, and transparent consultation fees.
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedDoctor('');
                setShowBookingModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md transition self-start md:self-auto cursor-pointer"
            >
              View Full Doctor Directory
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {doctorsList.map((doc) => (
              <div 
                key={doc.id}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition duration-300 flex flex-col h-full"
              >
                <div className="relative h-48 shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img 
                    src={doc.image} 
                    alt={doc.name} 
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/doctors/dr-arvind.jpg';
                    }}
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold flex items-center space-x-1">
                    <Star className="w-3 h-3 text-amber-400 fill-current" />
                    <span>{doc.rating}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded-lg bg-teal-600 text-white text-[10px] font-bold">
                    {doc.department}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-black text-base text-slate-900 dark:text-white truncate" title={doc.name}>
                      {doc.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 mt-1 h-9 line-clamp-2 leading-snug flex items-center">
                      {doc.qualification}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 h-9 line-clamp-2 leading-snug flex items-center">
                      {doc.designation}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{doc.opdTimings}</span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-xs pt-1">
                        <span className="text-slate-500">Consultation:</span>
                        <span className="text-slate-900 dark:text-white text-sm font-black">{doc.fee}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookingForDoctor(doc.name, doc.department)}
                      className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition shadow-md shadow-teal-600/20 flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Book Consultation</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 7. INFRASTRUCTURE & SMART BEDS */}
      <section id="infrastructure" className="py-20 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-black uppercase tracking-widest text-teal-600 bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
              Hospital Infrastructure
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Modular Theatres, Automated Labs & Smart Bed Maps
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              MedCore is engineered with advanced healthcare automation. From real-time digital 
              bed tracking across General, Semi-Private, Deluxe, and ICU wards to sterile Laminar 
              Air Flow operation theatres.
            </p>

            <div className="space-y-4">
              <div className="flex items-start space-x-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center shrink-0">
                  <BedDouble className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Smart Inpatient Ward Telemetry</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Continuous bedside vitals monitoring, oxygen points, and nurse call systems.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Laminar Flow Operation Theatres (OT)</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Zero-infection air filtration for cardiac, neurosurgical, and orthopedic joint procedures.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center shrink-0">
                  <Microscope className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Bi-Plane Cath Lab & Automated Pathology</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Real-time digital coronary visualization and barcoded specimen testing.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
              <img 
                src="/hospital-campus.jpg" 
                alt="MedCore Central Medical Campus" 
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/hospital-atrium.jpg';
                }}
                className="w-full h-64 sm:h-80 lg:h-[450px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 text-white space-y-1.5 sm:space-y-2">
                <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-emerald-500/80 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-bold">
                  24/7 Infection Control Protocols
                </span>
                <h3 className="text-lg sm:text-xl font-black">Bengaluru Central Medical Hub</h3>
                <p className="text-[11px] sm:text-xs text-slate-200 line-clamp-2 sm:line-clamp-none">
                  42 Healthcare Boulevard, Koramangala. Equipped with multi-bay trauma triage and 4 dedicated cardiac ambulances.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 8. FOOTER SECTION */}
      <footer id="contact" className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            
            {/* Col 1: Hospital Identity */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                  <Hospital className="w-5 h-5" />
                </div>
                <span className="text-xl font-black text-white">
                  Med<span className="text-teal-400">Core</span> Healthcare
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                MedCore Healthcare Systems Private Limited. 
                Dedicated to clinical excellence, compassionate patient outcomes, 
                and enterprise digital healthcare governance.
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-teal-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>NABH & NABL Accredited • ABDM Compliant</span>
              </div>
            </div>

            {/* Col 2: Clinical Departments */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Clinical Centers</h4>
              <ul className="space-y-2">
                <li><a href="#specialties" className="hover:text-teal-400 transition">Cardiology & Cath Lab</a></li>
                <li><a href="#specialties" className="hover:text-teal-400 transition">Neurology & Stroke Center</a></li>
                <li><a href="#specialties" className="hover:text-teal-400 transition">Robotic Orthopedic Surgery</a></li>
                <li><a href="#specialties" className="hover:text-teal-400 transition">Level-3 Neonatal ICU (NICU)</a></li>
                <li><a href="#specialties" className="hover:text-teal-400 transition">Emergency & Resuscitation</a></li>
                <li><a href="#specialties" className="hover:text-teal-400 transition">24x7 Diagnostic Pathology</a></li>
              </ul>
            </div>

            {/* Col 3: Hours & Emergency */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Working Hours</h4>
              <div className="space-y-2 text-xs">
                <div>
                  <p className="text-slate-200 font-bold">OPD Consultations:</p>
                  <p className="text-slate-400">Mon - Sat: 08:00 AM - 08:00 PM</p>
                </div>
                <div>
                  <p className="text-slate-200 font-bold">Emergency & Trauma:</p>
                  <p className="text-rose-400 font-bold">24 Hours / 7 Days Active</p>
                </div>
                <div>
                  <p className="text-slate-200 font-bold">Pharmacy & Diagnostics:</p>
                  <p className="text-slate-400">24/7 Continuous Service</p>
                </div>
              </div>
            </div>

            {/* Col 4: Location & Contact */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Campus Contact</h4>
              <ul className="space-y-2.5">
                <li className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>42 Healthcare Boulevard, Koramangala, Bengaluru, Karnataka 560034</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>General Helpdesk: +91 80 4567 8900</span>
                </li>
                <li className="flex items-center space-x-2">
                  <PhoneCall className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-rose-400 font-bold">Trauma Line: +91 80 4567 8999</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>contact@medcore.com</span>
                </li>
              </ul>
            </div>

          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} MedCore Healthcare Systems. All rights reserved.</p>
            <div className="flex items-center space-x-6">
              <Link to="/token-display" className="hover:text-teal-400 transition">Live OPD Tokens</Link>
              <Link to="/login?type=patient" className="hover:text-teal-400 transition">Patient Portal</Link>
              <Link to="/login?type=staff" className="hover:text-teal-400 transition font-bold text-slate-400">Staff Portal Login</Link>
              <span>Security ISO 27001 Certified</span>
            </div>
          </div>
        </div>
      </footer>

      {/* 9. OPD APPOINTMENT BOOKING MODAL */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setShowBookingModal(false);
                setBookingSuccess(null);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookingSuccess ? (
              <>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Book OPD Consultation</h3>
                    <p className="text-xs text-slate-500">Instant token reservation for specialist OPD consultation</p>
                  </div>
                </div>

                {bookingError && (
                  <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                    {bookingError}
                  </div>
                )}

                <form onSubmit={handleBookingSubmit} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Select Department *
                      </label>
                      <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                      >
                        <option value="Cardiology">Cardiology</option>
                        <option value="General Medicine">General Medicine</option>
                        <option value="Orthopedics">Orthopedics</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Neurology">Neurology</option>
                        <option value="General Surgery">General Surgery</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Doctor Specialist
                      </label>
                      <select
                        value={selectedDoctor}
                        onChange={(e) => setSelectedDoctor(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                      >
                        <option value="">Any Available Senior Specialist</option>
                        {doctorsList.map(d => (
                          <option key={d.id} value={`${d.name} (${d.department})`}>
                            {d.name} - {d.department}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Patient Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={bookingForm.patientName}
                      onChange={(e) => setBookingForm({ ...bookingForm, patientName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Mobile Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98801 xxxxx"
                        value={bookingForm.phone}
                        onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={bookingForm.date}
                        onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Preferred Time Slot
                    </label>
                    <select
                      value={bookingForm.slot}
                      onChange={(e) => setBookingForm({ ...bookingForm, slot: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                    >
                      <option value="09:30 AM - 10:00 AM">Morning: 09:30 AM - 10:00 AM</option>
                      <option value="10:00 AM - 10:30 AM">Morning: 10:00 AM - 10:30 AM</option>
                      <option value="11:30 AM - 12:00 PM">Morning: 11:30 AM - 12:00 PM</option>
                      <option value="04:30 PM - 05:00 PM">Evening: 04:30 PM - 05:00 PM</option>
                      <option value="05:30 PM - 06:00 PM">Evening: 05:30 PM - 06:00 PM</option>
                    </select>
                  </div>

                  <div className="pt-2 flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setShowBookingModal(false)}
                      className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-md shadow-teal-600/30 disabled:opacity-50 cursor-pointer"
                    >
                      {bookingLoading ? 'Confirming Token...' : 'Confirm Appointment Booking'}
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
                  <p className="text-xs text-slate-500 mt-1">Your token has been registered in the Hospital OPD Queue.</p>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-left space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">OPD Token Number:</span>
                    <span className="font-mono font-black text-teal-700 dark:text-teal-300 text-base">{bookingSuccess.token}</span>
                  </div>
                  {bookingSuccess.mrn && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Assigned MRN:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{bookingSuccess.mrn}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Patient:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{bookingSuccess.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Doctor:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{bookingSuccess.doctor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">Date & Slot:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{bookingSuccess.date} • {bookingSuccess.slot}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Please arrive 15 minutes prior to your time slot and display this token at the reception desk.
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/token-display"
                    onClick={() => {
                      setShowBookingModal(false);
                      setBookingSuccess(null);
                    }}
                    className="py-2.5 rounded-xl border border-teal-600 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 font-bold text-xs flex items-center justify-center transition"
                  >
                    View Live Board
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingModal(false);
                      setBookingSuccess(null);
                    }}
                    className="py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
