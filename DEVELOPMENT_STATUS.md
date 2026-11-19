# GROWWPARK ENTERPRISE HOSPITAL MANAGEMENT SYSTEM (HMS)
## Development Status & Traceability Matrix

**Project:** GrowwPark Enterprise Hospital Management System  
**Organization:** GrowwPark Technologies Private Limited  
**Stack:** MERN (MongoDB, Express, React, Node.js) + Redis/BullMQ, Tailwind CSS, Vite, Docker  
**Status:** Completed & Production Ready  
**Last Updated:** 2026-11-19  

---

### 1. Implementation Phases & Completion Status

| Phase | Description | Scope | Status |
|---|---|---|---|
| **Phase 1: Foundation** | Express architecture, MongoDB schemas with indexes, RBAC (12 roles + patient), Auth with JWT/bcrypt, Hospital setup, User & Department management | System Core | 🟢 COMPLETED |
| **Phase 2: Patient & OPD** | Master Patient Index (MRN), Registration with duplicate warning, Doctor schedules, Appointments & Token Queues, Doctor Consultation Desk, e-Prescriptions | Clinical / OPD | 🟢 COMPLETED |
| **Phase 3: Hospital Operations** | IPD Admission, Interactive Bed Map & Bed Transfer, Nursing station (Vitals/MAR/Handover), Emergency / Casualty Triage (Red/Yellow/Green) | Inpatient Care | 🟢 COMPLETED |
| **Phase 4: Diagnostics** | Laboratory (Catalogue, Sample collection, Barcodes, Result Entry, Verification), Radiology / PACS workflow with DICOM accession | Diagnostics | 🟢 COMPLETED |
| **Phase 5: Pharmacy & Inventory** | Medicine master, Batch & Expiry tracking, Low-stock alerts, Dispensing POS terminal, Suppliers, Purchase Requisitions, PO, GRN | Supply Chain | 🟢 COMPLETED |
| **Phase 6: Financial Management** | Billing (OPD/IPD/Pharmacy/Lab), Invoices, Receipts, Advance deposits, GST Tax calculation, Insurance / TPA pre-auth & claims, Reports | Finance | 🟢 COMPLETED |
| **Phase 7: Advanced Enterprise Modules** | Operation Theatre (OT), Blood Bank, Housekeeping / Bed Turnover Sanitation, Patient Portal, Immutable Audit Trail | Enterprise | 🟢 COMPLETED |
| **Phase 8: Production Readiness** | Automated API tests, Build validation, Docker & Docker Compose, UAT & User Manuals, Architecture & ERD specs | DevOps & QA | 🟢 COMPLETED |
| **Phase 9: Role Authentication Overhaul** | Complete removal of UI role switcher; dedicated database-driven account login with unique Login IDs; automatic role dashboard redirection; zero-scrolling UI | Security & UI | 🟢 COMPLETED |

---

### 2. User Roles & Dedicated Account Credentials (12 Roles + Patient)

All users authenticate with their unique **Login ID** (or Email) and **Password**. Roles are retrieved strictly from MongoDB upon password validation:

| Role | Login ID | Email Address | Assigned Landing Dashboard |
|---|---|---|---|
| **Super Admin** | `superadmin` | `superadmin@growwpark.com` | Super Admin Dashboard (`/dashboard`) |
| **Hospital Admin** | `admin` | `admin@growwpark.com` | Hospital Admin Dashboard (`/dashboard`) |
| **Receptionist** | `reception` | `reception@growwpark.com` | Reception Queue (`/appointments`) |
| **Doctor / Consultant** | `dr.sharma` | `dr.sharma@growwpark.com` | Clinical Workspace (`/consultation`) |
| **Doctor (Internal Med)** | `dr.ananya` | `dr.ananya@growwpark.com` | Clinical Workspace (`/consultation`) |
| **Nurse / Ward Care** | `nurse.priya` | `nurse.priya@growwpark.com` | Nursing Station (`/nursing`) |
| **Lab Technician** | `lab.vikram` | `lab.vikram@growwpark.com` | Laboratory LIS (`/laboratory`) |
| **Radiology Tech** | `rad.rahul` | `rad.rahul@growwpark.com` | Radiology PACS (`/radiology`) |
| **Pharmacist** | `pharma.suresh` | `pharma.suresh@growwpark.com` | Pharmacy POS (`/pharmacy`) |
| **Billing Cashier** | `billing.kavita` | `billing.kavita@growwpark.com` | Billing & Cashier (`/billing`) |
| **Insurance / TPA** | `insurance.arun` | `insurance.arun@growwpark.com` | Claims & TPA (`/insurance`) |
| **Store / Inventory** | `store.manish` | `store.manish@growwpark.com` | Inventory Store (`/inventory`) |
| **Executive Management** | `mgmt.director` | `mgmt.director@growwpark.com` | MIS & Analytics (`/reports`) |
| **Patient Portal** | `patient.rohit` | `patient.rohit@growwpark.com` | Patient Self-Service (`/patient-portal`) |

*Default password for seeded accounts:* `password123`

---

### 3. All 18 Functional Modules Implemented

1. **Hospital & Organization Master**: Multi-branch support, clinical departments, specialties, ward tariffs, bed inventories, and working hours.
2. **Patient Management (MPI)**: Unique MRN assignment, duplicate warning check, demographic recording, allergy tracking, chronic condition logs, and longitudinal timelines.
3. **Appointments & Token Queue**: Online/offline booking, token calling board, status workflow (Scheduled, Checked In, In Consultation, Completed).
4. **OPD Doctor Consultation**: Chief complaints, vital signs recording, physical examinations, ICD-10 diagnostic codes, e-prescription pad, and follow-up review.
5. **Emergency / Casualty**: 3-tier triage intake (RED, YELLOW, GREEN), resuscitation vitals, immediate treatments, and patient dispositions.
6. **Inpatient (IPD) & Bed Map**: Real-time graphical SVG bed map, admissions, room tariffs, transfers, and discharge clearing.
7. **Nursing Station**: Bedside vitals, Nursing Notes, Medication Administration Records (MAR), and nurse shift handover logs.
8. **Operation Theatre (OT)**: Surgical suite scheduling, pre-op checklist, surgical team assignments, and post-op pacu tracking.
9. **Laboratory (LIS)**: Lab orders, specimen collection, barcode tracking, analyzer test entry, normal range comparison, pathologist verification.
10. **Radiology & PACS**: Modality worklist (X-Ray, CT, MRI, Ultrasound), technician imaging workflow, radiologist reporting, and DICOM accession.
11. **Pharmacy POS & Stock**: Real-time dispensing from e-prescriptions, inventory deduction, batch & expiry monitoring, and stock alerts.
12. **Blood Bank**: Donor logs, cross-matching, blood component inventory (PRBC, FFP, Platelets), and transfusion records.
13. **Billing, Invoicing & Cashier**: Consolidated invoices, advance deposit management, payment receipts, GST calculation, discounts, and refunds.
14. **Insurance & TPA Claims**: Insurer policies, pre-authorization forms, claim submissions, document attachments, and cashless settlements.
15. **Store & Inventory**: Item master, reorder levels, vendor management, Purchase Requisitions, PO generation, and Goods Received Notes (GRN).
16. **Housekeeping & Infection Control**: Bed turnover tracking, cleaning requests, terminal disinfection, and sanitized release.
17. **Management Reports & MIS**: Daily census, bed occupancy %, revenue by department, doctor clinical metrics, and disease trends.
18. **Patient Portal**: Mobile-responsive patient dashboard for appointments, digital prescriptions, lab reports, and billing receipts.
