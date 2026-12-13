import mongoose from 'mongoose';

const housekeepingTaskSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed' },
  title: { type: String, required: true },
  areaType: { type: String, enum: ['BED_TURNOVER', 'WARD_CLEANING', 'OT_DEEP_CLEAN', 'BIO_WASTE', 'MAINTENANCE_REPAIR'], default: 'BED_TURNOVER' },
  locationDescription: { type: String, required: true }, // e.g. "Bed ICU-02 after patient discharge"
  assignedTo: { type: String },
  priority: { type: String, enum: ['ROUTINE', 'URGENT', 'STAT'], default: 'ROUTINE' },
  status: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'INSPECTED'], default: 'PENDING' },
  scheduledTime: { type: Date, default: Date.now },
  completedAt: Date,
  inspectionNotes: String
}, {
  timestamps: true
});

export const HousekeepingTask = mongoose.model('HousekeepingTask', housekeepingTaskSchema);
