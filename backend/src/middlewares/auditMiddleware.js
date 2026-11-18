import { AuditLog } from '../models/AuditLog.js';

export const logAudit = (action, module) => {
  return async (req, res, next) => {
    // Preserve response json to intercept success/failure
    const originalJson = res.json;

    res.json = function (data) {
      // Fire-and-forget logging
      if (req.user) {
        AuditLog.create({
          action,
          module,
          user: req.user._id,
          userName: req.user.name,
          userRole: req.user.role,
          hospital: req.hospitalId || req.user.hospital,
          recordId: req.params.id || data?.data?._id || null,
          ipAddress: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          userAgent: req.headers['user-agent'],
          details: {
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode
          },
          status: res.statusCode < 400 ? 'SUCCESS' : 'FAILURE'
        }).catch(err => console.error('[Audit Error]', err.message));
      }

      return originalJson.call(this, data);
    };

    next();
  };
};
