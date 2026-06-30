/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  User,
  UserRole,
  Issue,
  IssueCategory,
  IssueStatus,
  SeverityLevel,
  Department,
  Vote,
  VoteType,
  Comment,
  Notification,
  Badge,
  Ward
} from "../../src/types/index.js";

/**
 * Thread-safe mock database state to support full-stack MVP interactions
 * in the AI Studio environment, completely pre-seeded with realistic data.
 */
class MockDatabase {
  public users: Map<string, User> = new Map();
  public issues: Map<string, Issue> = new Map();
  public departments: Map<string, Department> = new Map();
  public votes: Map<string, Vote> = new Map();
  public comments: Map<string, Comment> = new Map();
  public notifications: Map<string, Notification> = new Map();
  public badges: Map<string, Badge> = new Map();
  public wards: Map<string, Ward> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    console.log("[MockDB] Initializing database with Indian municipal seeds...");

    // 1. Seed Wards (e.g., Koramangala Ward, Bengaluru)
    const koramangalaWard: Ward = {
      wardId: "ward-14",
      name: "Koramangala 4th Block",
      city: "Bengaluru",
      state: "Karnataka",
      boundaryGeoJson: JSON.stringify({
        type: "Polygon",
        coordinates: [
          [
            [12.9344, 77.6192],
            [12.9344, 77.6244],
            [12.9292, 77.6244],
            [12.9292, 77.6192],
            [12.9344, 77.6192]
          ]
        ]
      }),
      supervisorId: "user-supervisor-sanjay"
    };
    this.wards.set(koramangalaWard.wardId, koramangalaWard);

    const indiranagarWard: Ward = {
      wardId: "ward-80",
      name: "Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      boundaryGeoJson: JSON.stringify({}),
      supervisorId: "user-supervisor-sanjay"
    };
    this.wards.set(indiranagarWard.wardId, indiranagarWard);

    // 2. Seed Users of varying roles
    const citizen: User = {
      userId: "user-citizen-priya",
      name: "Priya Sharma",
      email: "priya@example.com",
      phone: "+919876543210",
      role: UserRole.CITIZEN,
      wardId: "ward-14",
      level: "Active Citizen",
      points: 120,
      isActive: true,
      createdAt: new Date("2026-01-15T08:00:00.000Z")
    };
    this.users.set(citizen.userId, citizen);

    const volunteer: User = {
      userId: "user-volunteer-anita",
      name: "Anita Verma",
      email: "anita@example.com",
      phone: "+919876543211",
      role: UserRole.VOLUNTEER,
      wardId: "ward-14",
      level: "Community Leader",
      points: 650,
      isActive: true,
      createdAt: new Date("2025-11-01T08:00:00.000Z")
    };
    this.users.set(volunteer.userId, volunteer);

    const officer: User = {
      userId: "user-officer-ramesh",
      name: "Ramesh Kumar",
      email: "ramesh@example.com",
      phone: "+919876543212",
      role: UserRole.OFFICER,
      wardId: "ward-14",
      level: "Government Official",
      points: 0,
      isActive: true,
      createdAt: new Date("2025-05-10T08:00:00.000Z")
    };
    this.users.set(officer.userId, officer);

    const supervisor: User = {
      userId: "user-supervisor-sanjay",
      name: "Sanjay Mehta",
      email: "sanjay@example.com",
      phone: "+919876543213",
      role: UserRole.SUPERVISOR,
      wardId: "ward-14",
      level: "Ward Commissioner",
      points: 0,
      isActive: true,
      createdAt: new Date("2024-09-01T08:00:00.000Z")
    };
    this.users.set(supervisor.userId, supervisor);

    const admin: User = {
      userId: "user-admin-it",
      name: "Platform IT Admin",
      email: "admin@communityhero.in",
      phone: "+919876543214",
      role: UserRole.ADMIN,
      wardId: null,
      level: "System Administrator",
      points: 0,
      isActive: true,
      createdAt: new Date("2024-01-01T00:00:00.000Z")
    };
    this.users.set(admin.userId, admin);

    // 3. Seed Departments
    const deptEngineering: Department = {
      deptId: "dept-bbmp-engineering",
      name: "BBMP Road Engineering",
      categoryTags: [IssueCategory.POTHOLE, IssueCategory.ROAD_OBSTRUCTION],
      wardId: "ward-14",
      headOfficerId: "user-officer-ramesh",
      slaDays: 7,
      contactEmail: "roads.bengaluru@bbmp.gov.in"
    };
    this.departments.set(deptEngineering.deptId, deptEngineering);

    const deptElectrical: Department = {
      deptId: "dept-bescom-electrical",
      name: "BESCOM Streetlight Cell",
      categoryTags: [IssueCategory.STREET_LIGHT, IssueCategory.PUBLIC_SAFETY],
      wardId: "ward-14",
      headOfficerId: "user-officer-ramesh",
      slaDays: 3,
      contactEmail: "streetlights.bescom@karnataka.gov.in"
    };
    this.departments.set(deptElectrical.deptId, deptElectrical);

    const deptHealth: Department = {
      deptId: "dept-bbmp-waste",
      name: "BBMP Waste Management",
      categoryTags: [IssueCategory.GARBAGE, IssueCategory.SEWER_OVERFLOW],
      wardId: "ward-14",
      headOfficerId: null,
      slaDays: 2,
      contactEmail: "sanitation.bbmp@gov.in"
    };
    this.departments.set(deptHealth.deptId, deptHealth);

    // 4. Seed Issues
    const potholeIssue: Issue = {
      issueId: "issue-pothole-1",
      title: "Massive pothole near Koramangala Post Office",
      description: "A huge pothole has formed in the middle of the road, causing severe bike accidents at night. Requires immediate asphalt work.",
      category: IssueCategory.POTHOLE,
      status: IssueStatus.IN_PROGRESS,
      severity: SeverityLevel.HIGH,
      priorityScore: 78.5,
      location: { lat: 12.9329, lng: 77.6212 },
      wardId: "ward-14",
      departmentId: "dept-bbmp-engineering",
      reporterId: "user-citizen-priya",
      isAnonymous: false,
      createdAt: new Date("2026-06-25T10:30:00.000Z"),
      updatedAt: new Date("2026-06-26T14:15:00.000Z"),
      resolvedAt: null,
      slaDueAt: new Date("2026-07-02T10:30:00.000Z")
    };
    this.issues.set(potholeIssue.issueId, potholeIssue);

    const streetlightIssue: Issue = {
      issueId: "issue-streetlight-2",
      title: "Broken streetlight in Indiranagar 12th Main",
      description: "Streetlights are completely dead for 3 poles in a row, making the lane pitch dark and unsafe for female commuters walking from the metro.",
      category: IssueCategory.STREET_LIGHT,
      status: IssueStatus.SUBMITTED,
      severity: SeverityLevel.MEDIUM,
      priorityScore: 42.0,
      location: { lat: 12.9302, lng: 77.6235 },
      wardId: "ward-14",
      departmentId: "dept-bescom-electrical",
      reporterId: "user-volunteer-anita",
      isAnonymous: false,
      createdAt: new Date("2026-06-28T19:00:00.000Z"),
      updatedAt: new Date("2026-06-28T19:00:00.000Z"),
      resolvedAt: null,
      slaDueAt: new Date("2026-07-01T19:00:00.000Z")
    };
    this.issues.set(streetlightIssue.issueId, streetlightIssue);

    const garbageIssue: Issue = {
      issueId: "issue-garbage-3",
      title: "Illegal garbage dumping next to Koramangala park",
      description: "People are dumping plastic sacks filled with domestic waste right beside the park entrance. Stray cows and dogs are tearing it open.",
      category: IssueCategory.GARBAGE,
      status: IssueStatus.RESOLVED,
      severity: SeverityLevel.MEDIUM,
      priorityScore: 65.0,
      location: { lat: 12.9315, lng: 77.6198 },
      wardId: "ward-14",
      departmentId: "dept-bbmp-waste",
      reporterId: "user-citizen-priya",
      isAnonymous: true,
      createdAt: new Date("2026-06-24T09:15:00.000Z"),
      updatedAt: new Date("2026-06-25T17:00:00.000Z"),
      resolvedAt: new Date("2026-06-25T17:00:00.000Z"),
      slaDueAt: new Date("2026-06-26T09:15:00.000Z")
    };
    this.issues.set(garbageIssue.issueId, garbageIssue);

    // 5. Seed Votes (Validation / upvotes)
    this.votes.set("vote-1", {
      voteId: "vote-1",
      issueId: "issue-pothole-1",
      voterId: "user-volunteer-anita",
      voteType: VoteType.UPVOTE,
      createdAt: new Date()
    });
    this.votes.set("vote-2", {
      voteId: "vote-2",
      issueId: "issue-pothole-1",
      voterId: "user-citizen-priya",
      voteType: VoteType.VALIDATE,
      createdAt: new Date()
    });

    // 6. Seed Comments
    this.comments.set("comment-1", {
      commentId: "comment-1",
      issueId: "issue-pothole-1",
      authorId: "user-volunteer-anita",
      authorName: "Anita Verma",
      authorRole: UserRole.VOLUNTEER,
      parentCommentId: null,
      body: "I verified this pothole in person yesterday. It is indeed massive and extremely dangerous for two-wheelers.",
      isOfficial: false,
      createdAt: new Date("2026-06-25T12:00:00.000Z"),
      isDeleted: false
    });

    this.comments.set("comment-2", {
      commentId: "comment-2",
      issueId: "issue-pothole-1",
      authorId: "user-officer-ramesh",
      authorName: "Ramesh Kumar (Junior Engineer)",
      authorRole: UserRole.OFFICER,
      parentCommentId: "comment-1",
      body: "Thanks for the validation Anita. I have assigned a BBMP patch crew. They will be on site with asphalt mixers on Thursday morning.",
      isOfficial: true,
      createdAt: new Date("2026-06-26T14:15:00.000Z"),
      isDeleted: false
    });

    // 7. Seed Badges
    const firstReportBadge: Badge = {
      badgeId: "badge-first-report",
      name: "First Responder",
      description: "Awarded for reporting your first hyperlocal infrastructure issue.",
      iconUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=64&h=64&q=80",
      criteriaJson: "{}",
      pointsValue: 50
    };
    this.badges.set(firstReportBadge.badgeId, firstReportBadge);

    const communityHeroBadge: Badge = {
      badgeId: "badge-community-hero",
      name: "Community Hero",
      description: "Earned by accumulating over 500 validated civic points.",
      iconUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=64&h=64&q=80",
      criteriaJson: "{}",
      pointsValue: 200
    };
    this.badges.set(communityHeroBadge.badgeId, communityHeroBadge);

    console.log("[MockDB] Database seeded successfully.");
  }
}

export const db = new MockDatabase();
