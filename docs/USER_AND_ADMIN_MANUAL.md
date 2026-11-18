# GROWWPARK ENTERPRISE HOSPITAL MANAGEMENT SYSTEM (HMS)
## User & Administrator Operating Manual

---

### 1. Default System Accounts for All 12 Roles + Patient
All accounts are initialized with password: `password123`

| Role | Name | Email | Default Dashboard |
|---|---|---|---|
| **Super Admin** | Alexander Mitchell | `superadmin@growwpark.com` | `/dashboard` |
| **Hospital Admin** | Dr. Rajeshwari Varma | `admin@growwpark.com` | `/dashboard` |
| **Receptionist** | Sneha Patel | `reception@growwpark.com` | `/appointments` |
| **Doctor (Cardiology)** | Dr. Arvind Sharma | `dr.sharma@growwpark.com` | `/consultation` |
| **Doctor (Gen Med)** | Dr. Ananya Roy | `dr.ananya@growwpark.com` | `/consultation` |
| **Nurse** | Sister Priya Nair | `nurse.priya@growwpark.com` | `/nursing` |
| **Lab Technician** | Vikram Joshi | `lab.vikram@growwpark.com` | `/laboratory` |
| **Radiology Technician**| Rahul Sen | `rad.rahul@growwpark.com` | `/radiology` |
| **Pharmacist** | Suresh Kumar | `pharma.suresh@growwpark.com` | `/pharmacy` |
| **Billing Cashier** | Kavita Deshmukh | `billing.kavita@growwpark.com` | `/billing` |
| **Insurance / TPA** | Arun Bhatia | `insurance.arun@growwpark.com` | `/insurance` |
| **Store & Inventory** | Manish Gupta | `store.manish@growwpark.com` | `/inventory` |
| **Management / Exec** | Vikrant Goenka | `mgmt.director@growwpark.com` | `/reports` |
| **Patient Portal** | Rohit Mehra | `patient.rohit@growwpark.com` | `/patient-portal` |

*Tip for Reviewers: The top navigation bar includes an instant "Role Persona Switcher" dropdown to seamlessly test permissions and access for all 12 roles without logging out!*

---

### 2. Core Clinical & Operational Workflows

#### A. Patient Registration & Outpatient (OPD) Flow
1. **Reception Desk:**
   - Navigate to **Patient Registry** (`/patients`) → Click **+ New Patient Registration**.
   - Enter First Name, Last Name, Date of Birth, Gender, Mobile Number, Aadhaar number, Emergency Contact, and known Allergies.
   - Click **Save & Generate MRN**. The system automatically performs a duplicate search and assigns a unique Medical Record Number (e.g. `GP-2026-0004`).
2. **Booking & Queue:**
   - Navigate to **Appointments & Queue** (`/appointments`) → Click **Book Appointment**.
   - Select Patient, Doctor, Date, and Time Slot. The system calculates the next sequential token number for that doctor.
   - When the patient arrives at the hospital, click **Check In**. The Live Calling Board reflects their position in queue.
3. **Doctor Consultation Desk:**
   - Doctor opens **OPD Consultation** (`/consultation`).
   - The active patient's demographics, allergies, and chronic conditions load automatically in the banner.
   - Enter Vitals (BP, Pulse, Temperature, SpO2, Weight).
   - Document Chief Complaints, Physical Examination findings, ICD-10 Code and Diagnosis.
   - In the **e-Prescription Pad**, add drugs, dosage, frequency, duration, and instructions.
   - Schedule Follow-Up and click **Finalize & Sign Consultation**.

#### B. Inpatient (IPD) Admission & Bed Management
1. **Admission:**
   - Navigate to **IPD & Bed Map** (`/ipd`).
   - The interactive bed map displays all wards and beds color-coded (Green for Available, Teal for Occupied, Amber for Cleaning).
   - Click on any **Available Bed** → Fill in the Admitting Doctor, Reason for Admission, and Provisional Diagnosis → Click **Confirm IPD Admission**.
   - The bed status updates instantly to **Occupied** and assigns the patient.
2. **Nursing Care & MAR:**
   - Nurse navigates to **Nursing Station** (`/nursing`).
   - Select the admitted bed/patient.
   - Chart Bedside Vitals and Fluid Intake/Output (Oral ml, IV ml, Urine output).
   - In the **e-MAR** panel, enter drug administration and click **Record Dose Administered**.
3. **Discharge & Final Bill:**
   - In **IPD & Bed Map**, click on the occupied bed → Click **Discharge & Bill**.
   - Enter hospital course summary, discharge condition (Stable/LAMA), and follow-up advice.
   - Click **Generate Final Bill & Discharge**.
   - The system calculates the exact number of days stayed, computes room rent + daily nursing fees, marks the bed as **Cleaning**, and immediately creates an invoice in the Billing module.

#### C. Emergency & Casualty Triage
1. Navigate to **Emergency / Triage** (`/emergency`).
2. Click **Intake Emergency Case**.
3. Select Patient, Arrival Mode (Ambulance, Walk-in, Police), and assign Manchester Triage Priority:
   - **RED (Priority 1):** Resuscitation / Immediate life threatening.
   - **YELLOW (Priority 2):** Emergent / Urgent care within 15-30 mins.
   - **GREEN (Priority 3):** Non-urgent / Stable ambulatory care.
4. Chart immediate vital signs and emergency treatments administered.
5. Set disposition (Observation, Transfer to IPD, Discharge).

#### D. Diagnostics: Pathology & Radiology
1. **Laboratory Workflow (`/laboratory`):**
   - Laboratory orders placed by doctors appear in the **Worklist**.
   - Technician clicks **Collect Sample** → System assigns specimen timestamp and generates a barcode number.
   - Technician clicks **Enter Results** to record measured analyzer parameters.
   - Pathologist reviews abnormal flags and clicks **Pathologist Verification & Digital Release**. The report becomes immediately accessible in the longitudinal record and Patient Portal.
2. **Radiology Workflow (`/radiology`):**
   - Study worklist displays modality orders (X-Ray, CT, MRI, Ultrasound).
   - Radiologist reviews DICOM accession numbers, writes findings & impressions, and clicks **Save & Release Radiology Report**.

#### E. Pharmacy POS Dispensing
1. Navigate to **Pharmacy POS** (`/pharmacy`).
2. Search medicine formulary by brand or generic name.
3. Review active batch numbers, expiry dates, and real-time stock levels.
4. Click **+ Dispense** on the selected batch to add units to the POS terminal.
5. Review subtotal, 12% GST calculation, and click **Complete Sale & Deduct Stock**. The batch stock level decrements immediately, and an automated pharmacy receipt invoice is generated.

#### F. Billing & Accounts
1. Navigate to **Billing & Cashier** (`/billing`).
2. View real-time invoices across OPD consultations, IPD stays, Pharmacy sales, and Diagnostics.
3. Click **Collect Payment** on any invoice with an outstanding balance.
4. Enter amount paid, select payment method (UPI, Cash, Credit Card, TPA), and submit.
5. Click **Print Bill** to display and print a GST-compliant hospital tax invoice.
