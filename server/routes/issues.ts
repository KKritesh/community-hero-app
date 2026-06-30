/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from "express";
import { db } from "../services/mockDb.js";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  Issue,
  IssueCategory,
  IssueStatus,
  SeverityLevel,
  UserRole,
  Vote,
  VoteType,
  Comment
} from "../../src/types/index.js";

const router = Router();

const getTimeSafe = (date: any): number => {
  if (!date) return 0;
  if (date instanceof Date) return date.getTime();
  return new Date(date).getTime() || 0;
};

/**
 * @route GET /api/v1/issues
 * @desc Lists all hyperlocal issues with support for filtering, paging, and searching
 */
router.get("/", (req: Request, res: Response) => {
  const { ward_id, category, status, sort, page = "1", limit = "10" } = req.query;

  let filteredIssues = Array.from(db.issues.values());

  // Apply Ward Filters
  if (ward_id) {
    filteredIssues = filteredIssues.filter(i => i.wardId === String(ward_id));
  }

  // Apply Category Filters
  if (category) {
    filteredIssues = filteredIssues.filter(i => i.category === String(category));
  }

  // Apply Status Filters
  if (status) {
    filteredIssues = filteredIssues.filter(i => i.status === String(status));
  }

  // Sorting logic (e.g., high priority first, newest first)
  if (sort === "priority") {
    filteredIssues.sort((a, b) => b.priorityScore - a.priorityScore);
  } else {
    filteredIssues.sort((a, b) => getTimeSafe(b.createdAt) - getTimeSafe(a.createdAt));
  }

  // Pagination
  const pageNum = parseInt(String(page), 10) || 1;
  const limitNum = parseInt(String(limit), 10) || 10;
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = pageNum * limitNum;

  const paginatedIssues = filteredIssues.slice(startIndex, endIndex);

  return res.status(200).json({
    total: filteredIssues.length,
    page: pageNum,
    limit: limitNum,
    data: paginatedIssues
  });
});

/**
 * @route GET /api/v1/issues/:id
 * @desc Returns full metadata and thread discussion for a specific issue
 */
router.get("/:id", (req: Request, res: Response) => {
  const issue = db.issues.get(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: "Civic issue not found" });
  }

  // Aggregate comments for this issue
  const issueComments = Array.from(db.comments.values())
    .filter(c => c.issueId === issue.issueId && !c.isDeleted)
    .sort((a, b) => getTimeSafe(a.createdAt) - getTimeSafe(b.createdAt));

  // Aggregate votes (upvotes and validations)
  const votes = Array.from(db.votes.values()).filter(v => v.issueId === issue.issueId);
  const upvotesCount = votes.filter(v => v.voteType === VoteType.UPVOTE).length;
  const validationCount = votes.filter(v => v.voteType === VoteType.VALIDATE).length;

  return res.status(200).json({
    ...issue,
    comments: issueComments,
    upvotesCount,
    validationCount,
    votesList: votes
  });
});

/**
 * @route POST /api/v1/issues
 * @desc Submits a new citizen problem report (supports categories & geolocation)
 */
router.post("/", authenticate, (req: Request, res: Response) => {
  const { title, description, category, lat, lng, isAnonymous } = req.body;

  if (!title || !description || !category || !lat || !lng) {
    return res.status(400).json({ error: "Missing required parameters for submission" });
  }

  const user = req.user!;
  const newIssueId = `issue-user-${Date.now()}`;

  // Automatically compute preliminary severity (mocked or static for now, AI-powered in Phase 10)
  const estimatedSeverity = description.toLowerCase().includes("danger") || description.toLowerCase().includes("accident")
    ? SeverityLevel.HIGH
    : SeverityLevel.MEDIUM;

  const newIssue: Issue = {
    issueId: newIssueId,
    title,
    description,
    category: category as IssueCategory,
    status: IssueStatus.SUBMITTED,
    severity: estimatedSeverity,
    priorityScore: 10.0, // Initial seed score
    location: { lat: parseFloat(lat), lng: parseFloat(lng) },
    wardId: user.wardId || "ward-14",
    departmentId: null, // Auto-routed by dispatcher in future steps
    reporterId: isAnonymous ? null : user.userId,
    isAnonymous: !!isAnonymous,
    createdAt: new Date(),
    updatedAt: new Date(),
    resolvedAt: null,
    slaDueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Default 7 Days SLA
  };

  db.issues.set(newIssueId, newIssue);

  // Award gamification points to reporter
  const dbUser = db.users.get(user.userId);
  if (dbUser) {
    dbUser.points += 10; // +10 points for submitting a report
  }

  return res.status(201).json({
    message: "Hyperlocal problem reported successfully to municipal database.",
    issue: newIssue
  });
});

/**
 * @route PATCH /api/v1/issues/:id/status
 * @desc Updates status, notes, or ETA (restricted to Municipal Officers and higher)
 */
router.patch("/:id/status", authenticate, authorize(UserRole.OFFICER), (req: Request, res: Response) => {
  const { status, note, eta } = req.body;
  const issue = db.issues.get(req.params.id);

  if (!issue) {
    return res.status(404).json({ error: "Civic issue not found" });
  }

  if (!status || !Object.values(IssueStatus).includes(status)) {
    return res.status(400).json({ error: "Invalid status value provided" });
  }

  issue.status = status as IssueStatus;
  issue.updatedAt = new Date();

  if (status === IssueStatus.RESOLVED) {
    issue.resolvedAt = new Date();
    // Award bonus points to original reporter on successful resolution
    if (issue.reporterId) {
      const reporter = db.users.get(issue.reporterId);
      if (reporter) {
        reporter.points += 20; // +20 points
      }
    }
  }

  // If a note is provided, post it as an official comment
  if (note) {
    const commentId = `comment-status-${Date.now()}`;
    const officialComment: Comment = {
      commentId,
      issueId: issue.issueId,
      authorId: req.user!.userId,
      authorName: req.user!.name,
      authorRole: req.user!.role,
      parentCommentId: null,
      body: `Status updated to ${status}. Details: ${note}${eta ? ` (Target completion: ${new Date(eta).toLocaleDateString()})` : ""}`,
      isOfficial: true,
      createdAt: new Date(),
      isDeleted: false
    };
    db.comments.set(commentId, officialComment);
  }

  return res.status(200).json({
    message: "Issue status successfully updated.",
    issue
  });
});

/**
 * @route POST /api/v1/issues/:id/vote
 * @desc Casts an upvote or a physical verification validation
 */
router.post("/:id/vote", authenticate, (req: Request, res: Response) => {
  const { vote_type } = req.body;
  const { id } = req.params;

  const issue = db.issues.get(id);
  if (!issue) {
    return res.status(404).json({ error: "Civic issue not found" });
  }

  if (!vote_type || !Object.values(VoteType).includes(vote_type)) {
    return res.status(400).json({ error: "Invalid vote type. Must be 'upvote' or 'validate'." });
  }

  const userId = req.user!.userId;

  // Check for duplicate vote
  const existingVoteKey = Array.from(db.votes.keys()).find(key => {
    const v = db.votes.get(key)!;
    return v.issueId === id && v.voterId === userId && v.voteType === vote_type;
  });

  if (existingVoteKey) {
    return res.status(400).json({ error: `You have already submitted a ${vote_type} on this issue.` });
  }

  const voteId = `vote-${Date.now()}`;
  const newVote: Vote = {
    voteId,
    issueId: id,
    voterId: userId,
    voteType: vote_type as VoteType,
    createdAt: new Date()
  };

  db.votes.set(voteId, newVote);

  // Recalculate priority score dynamically: (severityWeight x 4) + (validations x 3) + (daysPending x 3)
  const severityWeight = issue.severity === SeverityLevel.CRITICAL ? 10 : issue.severity === SeverityLevel.HIGH ? 7 : issue.severity === SeverityLevel.MEDIUM ? 4 : 2;
  const validationsCount = Array.from(db.votes.values()).filter(v => v.issueId === id).length;
  const daysPending = Math.ceil((Date.now() - getTimeSafe(issue.createdAt)) / (1000 * 60 * 60 * 24));
  
  issue.priorityScore = (severityWeight * 4) + (validationsCount * 3) + (daysPending * 3);

  // Award gamified points for contributing validation
  const dbUser = db.users.get(userId);
  if (dbUser) {
    dbUser.points += vote_type === VoteType.VALIDATE ? 10 : 5;
  }

  return res.status(200).json({
    message: "Community feedback registered successfully.",
    priorityScore: issue.priorityScore
  });
});

/**
 * @route POST /api/v1/issues/:id/comments
 * @desc Posts a comment on the active issue discussion thread
 */
router.post("/:id/comments", authenticate, (req: Request, res: Response) => {
  const { body, parent_comment_id } = req.body;
  const { id } = req.params;

  const issue = db.issues.get(id);
  if (!issue) {
    return res.status(404).json({ error: "Civic issue not found" });
  }

  if (!body || body.trim().length === 0) {
    return res.status(400).json({ error: "Comment body cannot be empty" });
  }

  const user = req.user!;
  const commentId = `comment-${Date.now()}`;

  const isOfficial = user.role === UserRole.OFFICER || user.role === UserRole.SUPERVISOR;

  const newComment: Comment = {
    commentId,
    issueId: id,
    authorId: user.userId,
    authorName: user.name,
    authorRole: user.role,
    parentCommentId: parent_comment_id || null,
    body,
    isOfficial,
    createdAt: new Date(),
    isDeleted: false
  };

  db.comments.set(commentId, newComment);

  return res.status(201).json({
    message: "Comment successfully posted.",
    comment: newComment
  });
});

export default router;
