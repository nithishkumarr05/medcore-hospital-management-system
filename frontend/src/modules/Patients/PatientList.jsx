import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  Calendar, 
  FileText, 
  AlertTriangle, 
  Heart, 
  ChevronRight, 
  CheckCircle,
  X,
  Clock,
  ShieldAlert
} from 'lucide-react';
import api from '../../services/api';

export const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientTimeline, setPatientTimeline] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  // New Patient Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'MALE',
    bloodGroup: 'UNKNOWN',
    phone: '',
    email: '',
    nationalIdType: 'AADHAAR',
    nationalIdNumber: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    allergies: '',
    chronicConditions: ''
  });

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (bloodGroup) params.bloodGroup = bloodGroup;

      const { data } = await api.get('/patients', { params });
      if (data.success) {
        setPatients(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [bloodGroup]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPatients();
  };

  const handleOpenProfile = async (patientId) => {
    try {
      const { data } = await api.get(`/patients/${patientId}`);
      if (data.success) {
        setSelectedPatient(data.data.patient);
        setPatientTimeline(data.data.timeline);
      }
    } catch (e) {
      alert('Failed to load patient history');
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    setDuplicateWarning(null);

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      bloodGroup: formData.bloodGroup,
      phone: formData.phone,
      email: formData.email,
      nationalIdType: formData.nationalIdType,
      nationalIdNumber: formData.nationalIdNumber,
      emergencyContact: {
        name: formData.emergencyContactName,
        phone: formData.emergencyContactPhone
      },
      allergies: formData.allergies ? [{ allergen: formData.allergies, severity: 'MODERATE' }] : [],
      chronicConditions: formData.chronicConditions ? formData.chronicConditions.split(',').map(c => c.trim()) : []
    };

    try {
      const { data } = await api.post('/patients', payload);
      if (data.success) {
        setShowAddModal(false);
        fetchPatients();
        alert(`Patient registered successfully! Generated MRN: ${data.data.mrn}`);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicateWarning(err.response.data.message);
      } else {
        alert(err.response?.data?.message || 'Failed to register patient');
      }
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600 shrink-0" />
            <span className="truncate">Master Patient Index (MPI)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Enterprise longitudinal patient directory, demographics, and clinical timelines
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 transition self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Patient Registration</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:flex-1 md:max-w-md min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by MRN, Name, Phone, Aadhaar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </form>

        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto shrink-0">
          <select
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="flex-1 md:flex-initial px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none min-w-0"
          >
            <option value="">All Blood Groups</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
          <button
            onClick={fetchPatients}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Unique MRN</th>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Patient Name</th>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Age / Gender</th>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Blood Group</th>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Contact</th>
                <th className="px-4 py-3.5 xl:px-5 whitespace-nowrap">Allergies & Alerts</th>
                <th className="px-4 py-3.5 xl:px-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">Loading patients...</td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">No patient records found</td>
                </tr>
              ) : (
                patients.map((p) => {
                  const age = p.dateOfBirth ? Math.floor((new Date() - new Date(p.dateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)) : '-';
                  return (
                    <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5 xl:px-5 font-black text-teal-700 dark:text-teal-400 whitespace-nowrap">
                        {p.mrn}
                      </td>
                      <td className="px-4 py-3.5 xl:px-5">
                        <p className="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {p.firstName} {p.lastName}
                        </p>
                        <p className="text-[11px] text-slate-400 whitespace-nowrap">{p.nationalIdNumber || 'Aadhaar Verified'}</p>
                      </td>
                      <td className="px-4 py-3.5 xl:px-5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {age} yrs / {p.gender}
                      </td>
                      <td className="px-4 py-3.5 xl:px-5 whitespace-nowrap">
                        <span className="px-2.5 py-1 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-bold rounded-lg text-[11px]">
                          {p.bloodGroup}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 xl:px-5 text-slate-600 dark:text-slate-400">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">{p.phone}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[180px]">{p.email || 'No email'}</p>
                      </td>
                      <td className="px-4 py-3.5 xl:px-5 whitespace-nowrap">
                        {p.allergies && p.allergies.length > 0 ? (
                          <span className="px-2 py-1 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 rounded text-[10px] font-bold inline-flex items-center">
                            <ShieldAlert className="w-3 h-3 mr-1 shrink-0" />
                            {p.allergies[0].allergen}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">NKDA (None)</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 xl:px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenProfile(p._id)}
                          className="inline-flex items-center justify-center whitespace-nowrap px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:hover:bg-teal-900/60 dark:text-teal-300 font-bold rounded-xl transition text-[11px] shrink-0 cursor-pointer"
                        >
                          View Profile & Timeline
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Profile & Longitudinal Timeline Drawer */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                    Longitudinal Medical Record
                  </span>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">MRN: {selectedPatient.mrn}</p>
                </div>
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Patient Core Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Gender / Blood</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {selectedPatient.gender} ({selectedPatient.bloodGroup})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Phone</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedPatient.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Emergency Contact</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {selectedPatient.emergencyContact?.name || 'N/A'} ({selectedPatient.emergencyContact?.phone || '-'})
                  </span>
                </div>
              </div>

              {/* Timeline Sections */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Clinical Care Encounters & History
                </h3>

                {patientTimeline?.encounters?.length > 0 ? (
                  patientTimeline.encounters.map((enc) => (
                    <div key={enc._id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-teal-600">
                          OPD Consultation with {enc.doctor?.name}
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          {new Date(enc.encounterDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          Diagnosis: {enc.diagnoses?.map(d => `${d.icd10Code} - ${d.description}`).join(', ') || 'Under evaluation'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">{enc.clinicalNotes}</p>
                      </div>
                      {enc.prescriptions?.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                          <span className="font-bold text-slate-600 dark:text-slate-400">Prescription:</span>
                          <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-slate-700 dark:text-slate-300">
                            {enc.prescriptions.map((p, i) => (
                              <li key={i}>{p.medicineName} ({p.dosage}) - {p.frequency} for {p.duration}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No OPD encounters recorded yet.</p>
                )}

                {/* Inpatient Admissions */}
                {patientTimeline?.admissions?.length > 0 && (
                  <div className="pt-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Inpatient (IPD) History
                    </h3>
                    {patientTimeline.admissions.map(adm => (
                      <div key={adm._id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs">
                        <div className="flex justify-between items-center font-bold">
                          <span>{adm.admissionNumber} - {adm.ward?.name}</span>
                          <span className="text-teal-600">{adm.status}</span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-1">Diagnosis: {adm.provisionalDiagnosis}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal with Duplicate Check Detection */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  Patient Registration (Master Patient Index)
                </h2>
                <p className="text-xs text-slate-500">
                  Assigns sequential MRN, verifies duplicate records, logs allergies and emergency contacts.
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {duplicateWarning && (
              <div className="my-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{duplicateWarning}</span>
              </div>
            )}

            <form onSubmit={handleCreatePatient} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Gender *
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Blood Group
                  </label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium"
                  >
                    <option value="UNKNOWN">Unknown</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Primary Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98801 00000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    National ID (Aadhaar / Passport)
                  </label>
                  <input
                    type="text"
                    placeholder="xxxx-xxxx-xxxx"
                    value={formData.nationalIdNumber}
                    onChange={(e) => setFormData({ ...formData, nationalIdNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                    Emergency Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Drug / Food Allergies (e.g. Penicillin, Sulfa)
                </label>
                <input
                  type="text"
                  placeholder="None known or enter allergens"
                  value={formData.allergies}
                  onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">
                  Chronic Conditions (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Hypertension, Diabetes, Asthma"
                  value={formData.chronicConditions}
                  onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs shadow-md shadow-teal-600/30 transition"
                >
                  Save & Generate MRN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
