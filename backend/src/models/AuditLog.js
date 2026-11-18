import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  module: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String },
  userRole: { type: String },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  recordId: { type: String },
  ipAddress: { type: String },
  userAgent: { type: String },
  details: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, enum: ['SUCCESS', 'FAILURE', 'WARNING'], default: 'SUCCESS' }
}, {
  timestamps: true
});

auditLogSchema.index({ hospital: 1, createdAt: -1 });
auditLogSchema.index({ user: 1 });
auditLogSchema.index({ module: 1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
