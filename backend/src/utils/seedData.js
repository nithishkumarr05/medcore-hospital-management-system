import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import { Hospital, Branch, Department } from '../models/Hospital.js';
import { User } from '../models/User.js';
import { Ward, Bed } from '../models/Ward.js';
import { Patient } from '../models/Patient.js';
import { Appointment } from '../models/Appointment.js';
import { Encounter } from '../models/Encounter.js';
import { Admission } from '../models/Admission.js';
import { Emergency } from '../models/Emergency.js';
import { LabTest, LabOrder, RadiologyOrder } from '../models/LabTest.js';
import { Medicine, PharmacyDispense } from '../models/Medicine.js';
import { Invoice } from '../models/Invoice.js';
import { BloodUnit } from '../models/BloodBank.js';
import { Supplier, InventoryItem, PurchaseOrder } from '../models/Inventory.js';
import { HousekeepingTask } from '../models/Housekeeping.js';
import { OTSchedule } from '../models/OperationTheatre.js';
import { Notification } from '../models/Notification.js';

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/growwpark_hms';

export const seedDatabase = async () => {
  try {
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB');

    // Clear existing records
    await mongoose.connection.dropDatabase();
    console.log('[Seed] Database cleared for fresh setup');

    // 1. Hospital Organization
    const hospital = await Hospital.create({
      name: 'GrowwPark Multi-Specialty Super Hospital',
      code: 'GPH-CENTRAL',
      email: 'contact@growwpark.com',
      phone: '+91 80 4567 8900',
      address: {
        street: '42 Healthcare Boulevard, Koramangala',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560034',
        country: 'India'
      },
      registrationNumber: 'KA-MED-2026-9988',
      gstin: '29AAACG1234D1Z5',
      currency: 'INR',
      currencySymbol: '₹'
    });

    // 2. Branch
    const branch = await Branch.create({
      hospital: hospital._id,
      name: 'GrowwPark Central Hospital Campus',
      code: 'GPH-C1',
      address: hospital.address,
      phone: hospital.phone,
      isMainBranch: true
    });

    // 3. Departments
    const deptCardio = await Department.create({
      hospital: hospital._id,
      name: 'Cardiology',
      code: 'CARD',
      type: 'CLINICAL',
      description: 'Cardiac Care & Interventional Cardiology'
    });

    const deptGeneralMed = await Department.create({
      hospital: hospital._id,
      name: 'General Medicine',
      code: 'GENMED',
      type: 'CLINICAL',
      description: 'Internal Medicine and Primary Care'
    });

    const deptOrtho = await Department.create({
      hospital: hospital._id,
      name: 'Orthopedics',
      code: 'ORTHO',
      type: 'CLINICAL',
      description: 'Bone, Joint and Trauma Surgery'
    });

    const deptRadiology = await Department.create({
      hospital: hospital._id,
      name: 'Radiology & Imaging',
      code: 'RAD',
      type: 'DIAGNOSTIC'
    });

    const deptPathology = await Department.create({
      hospital: hospital._id,
      name: 'Laboratory Medicine',
      code: 'PATH',
      type: 'DIAGNOSTIC'
    });

    const deptPharmacy = await Department.create({
      hospital: hospital._id,
      name: 'Pharmacy & Drug Store',
      code: 'PHARM',
      type: 'PHARMACY'
    });

    // 4. Users for All 12 Roles + Patient
    const defaultPassword = 'password123';

    const usersData = [
      {
        name: 'Alexander Mitchell',
        email: 'superadmin@growwpark.com',
        role: 'SUPER_ADMIN',
        hospital: hospital._id,
        phone: '+91 98801 11001'
      },
      {
        name: 'Dr. Rajeshwari Varma',
        email: 'admin@growwpark.com',
        role: 'HOSPITAL_ADMIN',
        hospital: hospital._id,
        phone: '+91 98801 11002'
      },
      {
        name: 'Sneha Patel',
        email: 'reception@growwpark.com',
        role: 'RECEPTIONIST',
        hospital: hospital._id,
        phone: '+91 98801 11003'
      },
      {
        name: 'Dr. Arvind Sharma, MD, DM',
        email: 'dr.sharma@growwpark.com',
        role: 'DOCTOR',
        hospital: hospital._id,
        department: deptCardio._id,
        specialty: 'Senior Interventional Cardiologist',
        licenseNumber: 'KMC-54321',
        consultationFee: 800,
        phone: '+91 98801 11004'
      },
      {
        name: 'Dr. Ananya Roy, MD',
        email: 'dr.ananya@growwpark.com',
        role: 'DOCTOR',
        hospital: hospital._id,
        department: deptGeneralMed._id,
        specialty: 'Internal Medicine Specialist',
        licenseNumber: 'KMC-87654',
        consultationFee: 500,
        phone: '+91 98801 11005'
      },
      {
        name: 'Sister Priya Nair',
        email: 'nurse.priya@growwpark.com',
        role: 'NURSE',
        hospital: hospital._id,
        department: deptCardio._id,
        phone: '+91 98801 11006'
      },
      {
        name: 'Vikram Joshi',
        email: 'lab.vikram@growwpark.com',
        role: 'LAB_TECHNICIAN',
        hospital: hospital._id,
        department: deptPathology._id,
        phone: '+91 98801 11007'
      },
      {
        name: 'Rahul Sen',
        email: 'rad.rahul@growwpark.com',
        role: 'RADIOLOGY_TECHNICIAN',
        hospital: hospital._id,
        department: deptRadiology._id,
        phone: '+91 98801 11008'
      },
      {
        name: 'Suresh Kumar, B.Pharm',
        email: 'pharma.suresh@growwpark.com',
        role: 'PHARMACIST',
        hospital: hospital._id,
        department: deptPharmacy._id,
        phone: '+91 98801 11009'
      },
      {
        name: 'Kavita Deshmukh',
        email: 'billing.kavita@growwpark.com',
        role: 'BILLING_CASHIER',
        hospital: hospital._id,
        phone: '+91 98801 11010'
      },
      {
        name: 'Arun Bhatia',
        email: 'insurance.arun@growwpark.com',
        role: 'INSURANCE_TPA',
        hospital: hospital._id,
        phone: '+91 98801 11011'
      },
      {
        name: 'Manish Gupta',
        email: 'store.manish@growwpark.com',
        role: 'STORE_INVENTORY',
        hospital: hospital._id,
        phone: '+91 98801 11012'
      },
      {
        name: 'Vikrant Goenka',
        email: 'mgmt.director@growwpark.com',
        role: 'MANAGEMENT',
        hospital: hospital._id,
        phone: '+91 98801 11013'
      },
      {
        name: 'Rohit K. Mehra',
        email: 'patient.rohit@growwpark.com',
        role: 'PATIENT',
        hospital: hospital._id,
        phone: '+91 98801 11014'
      }
    ];

    const users = [];
    for (const u of usersData) {
      const created = await User.create({
        ...u,
        loginId: u.email.split('@')[0],
        password: defaultPassword
      });
      users.push(created);
    }
    console.log(`[Seed] Created ${users.length} authenticated users across all 12 roles`);

    const doctorSharma = users.find(u => u.email === 'dr.sharma@growwpark.com');
    const doctorAnanya = users.find(u => u.email === 'dr.ananya@growwpark.com');
    const nursePriya = users.find(u => u.email === 'nurse.priya@growwpark.com');

    // 5. Wards & Beds
    const wardIcu = await Ward.create({
      hospital: hospital._id,
      name: 'Intensive Cardiac Care Unit (ICCU)',
      code: 'ICCU-01',
      type: 'ICU',
      floor: '2nd Floor, Wing A',
      chargePerDay: 4500
    });

    const wardGeneralMale = await Ward.create({
      hospital: hospital._id,
      name: 'Male General Ward',
      code: 'MGW-01',
      type: 'GENERAL',
      floor: '1st Floor, Wing B',
      chargePerDay: 1200
    });

    const wardDeluxe = await Ward.create({
      hospital: hospital._id,
      name: 'Deluxe Private Suite',
      code: 'DPS-01',
      type: 'PRIVATE',
      floor: '3rd Floor, Executive Wing',
      chargePerDay: 6000
    });

    const beds = [];
    for (let i = 1; i <= 6; i++) {
      beds.push(await Bed.create({
        hospital: hospital._id,
        ward: wardIcu._id,
        bedNumber: `ICCU-${String(i).padStart(2, '0')}`,
        roomNumber: 'ICU-Suite',
        status: i === 1 ? 'OCCUPIED' : 'AVAILABLE',
        features: ['Ventilator', 'Multipara Monitor', 'Central Oxygen']
      }));
    }

    for (let i = 1; i <= 8; i++) {
      beds.push(await Bed.create({
        hospital: hospital._id,
        ward: wardGeneralMale._id,
        bedNumber: `MGW-${String(i).padStart(2, '0')}`,
        roomNumber: 'Ward-101',
        status: i === 1 ? 'OCCUPIED' : i === 2 ? 'CLEANING' : 'AVAILABLE',
        features: ['Bedside Oxygen', 'IV Stand', 'Call Bell']
      }));
    }

    for (let i = 1; i <= 4; i++) {
      beds.push(await Bed.create({
        hospital: hospital._id,
        ward: wardDeluxe._id,
        bedNumber: `PVT-${String(i).padStart(2, '0')}`,
        roomNumber: `Room-30${i}`,
        status: 'AVAILABLE',
        features: ['Smart TV', 'Attendant Couch', 'Electric Adjustable Bed', 'En-suite Bathroom']
      }));
    }
    console.log(`[Seed] Created ${beds.length} beds across ICU, General, and Private Wards`);

    // 6. Master Patients
    const patient1 = await Patient.create({
      hospital: hospital._id,
      mrn: 'GP-2026-0001',
      firstName: 'Rohit',
      lastName: 'Mehra',
      dateOfBirth: new Date('1984-06-15'),
      gender: 'MALE',
      bloodGroup: 'B+',
      phone: '+91 98801 11014',
      email: 'patient.rohit@growwpark.com',
      address: {
        street: '74 Palm Grove Avenue',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038'
      },
      emergencyContact: {
        name: 'Sunita Mehra',
        relationship: 'Spouse',
        phone: '+91 98801 99991'
      },
      nationalIdType: 'AADHAAR',
      nationalIdNumber: '4455-8899-1234',
      allergies: [
        { allergen: 'Penicillin', severity: 'SEVERE', reaction: 'Anaphylaxis and Urticaria' }
      ],
      chronicConditions: ['Hypertension', 'Type 2 Diabetes']
    });

    const patient2 = await Patient.create({
      hospital: hospital._id,
      mrn: 'GP-2026-0002',
      firstName: 'Sunita',
      lastName: 'Sharma',
      dateOfBirth: new Date('1992-11-20'),
      gender: 'FEMALE',
      bloodGroup: 'O+',
      phone: '+91 98801 22334',
      email: 'sunita.sharma@example.com',
      address: {
        street: '12 Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560008'
      },
      emergencyContact: {
        name: 'Alok Sharma',
        relationship: 'Brother',
        phone: '+91 98801 88882'
      },
      nationalIdType: 'AADHAAR',
      nationalIdNumber: '9988-7766-3322',
      allergies: [],
      chronicConditions: ['Mild Asthma']
    });

    const patient3 = await Patient.create({
      hospital: hospital._id,
      mrn: 'GP-2026-0003',
      firstName: 'Dharmendra',
      lastName: 'Kulkarni',
      dateOfBirth: new Date('1961-03-10'),
      gender: 'MALE',
      bloodGroup: 'A+',
      phone: '+91 98801 33445',
      address: {
        street: '88 Jayanagar 4th Block',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560011'
      },
      emergencyContact: {
        name: 'Mahesh Kulkarni',
        relationship: 'Son',
        phone: '+91 98801 77773'
      },
      nationalIdType: 'AADHAAR',
      nationalIdNumber: '1122-3344-5566',
      allergies: [
        { allergen: 'Sulfa Drugs', severity: 'MODERATE', reaction: 'Skin Rash' }
      ],
      chronicConditions: ['Coronary Artery Disease', 'Dyslipidemia']
    });

    console.log(`[Seed] Created Master Patient Index records`);

    // 7. Today's Appointments & Queue
    const today = new Date();
    const appt1 = await Appointment.create({
      hospital: hospital._id,
      patient: patient1._id,
      doctor: doctorSharma._id,
      department: deptCardio._id,
      appointmentDate: today,
      slotTime: '10:00 AM',
      tokenNumber: 1,
      type: 'OPD',
      status: 'IN_CONSULTATION',
      reason: 'Chest discomfort and routine cardiac review',
      consultationFee: 800,
      isPaid: true
    });

    const appt2 = await Appointment.create({
      hospital: hospital._id,
      patient: patient2._id,
      doctor: doctorAnanya._id,
      department: deptGeneralMed._id,
      appointmentDate: today,
      slotTime: '10:30 AM',
      tokenNumber: 1,
      type: 'WALK_IN',
      status: 'CHECKED_IN',
      reason: 'High grade fever with persistent chills',
      consultationFee: 500,
      isPaid: true
    });

    const appt3 = await Appointment.create({
      hospital: hospital._id,
      patient: patient3._id,
      doctor: doctorSharma._id,
      department: deptCardio._id,
      appointmentDate: today,
      slotTime: '11:15 AM',
      tokenNumber: 2,
      type: 'FOLLOW_UP',
      status: 'SCHEDULED',
      reason: 'Post-angioplasty 6-month checkup',
      consultationFee: 800,
      isPaid: false
    });

    // 8. IPD Admission & Bed Allocation
    const admittedBed = beds[0]; // ICCU-01
    const admission1 = await Admission.create({
      hospital: hospital._id,
      admissionNumber: 'IPD-2026-0001',
      patient: patient3._id,
      admittingDoctor: doctorSharma._id,
      department: deptCardio._id,
      ward: wardIcu._id,
      bed: admittedBed._id,
      admissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Admitted 2 days ago
      reasonForAdmission: 'Acute Coronary Syndrome with Unstable Angina',
      provisionalDiagnosis: 'NSTEMI - Acute Coronary Syndrome',
      status: 'ADMITTED',
      nursingNotes: [
        {
          nurse: nursePriya._id,
          nurseName: 'Sister Priya Nair',
          recordedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
          vitals: {
            bloodPressureSys: 130,
            bloodPressureDia: 84,
            pulseRate: 76,
            temperatureF: 98.4,
            respiratoryRate: 18,
            spo2: 98
          },
          intakeOralMl: 500,
          intakeIvMl: 1000,
          outputUrineMl: 1200,
          notes: 'Patient resting comfortably. Chest pain subsided after sublingual nitrates. Cardiac telemetry normal sinus rhythm.',
          shift: 'MORNING'
        }
      ],
      medicationAdministrations: [
        {
          medicineName: 'Aspirin 75mg',
          dosage: '75 mg',
          route: 'ORAL',
          administeredBy: nursePriya._id,
          administeredByName: 'Sister Priya Nair',
          status: 'GIVEN'
        },
        {
          medicineName: 'Atorvastatin 40mg',
          dosage: '40 mg',
          route: 'ORAL',
          administeredBy: nursePriya._id,
          administeredByName: 'Sister Priya Nair',
          status: 'GIVEN'
        }
      ]
    });

    await Bed.findByIdAndUpdate(admittedBed._id, { currentAdmission: admission1._id, status: 'OCCUPIED' });

    // 9. Emergency Triage Cases
    await Emergency.create({
      hospital: hospital._id,
      caseNumber: 'EM-2026-0001',
      patient: patient1._id,
      attendingDoctor: doctorSharma._id,
      triagePriority: 'YELLOW_EMERGENT',
      arrivalMode: 'WALK_IN',
      chiefComplaints: 'Sudden onset palpitations with shortness of breath',
      vitals: {
        bloodPressureSys: 146,
        bloodPressureDia: 92,
        pulseRate: 112,
        temperatureF: 98.6,
        spo2: 95,
        respiratoryRate: 22
      },
      emergencyNotes: 'ECG shows sinus tachycardia. IV cannula secured in left forearm. Oxygen started at 2L/min via nasal prongs.',
      disposition: 'OBSERVATION',
      status: 'ACTIVE'
    });

    // 10. Lab Test Catalogue & Active Lab Orders
    const testCbc = await LabTest.create({
      hospital: hospital._id,
      code: 'CBC',
      name: 'Complete Blood Count with Differential',
      category: 'HEMATOLOGY',
      price: 450,
      turnaroundHours: 2,
      parameters: [
        { name: 'Hemoglobin', unit: 'g/dL', referenceRangeMale: '13.5 - 17.5', referenceRangeFemale: '12.0 - 15.5' },
        { name: 'Total WBC Count', unit: 'cells/mcL', referenceRangeGeneral: '4,000 - 11,000' },
        { name: 'Platelet Count', unit: 'lakhs/mcL', referenceRangeGeneral: '1.5 - 4.5' }
      ]
    });

    const testLipid = await LabTest.create({
      hospital: hospital._id,
      code: 'LIPID',
      name: 'Comprehensive Lipid Profile',
      category: 'BIOCHEMISTRY',
      price: 850,
      turnaroundHours: 4,
      parameters: [
        { name: 'Total Cholesterol', unit: 'mg/dL', referenceRangeGeneral: '< 200' },
        { name: 'HDL Cholesterol (Good)', unit: 'mg/dL', referenceRangeGeneral: '> 40' },
        { name: 'LDL Cholesterol (Bad)', unit: 'mg/dL', referenceRangeGeneral: '< 100' },
        { name: 'Triglycerides', unit: 'mg/dL', referenceRangeGeneral: '< 150' }
      ]
    });

    const testTropT = await LabTest.create({
      hospital: hospital._id,
      code: 'TROPT',
      name: 'Troponin-T Highly Sensitive (Cardiac Marker)',
      category: 'BIOCHEMISTRY',
      price: 1200,
      turnaroundHours: 1,
      parameters: [
        { name: 'hs-cTnT', unit: 'ng/L', referenceRangeGeneral: '< 14 ng/L' }
      ]
    });

    const labOrder1 = await LabOrder.create({
      hospital: hospital._id,
      orderNumber: 'LAB-2026-0001',
      patient: patient3._id,
      doctor: doctorSharma._id,
      barcode: 'BAR-882201',
      sampleCollectedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      overallStatus: 'VERIFIED',
      tests: [
        {
          test: testTropT._id,
          testName: 'Troponin-T Highly Sensitive',
          price: 1200,
          status: 'VERIFIED',
          results: [
            { parameterName: 'hs-cTnT', observedValue: '18.4', unit: 'ng/L', referenceRange: '< 14 ng/L', isAbnormal: true }
          ]
        },
        {
          test: testLipid._id,
          testName: 'Comprehensive Lipid Profile',
          price: 850,
          status: 'VERIFIED',
          results: [
            { parameterName: 'Total Cholesterol', observedValue: '215', unit: 'mg/dL', referenceRange: '< 200', isAbnormal: true },
            { parameterName: 'LDL Cholesterol', observedValue: '138', unit: 'mg/dL', referenceRange: '< 100', isAbnormal: true }
          ]
        }
      ]
    });

    // 11. Radiology Orders
    await RadiologyOrder.create({
      hospital: hospital._id,
      orderNumber: 'RAD-2026-0001',
      patient: patient3._id,
      doctor: doctorSharma._id,
      modality: 'X_RAY',
      studyName: 'Chest X-Ray PA View',
      clinicalIndication: 'Cardiac silhouette evaluation and cardiomegaly screening',
      scheduledDate: today,
      status: 'REPORTED',
      findings: 'Lungs are clear of infiltrates. Mild borderline cardiomegaly noted. Costophrenic angles sharp. No pleural effusion.',
      impression: 'Borderline cardiomegaly. Normal lung parenchyma.',
      dicomAccessionNumber: 'ACC-992201',
      reportedAt: today
    });

    // 12. Medicines & Pharmacy Stock
    const med1 = await Medicine.create({
      hospital: hospital._id,
      code: 'MED-001',
      brandName: 'Augmentin 625 Duo',
      genericName: 'Amoxicillin + Potassium Clavulanate',
      category: 'TABLET',
      strength: '625 mg',
      manufacturer: 'GSK Pharmaceuticals',
      reorderLevel: 25,
      unit: 'Strip of 10',
      taxPercent: 12,
      batches: [
        {
          batchNumber: 'AUG-B902',
          expiryDate: new Date('2027-10-31'),
          purchasePrice: 140,
          mrp: 210,
          sellingPrice: 195,
          quantity: 120,
          supplierName: 'Apex Pharma Distributors'
        }
      ]
    });

    const med2 = await Medicine.create({
      hospital: hospital._id,
      code: 'MED-002',
      brandName: 'Dolo 650',
      genericName: 'Paracetamol',
      category: 'TABLET',
      strength: '650 mg',
      manufacturer: 'Micro Labs Ltd',
      reorderLevel: 50,
      unit: 'Strip of 15',
      taxPercent: 12,
      batches: [
        {
          batchNumber: 'DOL-M441',
          expiryDate: new Date('2028-04-30'),
          purchasePrice: 22,
          mrp: 34,
          sellingPrice: 32,
          quantity: 450,
          supplierName: 'Apex Pharma Distributors'
        }
      ]
    });

    const med3 = await Medicine.create({
      hospital: hospital._id,
      code: 'MED-003',
      brandName: 'Atorva 40',
      genericName: 'Atorvastatin Calcium',
      category: 'TABLET',
      strength: '40 mg',
      manufacturer: 'Zydus Cadila',
      reorderLevel: 20,
      unit: 'Strip of 10',
      taxPercent: 12,
      batches: [
        {
          batchNumber: 'ATV-Z110',
          expiryDate: new Date('2027-08-31'),
          purchasePrice: 180,
          mrp: 260,
          sellingPrice: 245,
          quantity: 15, // Trigger Low Stock Alert!
          supplierName: 'MedLife Wholesale'
        }
      ]
    });

    const med4 = await Medicine.create({
      hospital: hospital._id,
      code: 'MED-004',
      brandName: 'Pantocid 40',
      genericName: 'Pantoprazole Gastro-resistant',
      category: 'TABLET',
      strength: '40 mg',
      manufacturer: 'Sun Pharma',
      reorderLevel: 30,
      unit: 'Strip of 10',
      taxPercent: 12,
      batches: [
        {
          batchNumber: 'PAN-S882',
          expiryDate: new Date('2027-12-31'),
          purchasePrice: 85,
          mrp: 145,
          sellingPrice: 135,
          quantity: 200,
          supplierName: 'MedLife Wholesale'
        }
      ]
    });

    console.log(`[Seed] Seeded pharmaceutical drugs and inventory batches`);

    // 13. Completed OPD Consultation Encounter
    await Encounter.create({
      hospital: hospital._id,
      patient: patient1._id,
      doctor: doctorSharma._id,
      appointment: appt1._id,
      encounterDate: today,
      type: 'OPD',
      chiefComplaints: [
        { complaint: 'Retrosternal discomfort after brisk walking', duration: '2 weeks' },
        { complaint: 'Mild bilateral ankle puffiness', duration: '5 days' }
      ],
      vitals: {
        bloodPressureSys: 138,
        bloodPressureDia: 86,
        pulseRate: 78,
        temperatureF: 98.4,
        respiratoryRate: 18,
        spo2: 98,
        weightKg: 78,
        heightCm: 174,
        bmi: 25.8
      },
      physicalExamination: 'S1 S2 heard normal. No murmurs. Bilateral vesicular breath sounds without rhonchi.',
      diagnoses: [
        { icd10Code: 'I20.9', description: 'Angina Pectoris, unspecified', type: 'PROVISIONAL' },
        { icd10Code: 'I10', description: 'Essential Primary Hypertension', type: 'FINAL' }
      ],
      clinicalNotes: 'Advised lifestyle modification, low sodium diet, and regular blood pressure monitoring. Continue statin therapy.',
      prescriptions: [
        {
          medicine: med3._id,
          medicineName: 'Atorva 40 (Atorvastatin 40mg)',
          dosage: '40 mg',
          frequency: '0-0-1 (Once daily at bedtime)',
          duration: '30 days',
          instructions: 'Take after dinner'
        },
        {
          medicine: med4._id,
          medicineName: 'Pantocid 40 (Pantoprazole 40mg)',
          dosage: '40 mg',
          frequency: '1-0-0 (Once daily before breakfast)',
          duration: '15 days',
          instructions: 'Take empty stomach 30 mins before food'
        }
      ],
      followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    });

    // 14. Billing Invoices & Collections
    await Invoice.create({
      hospital: hospital._id,
      invoiceNumber: 'INV-2026-0001',
      patient: patient1._id,
      type: 'OPD',
      items: [
        {
          itemType: 'CONSULTATION',
          description: 'Specialist OPD Consultation - Dr. Arvind Sharma',
          quantity: 1,
          unitPrice: 800,
          totalPrice: 800
        }
      ],
      subtotal: 800,
      totalAmount: 800,
      paidAmount: 800,
      balanceAmount: 0,
      paymentStatus: 'PAID',
      payments: [
        {
          receiptNumber: 'REC-901101',
          amount: 800,
          paymentMethod: 'UPI',
          transactionRef: 'UPI/2026/889911',
          paidAt: today,
          receivedBy: users.find(u => u.role === 'BILLING_CASHIER')._id
        }
      ]
    });

    await Invoice.create({
      hospital: hospital._id,
      invoiceNumber: 'INV-2026-0002',
      patient: patient3._id,
      type: 'LAB',
      items: [
        {
          itemType: 'LAB_TEST',
          description: 'Troponin-T Highly Sensitive (Cardiac Marker)',
          quantity: 1,
          unitPrice: 1200,
          totalPrice: 1200
        },
        {
          itemType: 'LAB_TEST',
          description: 'Comprehensive Lipid Profile',
          quantity: 1,
          unitPrice: 850,
          totalPrice: 850
        }
      ],
      subtotal: 2050,
      totalAmount: 2050,
      paidAmount: 2050,
      balanceAmount: 0,
      paymentStatus: 'PAID',
      payments: [
        {
          receiptNumber: 'REC-901102',
          amount: 2050,
          paymentMethod: 'CREDIT_CARD',
          paidAt: today,
          receivedBy: users.find(u => u.role === 'BILLING_CASHIER')._id
        }
      ]
    });

    // 15. Blood Bank Inventory
    const bloodUnits = [
      { unitNumber: 'BLD-2026-0001', donorName: 'Karthik Rao', bloodGroup: 'O+', componentType: 'PRBC', collectionDate: new Date('2026-11-01'), expiryDate: new Date('2026-12-12'), status: 'AVAILABLE' },
      { unitNumber: 'BLD-2026-0002', donorName: 'Manjula Hegde', bloodGroup: 'A+', componentType: 'WHOLE_BLOOD', collectionDate: new Date('2026-11-05'), expiryDate: new Date('2026-12-10'), status: 'AVAILABLE' },
      { unitNumber: 'BLD-2026-0003', donorName: 'David Dsouza', bloodGroup: 'B+', componentType: 'PRBC', collectionDate: new Date('2026-11-08'), expiryDate: new Date('2026-12-19'), status: 'AVAILABLE' },
      { unitNumber: 'BLD-2026-0004', donorName: 'Sameer Khan', bloodGroup: 'AB+', componentType: 'FFP', collectionDate: new Date('2026-10-20'), expiryDate: new Date('2027-10-20'), status: 'AVAILABLE' },
      { unitNumber: 'BLD-2026-0005', donorName: 'Naveen Kumar', bloodGroup: 'O-', componentType: 'PRBC', collectionDate: new Date('2026-11-10'), expiryDate: new Date('2026-12-21'), status: 'AVAILABLE' }
    ];

    for (const b of bloodUnits) {
      await BloodUnit.create({
        ...b,
        hospital: hospital._id
      });
    }

    // 16. Housekeeping & Facility Tasks
    await HousekeepingTask.create({
      hospital: hospital._id,
      title: 'Post-Discharge Bed Deep Sanitization',
      areaType: 'BED_TURNOVER',
      locationDescription: 'Male General Ward - Bed MGW-02',
      assignedTo: 'Housekeeping Team Alpha',
      priority: 'URGENT',
      status: 'IN_PROGRESS'
    });

    await HousekeepingTask.create({
      hospital: hospital._id,
      title: 'Daily ICCU Floor Mopping and HEPA Disinfection',
      areaType: 'WARD_CLEANING',
      locationDescription: 'ICCU Suite Wing A',
      assignedTo: 'Sanitation Staff Ravi',
      priority: 'ROUTINE',
      status: 'COMPLETED',
      completedAt: new Date()
    });

    // 17. Notifications
    await Notification.create({
      hospital: hospital._id,
      user: users.find(u => u.role === 'DOCTOR')._id,
      title: 'New Lab Report Released',
      message: 'Cardiac Troponin-T for Patient Dharmendra Kulkarni (GP-2026-0003) is ready for review.',
      type: 'LAB_RESULT'
    });

    await Notification.create({
      hospital: hospital._id,
      role: 'PHARMACIST',
      title: 'Low Stock Medicine Alert',
      message: 'Atorva 40mg stock is below reorder threshold (15 units remaining).',
      type: 'PHARMACY'
    });

    console.log('[Seed] ========================================================');
    console.log('[Seed] Database successfully initialized with enterprise seed data!');
    console.log('[Seed] All 12 Roles + Patient credentials generated:');
    usersData.forEach(u => console.log(`  - [${u.role.padEnd(21)}] ${u.email} / ${defaultPassword}`));
    console.log('[Seed] ========================================================');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error] Failed to populate database:', err);
    process.exit(1);
  }
};

seedDatabase();
