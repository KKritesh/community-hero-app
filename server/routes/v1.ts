/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from "express";
import authRouter from "./auth.js";
import issuesRouter from "./issues.js";
import { db } from "../services/mockDb.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Mount auth and user routers
router.use("/auth", authRouter);
router.use("/issues", issuesRouter);

// Profile endpoint directly on /api/v1/users/me as expected by the frontend
router.get("/users/me", authenticate, (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthenticated" });
  }

  const fullUser = db.users.get(req.user.userId);
  return res.status(200).json(fullUser);
});

// Service Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// Seed data summary endpoint for convenient frontend lookup
router.get("/summary", (req, res) => {
  res.status(200).json({
    totalUsers: db.users.size,
    totalIssues: db.issues.size,
    totalWards: db.wards.size,
    totalDepartments: db.departments.size,
    wards: Array.from(db.wards.values()),
    departments: Array.from(db.departments.values()),
    badges: Array.from(db.badges.values())
  });
});

export default router;
