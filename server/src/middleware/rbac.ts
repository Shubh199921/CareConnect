import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@careconnect/shared';

export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required for role verification',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: This resource requires one of [${allowedRoles.join(', ')}] permissions. Current role: ${req.user.role}`,
      });
    }

    next();
  };
};

export const requireAdmin = authorizeRoles('ADMIN');
export const requireDoctorOrAdmin = authorizeRoles('DOCTOR', 'ADMIN');
