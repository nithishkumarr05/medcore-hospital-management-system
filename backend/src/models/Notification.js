import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: { type: String },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['APPOINTMENT', 'EMERGENCY', 'LAB_RESULT', 'PHARMACY', 'INVENTORY', 'BILLING', 'SYSTEM'],
    default: 'SYSTEM'
  },
  read: { type: Boolean, default: false },
  link: { type: String }
}, {
  timestamps: true
});

notificationSchema.index({ user: 1, read: 1 });
notificationSchema.index({ hospital: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
