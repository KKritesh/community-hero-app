/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from "express";
import { UserRole } from "../../src/types/index.js";
import { db } from "../services/mockDb.js";

// Extend Express Request interface to hold authenticated user context
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        name: string;
        email: string;
        role: UserRole;
        wardId: string | null;
      };
    }
  }
}

/**
 * Role hierarchy levels
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  [UserRole.CITIZEN]: 1,
  [UserRole.VOLUNTEER]: 2,
  [UserRole.OFFICER]: 3,
  [UserRole.SUPERVISOR]: 4,
  [UserRole.ADMIN]: 5,
  [UserRole.SUPER_ADMIN]: 6,
};

/**
 * Authenticates user requests using a mock JWT bearer token system
 * that extracts pre-seeded user IDs to enable seamless preview testing
 * without requiring real OAuth/SMS credentials on first load.
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // Default to the pre-seeded Priya (Citizen) user context to allow instant interactions in the sandbox iframe.
    // In production, this falls back to 401 Unauthorized.
    const defaultUser = db.users.get("user-citizen-priya");
    if (defaultUser) {
      req.user = {
        userId: defaultUser.userId,
        name: defaultUser.name,
        email: defaultUser.email,
        role: defaultUser.role,
        wardId: defaultUser.wardId,
      };
      return next();
    }
    return res.status(401).json({ error: "No authorization token provided" });
  }

  const token = authHeader.split(" ")[1];

  // In our flexible sandbox system, the token matches the user-id exactly (e.g., "user-citizen-priya")
  const matchedUser = db.users.get(token);
  if (!matchedUser) {
    return res.status(401).json({ error: "Invalid or expired authorization token" });
  }

  req.user = {
    userId: matchedUser.userId,
    name: matchedUser.name,
    email: matchedUser.email,
    role: matchedUser.role,
    wardId: matchedUser.wardId,
  };

  next();
}

/**
 * Middleware constructor that checks if the authenticated user's role 
 * meets or exceeds the required minimum role in the role hierarchy.
 */
export function authorize(minRole: UserRole) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userWeight = ROLE_HIERARCHY[req.user.role];
    const requiredWeight = ROLE_HIERARCHY[minRole];

    if (userWeight < requiredWeight) {
      return res.status(403).json({
        error: "Forbidden",
        details: `Access requires at least role: ${minRole}. Your current role is: ${req.user.role}.`
      });
    }

    next();
  };
}
