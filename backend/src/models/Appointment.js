import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  appointmentDate: { type: Date, required: true },
  slotTime: { type: String, required: true }, // e.g. "10:30 AM"
  tokenNumber: { type: Number, required: true },
  type: { type: String, enum: ['OPD', 'WALK_IN', 'ONLINE', 'FOLLOW_UP', 'EMERGENCY'], default: 'OPD' },
  status: { 
    type: String, 
    enum: ['SCHEDULED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
    default: 'SCHEDULED'
  },
  reason: { type: String },
  notes: { type: String },
  consultationFee: { type: Number, default: 500 },
  isPaid: { type: Boolean, default: false }
}, {
  timestamps: true
});

appointmentSchema.index({ hospital: 1, doctor: 1, appointmentDate: 1, tokenNumber: 1 });
appointmentSchema.index({ patient: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
