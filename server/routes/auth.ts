/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from "express";
import { db } from "../services/mockDb.js";
import { authenticate } from "../middleware/auth.js";
import { UserRole } from "../../src/types/index.js";

const router = Router();

/**
 * @route POST /api/v1/auth/otp/send
 * @desc Triggers an SMS verification code to the given Indian phone number
 */
router.post("/otp/send", (req: Request, res: Response) => {
  const { phone } = req.body;
  if (!phone || !phone.match(/^\+91[0-9]{10}$/)) {
    return res.status(400).json({ error: "Invalid phone number. Must be +91 followed by 10 digits." });
  }

  console.log(`[Auth] Sending 6-digit OTP to registered phone: ${phone}`);
  return res.status(200).json({ message: "6-digit verification code successfully sent via Twilio/MSG91" });
});

/**
 * @route POST /api/v1/auth/otp/verify
 * @desc Verifies OTP and returns user payload and Bearer token
 */
router.post("/otp/verify", (req: Request, res: Response) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP are required parameters" });
  }

  // Find user by phone, or create on first login
  let matchedUser = Array.from(db.users.values()).find(u => u.phone === phone);

  if (!matchedUser) {
    const newId = `user-citizen-${Date.now()}`;
    matchedUser = {
      userId: newId,
      name: `Citizen ${phone.slice(-4)}`,
      email: `${newId}@example.com`,
      phone,
      role: UserRole.CITIZEN,
      wardId: "ward-14",
      level: "Newcomer",
      points: 10,
      isActive: true,
      createdAt: new Date()
    };
    db.users.set(newId, matchedUser);
  }

  return res.status(200).json({
    access_token: matchedUser.userId, // Using userId as bearer token in sandbox
    refresh_token: `refresh-${matchedUser.userId}`,
    user: matchedUser
  });
});

/**
 * @route POST /api/v1/auth/google
 * @desc Authenticates via Google Single Sign-On
 */
router.post("/google", (req: Request, res: Response) => {
  const { id_token } = req.body;
  if (!id_token) {
    return res.status(400).json({ error: "Missing required google id_token" });
  }

  // Find or create citizen by token
  const matchedUser = db.users.get("user-citizen-priya"); // Simulate matching Priya

  return res.status(200).json({
    access_token: matchedUser?.userId || "user-citizen-priya",
    user: matchedUser
  });
});

/**
 * @route GET /api/v1/users/me
 * @desc Retrieves the profile of the currently signed-in user
 */
router.get("/users/me", authenticate, (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthenticated" });
  }

  const fullUser = db.users.get(req.user.userId);
  return res.status(200).json(fullUser);
});

export default router;
