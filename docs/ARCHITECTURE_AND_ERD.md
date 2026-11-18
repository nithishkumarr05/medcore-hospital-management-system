# GROWWPARK ENTERPRISE HOSPITAL MANAGEMENT SYSTEM (HMS)
## System Architecture & Database Entity Relationship Specification (ERD)

**Prepared for:** GrowwPark Technologies Private Limited  
**System:** Enterprise Multi-Specialty Web-Based Hospital Management System (HMS)  
**Baseline Standard:** GrowwPark Hospital Management Software SRS v1.0  

---

### 1. High-Level System Architecture

The GrowwPark HMS is architected on the MERN stack with Redis caching, asynchronous BullMQ job processing, and containerized deployment.

```mermaid
flowchart TD
    Client["React 19 Frontend (Vite + Tailwind CSS)"] -->|REST API Requests / JWT| Nginx["Nginx Reverse Proxy / Load Balancer"]
    Nginx -->|Port 5000 /api/v1| Express["Node.js / Express Backend"]
    
    Express --> Auth["Auth & RBAC Middleware (12 Roles)"]
    Auth --> Controllers["Modular Route Controllers"]
    
    Controllers --> Mongoose["Mongoose ODM Layer"]
    Mongoose --> MongoDB[("MongoDB Cluster (growwpark_hms)")]
    
    Controllers --> Cache["Redis Cache / Fallback Store"]
    Controllers --> Queue["BullMQ / Job Queues"]
    
    Queue --> Worker1["Appointment Reminders Worker"]
    Queue --> Worker2["Inventory Low-Stock Alert Worker"]
    Queue --> Worker3["Asynchronous PDF Report Worker"]
```

---

### 2. Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    HOSPITAL ||--o{ BRANCH : contains
    HOSPITAL ||--o{ DEPARTMENT : operates
    HOSPITAL ||--o{ WARD : houses
    WARD ||--o{ BED : contains
    HOSPITAL ||--o{ USER : employs
    
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ APPOINTMENT : attends
    PATIENT ||--o{ ENCOUNTER : undergoes
    DOCTOR ||--o{ ENCOUNTER : conducts
    
    PATIENT ||--o{ ADMISSION : admitted
    BED ||--o{ ADMISSION : allocated
    ADMISSION ||--o{ NURSING_NOTE : logs
    ADMISSION ||--o{ MEDICATION_ADMIN : tracks
    
    PATIENT ||--o{ EMERGENCY : registered
    PATIENT ||--o{ LAB_ORDER : requests
    PATIENT ||--o{ RADIOLOGY_ORDER : schedules
    
    PATIENT ||--o{ INVOICE : billed
    INVOICE ||--o{ PAYMENT : collects
    INVOICE ||--o{ REFUND : refunds
    
    MEDICINE ||--o{ BATCH : tracks
    PATIENT ||--o{ PHARMACY_DISPENSE : receives
    BATCH ||--o{ PHARMACY_DISPENSE : deducts
    
    SUPPLIER ||--o{ PURCHASE_ORDER : supplies
    INVENTORY_ITEM ||--o{ PURCHASE_ORDER : ordered
    
    PATIENT ||--o{ BLOOD_UNIT : transfused
    PATIENT ||--o{ INSURANCE_CLAIM : files
    BED ||--o{ HOUSEKEEPING_TASK : turnovers
```

---

### 3. Collection Schema Specifications

#### Identity & Hospital Masters
1. **`users`**: Stores staff and medical credentials with hashed passwords (`bcryptjs`), system role enum, phone, license numbers, and doctor consultation fees.
2. **`hospitals` & `branches`**: Multi-tenant hospital organization data, GSTIN, registrations, currency symbols, and address.
3. **`departments`**: Clinical, Diagnostic, Pharmacy, and Administrative department divisions.
4. **`wards` & `beds`**: Inpatient accommodation infrastructure with bed numbers, room numbers, real-time status (`AVAILABLE`, `OCCUPIED`, `CLEANING`, `MAINTENANCE`), daily room tariffs, and equipment capabilities (Ventilator, Oxygen, Monitors).

#### Clinical & Inpatient Records
5. **`patients` (Master Patient Index)**: Sequential unique Medical Record Number (`GP-YYYY-XXXX`), demographics, contact, emergency contact, Aadhaar/National ID, documented drug allergies, and chronic conditions.
6. **`appointments`**: Doctor schedule slots, tokens, visit reason, payment flag, and queue statuses (`SCHEDULED`, `CHECKED_IN`, `IN_CONSULTATION`, `COMPLETED`).
7. **`encounters` (OPD Consultation Desk)**: Chief complaints, vital signs, physical examination, ICD-10 provisional and final diagnoses, prescriptions, lab & radiology orders, and follow-up review dates.
8. **`emergencies`**: Casualty triage with international priority classification (`RED_RESUSCITATION`, `YELLOW_EMERGENT`, `GREEN_NON_URGENT`), arrival mode, vital signs, immediate resuscitation treatment, and disposition.
9. **`admissions` (IPD Management)**: Inpatient admission number, bed allocation, bed transfer history, nursing vitals observations, intake/output fluid records, Medication Administration Records (MAR), and discharge summary with automated final billing.

#### Diagnostics & Supply Chain
10. **`labTests` & `labOrders`**: Complete pathology catalogue, barcode tracking, specimen collection timestamps, observed analyzer parameters with reference ranges, abnormal indicators, and pathologist verification release.
11. **`radiologyOrders`**: Modality worklist (X-Ray, CT, MRI, Ultrasound), DICOM accession numbers, radiologist clinical findings, and impression.
12. **`medicines` & `batches`**: Drug formulary, brand & generic names, strength, unit, tax rate, reorder thresholds, and active batches with expiry dates, purchase costs, and selling prices.
13. **`pharmacyDispenses`**: Prescription fulfillment, batch selection, real-time stock deductions, and POS invoice generation.

#### Finance & Operations
14. **`invoices` & `payments`**: Comprehensive healthcare accounting covering OPD, IPD, Pharmacy, and Diagnostics with GST tax calculation, payment modes (Cash, UPI, Credit Card, TPA), receipt numbering, and refund vouchers.
15. **`insuranceClaims`**: Cashless hospitalization pre-authorizations, policy numbers, claim documents, query responses, and settlements.
16. **`inventoryItems` & `purchaseOrders`**: Hospital consumables, suppliers, purchase requisitions, approval workflow, and Goods Received Notes (GRN) with automated stock incrementing.
17. **`bloodUnits`**: Screened blood bags indexed by blood group (`A+`, `B+`, `O+`, `AB+`, etc.), component type (`PRBC`, `FFP`, `Platelets`), cold-chain location, and patient cross-matching.
18. **`housekeepingTasks`**: Post-discharge bed turnover sanitization tickets, priority queues, and supervisor inspection sign-offs.
19. **`auditLogs`**: Immutable log recording user mutations, timestamps, IP addresses, affected records, and action verbs.
