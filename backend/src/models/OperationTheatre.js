import mongoose from 'mongoose';

const otScheduleSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  otRoomNumber: { type: String, required: true }, // e.g. "OT Suite 1 (Cardio-Thoracic)"
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  leadSurgeon: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  anesthetist: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assistantSurgeons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  scrubNurses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  procedureName: { type: String, required: true }, // e.g. "Laparoscopic Cholecystectomy"
  scheduledStartTime: { type: Date, required: true },
  estimatedDurationMinutes: { type: Number, default: 90 },
  actualStartTime: Date,
  actualEndTime: Date,
  anesthesiaType: { type: String, enum: ['GENERAL', 'SPINAL', 'EPIDURAL', 'LOCAL', 'SEDATION'], default: 'GENERAL' },
  preOpChecklistComplete: { type: Boolean, default: false },
  surgicalSafetyChecklistVerified: { type: Boolean, default: false },
  postOpNotes: String,
  status: { 
    type: String, 
    enum: ['SCHEDULED', 'IN_PREP', 'SURGERY_IN_PROGRESS', 'IN_PACU_RECOVERY', 'COMPLETED', 'CANCELLED'],
    default: 'SCHEDULED'
  }
}, {
  timestamps: true
});

export const OTSchedule = mongoose.model('OTSchedule', otScheduleSchema);
