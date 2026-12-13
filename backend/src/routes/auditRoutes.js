import express from 'express';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/audit-logs', authorizeRoles('SUPER_ADMIN'), async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  const logs = await AuditLog.find(query).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, count: logs.length, data: logs });
});

router.get('/notifications', async (req, res) => {
  const notifications = await Notification.find({
    $or: [
      { user: req.user._id },
      { role: req.user.role }
    ]
  }).sort({ createdAt: -1 }).limit(30);

  res.json({ success: true, count: notifications.length, data: notifications });
});

router.patch('/notifications/:id/read', async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.json({ success: true, message: 'Notification marked as read' });
});

export default router;
