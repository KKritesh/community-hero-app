/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * User Roles within Community Hero
 */
export enum UserRole {
  CITIZEN = "CITIZEN",
  VOLUNTEER = "VOLUNTEER",
  OFFICER = "OFFICER",
  SUPERVISOR = "SUPERVISOR",
  ADMIN = "ADMIN",
  SUPER_ADMIN = "SUPER_ADMIN"
}

/**
 * Issue Predefined Categories as defined in BRD
 */
export enum IssueCategory {
  POTHOLE = "POTHOLE",
  WATER_LEAKAGE = "WATER_LEAKAGE",
  STREET_LIGHT = "STREET_LIGHT",
  GARBAGE = "GARBAGE",
  SEWER_OVERFLOW = "SEWER_OVERFLOW",
  FALLEN_TREE = "FALLEN_TREE",
  ROAD_OBSTRUCTION = "ROAD_OBSTRUCTION",
  STRAY_ANIMAL = "STRAY_ANIMAL",
  PUBLIC_SAFETY = "PUBLIC_SAFETY",
  STORM_DRAIN = "STORM_DRAIN",
  VANDALISM = "VANDALISM",
  NOISE_POLLUTION = "NOISE_POLLUTION",
  OTHER = "OTHER"
}

/**
 * Lifecycle Status of an Issue
 */
export enum IssueStatus {
  SUBMITTED = "SUBMITTED",
  UNDER_REVIEW = "UNDER_REVIEW",
  ACKNOWLEDGED = "ACKNOWLEDGED",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED",
  REJECTED = "REJECTED"
}

/**
 * Severity Estimation Levels
 */
export enum SeverityLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

/**
 * Vote Types (Upvote for agreement, Validate for physical verification)
 */
export enum VoteType {
  UPVOTE = "upvote",
  VALIDATE = "validate"
}

/**
 * Notification Types
 */
export enum NotificationType {
  STATUS_CHANGE = "STATUS_CHANGE",
  SLA_BREACH = "SLA_BREACH",
  NEW_COMMENT = "NEW_COMMENT",
  BADGE_EARNED = "BADGE_EARNED",
  ASSIGNMENT = "ASSIGNMENT",
  WEEKLY_SUMMARY = "WEEKLY_SUMMARY",
  SYSTEM_ALERT = "SYSTEM_ALERT"
}

/**
 * Notification Delivery Channels
 */
export enum NotificationChannel {
  IN_APP = "IN_APP",
  PUSH = "PUSH",
  EMAIL = "EMAIL",
  SMS = "SMS"
}

/**
 * Location coordinate pair
 */
export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * User Entity representation
 */
export interface User {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  wardId: string | null;
  level: string; // e.g. "Newcomer", "Active Citizen"
  points: number;
  isActive: boolean;
  createdAt: Date;
}

/**
 * Issue Entity representation (Hyperlocal problem report)
 */
export interface Issue {
  issueId: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  severity: SeverityLevel;
  priorityScore: number;
  location: LatLng;
  wardId: string;
  departmentId: string | null;
  reporterId: string | null;
  isAnonymous: boolean;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
  slaDueAt: Date | null;
}

/**
 * MediaFile attached to an issue
 */
export interface MediaFile {
  mediaId: string;
  issueId: string;
  uploaderId: string;
  fileType: string; // e.g., "image/jpeg", "video/mp4"
  gcsUrl: string;
  aiAnalysisJson: string | null; // Stores image analysis, confidence, etc.
  uploadedAt: Date;
}

/**
 * Municipal/Local Department Entity
 */
export interface Department {
  deptId: string;
  name: string;
  categoryTags: IssueCategory[];
  wardId: string;
  headOfficerId: string | null;
  slaDays: number;
  contactEmail: string;
}

/**
 * Upvote/Validation Vote Entity
 */
export interface Vote {
  voteId: string;
  issueId: string;
  voterId: string;
  voteType: VoteType;
  createdAt: Date;
}

/**
 * Discussion Comment Entity
 */
export interface Comment {
  commentId: string;
  issueId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  parentCommentId: string | null;
  body: string;
  isOfficial: boolean;
  createdAt: Date;
  isDeleted: boolean;
}

/**
 * Notification Entity for communication dispatch
 */
export interface Notification {
  notifId: string;
  recipientId: string;
  type: NotificationType;
  channel: NotificationChannel;
  payloadJson: string; // Arbitrary context
  isRead: boolean;
  sentAt: Date;
}

/**
 * Gamified Achievement Badge Entity
 */
export interface Badge {
  badgeId: string;
  name: string;
  description: string;
  iconUrl: string;
  criteriaJson: string;
  pointsValue: number;
}

/**
 * AuditLog Entity for accountability trail
 */
export interface AuditLog {
  logId: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValueJson: string | null;
  newValueJson: string | null;
  ipAddress: string;
  createdAt: Date;
}

/**
 * Municipal Ward boundary and supervisor representation
 */
export interface Ward {
  wardId: string;
  name: string;
  city: string;
  state: string;
  boundaryGeoJson: string; // Geometry polygon definition
  supervisorId: string | null;
}
