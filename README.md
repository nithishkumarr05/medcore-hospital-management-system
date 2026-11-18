# GROWWPARK ENTERPRISE HOSPITAL MANAGEMENT SYSTEM (HMS)

[![MERN Stack](https://img.shields.io/badge/Stack-MongoDB%20%7C%20Express%20%7C%20React%20%7C%20Node.js-teal)](https://growwpark.com)
[![Docker](https://img.shields.io/badge/Deployment-Docker%20%26%20Nginx-blue)](https://docker.com)
[![License](https://img.shields.io/badge/License-Proprietary-red)](https://growwpark.com)

A modern, production-grade, web-based Enterprise Hospital Management System (HMS) developed for **GrowwPark Technologies Private Limited**, adhering strictly to the Software Requirements Specification (SRS) baseline.

---

## 🌟 Key Highlights & Features

- **Multi-Role Access Control (RBAC):** 12 comprehensive enterprise hospital roles + Patient Portal with secure JWT authentication and role-scoping.
- **Master Patient Index (MPI):** Automated unique Medical Record Number (`GP-YYYY-XXXX`) generation, duplicate record detection, longitudinal clinical timeline, and allergy tracking.
- **OPD & Token Queue:** Real-time doctor schedule management, token calling board, and consultation workspace with vitals, ICD-10 diagnoses, and e-prescription pads.
- **Inpatient (IPD) & Interactive Bed Map:** Visual bed status tracker (Available, Occupied, Cleaning, Maintenance), admission workflows, bed transfers, and automated discharge billing.
- **Emergency / Casualty Triage:** Manchester/ESI 3-tier triage system (RED, YELLOW, GREEN) with immediate vital tracking and disposition.
- **Nursing Station & e-MAR:** Bedside vital signs monitoring, fluid balance charting (Oral/IV Intake vs Urine Output), and Medication Administration Records (MAR).
- **Pharmacy & POS Terminal:** Formulary catalogue, batch/lot tracking, expiry alerts, low-stock notifications, and instant stock deduction POS.
- **Pathology & Radiology (RIS/PACS):** Laboratory specimen barcode tracking, analyzer result entry with abnormal flags, digital release, and imaging study reporting.
- **Billing, Accounts & TPA:** Unified accounting across all clinical departments, GST-compliant tax invoices, payment receipt vouchers, and cashless insurance pre-authorizations.
- **Operation Theatre & Blood Bank:** Surgical suite scheduling with safety checklists and cold-chain screened blood units inventory.
- **Management MIS & Export:** Dynamic dashboards with interactive charts and CSV/Excel/Print exports.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Lucide React, Recharts, React Router DOM, Axios |
| **Backend** | Node.js, Express.js (ES Modules), REST APIs (`/api/v1`), JWT, bcryptjs, Helmet, Compression |
| **Database** | MongoDB with Mongoose ODM (Indexes, Schemas, Aggregations) |
| **Caching & Queues**| Redis & BullMQ with resilient in-memory fallback |
| **DevOps** | Docker, Docker Compose, Nginx, Multi-stage builds |

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- **Node.js** (v18+) and **npm**
- **MongoDB** running locally on `localhost:27017` (or Docker)

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed     # Populates database with all 12 roles, beds, medicines, and sample records
npm start        # Launches API server at http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Launches React interface at http://localhost:5173
```

### 4. Running Backend Tests
```bash
cd backend
npm test         # Executes automated API & transaction test suite
```

### 5. Running with Docker Compose
```bash
docker-compose up --build
```

---

## 🔐 Default Demo Accounts (Password: `password123`)

| Role | Email |
|---|---|
| **Super Admin** | `superadmin@growwpark.com` |
| **Hospital Admin** | `admin@growwpark.com` |
| **Doctor (Cardiology)** | `dr.sharma@growwpark.com` |
| **Doctor (Gen Med)** | `dr.ananya@growwpark.com` |
| **Receptionist** | `reception@growwpark.com` |
| **Nurse** | `nurse.priya@growwpark.com` |
| **Lab Technician** | `lab.vikram@growwpark.com` |
| **Radiology Technician** | `rad.rahul@growwpark.com` |
| **Pharmacist** | `pharma.suresh@growwpark.com` |
| **Billing Cashier** | `billing.kavita@growwpark.com` |
| **Insurance / TPA** | `insurance.arun@growwpark.com` |
| **Store & Inventory** | `store.manish@growwpark.com` |
| **Management** | `mgmt.director@growwpark.com` |
| **Patient Portal** | `patient.rohit@growwpark.com` |

*Note: Use the "Role Persona Switcher" in the top navigation bar to switch between roles instantly during demonstration.*

---

## 📚 Technical Documentation Links
- [System Architecture & ERD Diagram](docs/ARCHITECTURE_AND_ERD.md)
- [User & Administrator Manual](docs/USER_AND_ADMIN_MANUAL.md)
- [Requirements Specification PDF](docs/GrowwPark_Hospital_Management_Software_Requirements.pdf)
- [Development Traceability Matrix](DEVELOPMENT_STATUS.md)
