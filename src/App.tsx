/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Shield, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Plus, 
  Send, 
  MessageSquare, 
  ThumbsUp, 
  UserCheck, 
  Building2, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  Award,
  LogOut,
  Sliders,
  X
} from "lucide-react";
import { UserRole, IssueCategory, IssueStatus, SeverityLevel } from "./types/index.js";

// Google Maps Integration Config
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";
const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY";

export default function App() {
  // Authentication & RBAC Switcher State
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.CITIZEN);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Platform State
  const [issues, setIssues] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    totalUsers: 0,
    totalIssues: 0,
    totalWards: 0,
    totalDepartments: 0,
    wards: [],
    departments: []
  });

  // UI Selection State
  const [selectedIssueId, setSelectedIssueId] = useState<string>("issue-pothole-1");
  const [selectedIssueDetail, setSelectedIssueDetail] = useState<any>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  // New Issue Form State
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState<IssueCategory>(IssueCategory.POTHOLE);
  const [newLat, setNewLat] = useState("12.9329");
  const [newLng, setNewLng] = useState("77.6212");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Discussion Form State
  const [commentBody, setCommentBody] = useState("");
  const [statusUpdate, setStatusUpdate] = useState<IssueStatus | "">("");
  const [statusNote, setStatusNote] = useState("");

  // Fetch API Summary and Seed Data
  const fetchSummaryAndIssues = async () => {
    try {
      // Fetch General DB Summary & Seeds
      const summaryRes = await fetch("/api/v1/summary");
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setSummary(summaryData);
      }

      // Fetch Paginated Issues
      const issuesRes = await fetch("/api/v1/issues");
      if (issuesRes.ok) {
        const issuesData = await issuesRes.json();
        setIssues(issuesData.data);
      }
    } catch (e) {
      console.error("Failed to fetch from backend API. Falling back to local/static state.", e);
    }
  };

  // Fetch full detail for the selected issue
  const fetchIssueDetail = async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/v1/issues/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedIssueDetail(data);
      }
    } catch (e) {
      console.error("Failed to fetch issue details", e);
    }
  };

  // Sync state on mount and role changes
  useEffect(() => {
    fetchSummaryAndIssues();
  }, []);

  useEffect(() => {
    fetchIssueDetail(selectedIssueId);
  }, [selectedIssueId, issues]);

  // Synchronize persona context when switcher triggers
  useEffect(() => {
    // Lookup matching user in seeded database
    const mappedUserMap: Record<UserRole, string> = {
      [UserRole.CITIZEN]: "user-citizen-priya",
      [UserRole.VOLUNTEER]: "user-volunteer-anita",
      [UserRole.OFFICER]: "user-officer-ramesh",
      [UserRole.SUPERVISOR]: "user-supervisor-sanjay",
      [UserRole.ADMIN]: "user-admin-it",
      [UserRole.SUPER_ADMIN]: "user-admin-it"
    };

    const targetUserId = mappedUserMap[currentRole];
    const fetchUserMe = async () => {
      try {
        const res = await fetch("/api/v1/users/me", {
          headers: {
            "Authorization": `Bearer ${targetUserId}`
          }
        });
        if (res.ok) {
          const userData = await res.json();
          setCurrentUser(userData);
        }
      } catch (e) {
        console.error("Error setting active role context", e);
      }
    };
    fetchUserMe();
  }, [currentRole]);

  // Handle reporting a new issue
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDescription) return;

    setIsSubmitting(true);
    const mappedUserMap: Record<UserRole, string> = {
      [UserRole.CITIZEN]: "user-citizen-priya",
      [UserRole.VOLUNTEER]: "user-volunteer-anita",
      [UserRole.OFFICER]: "user-officer-ramesh",
      [UserRole.SUPERVISOR]: "user-supervisor-sanjay",
      [UserRole.ADMIN]: "user-admin-it",
      [UserRole.SUPER_ADMIN]: "user-admin-it"
    };
    const activeToken = mappedUserMap[currentRole];

    try {
      const res = await fetch("/api/v1/issues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
          category: newCategory,
          lat: parseFloat(newLat),
          lng: parseFloat(newLng),
          isAnonymous
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Clear Form & Close
        setNewTitle("");
        setNewDescription("");
        setIsReportOpen(false);
        // Refresh items
        await fetchSummaryAndIssues();
        setSelectedIssueId(data.issue.issueId);
      }
    } catch (err) {
      console.error("Error submitting issue", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle adding comments
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim() || !selectedIssueId) return;

    const mappedUserMap: Record<UserRole, string> = {
      [UserRole.CITIZEN]: "user-citizen-priya",
      [UserRole.VOLUNTEER]: "user-volunteer-anita",
      [UserRole.OFFICER]: "user-officer-ramesh",
      [UserRole.SUPERVISOR]: "user-supervisor-sanjay",
      [UserRole.ADMIN]: "user-admin-it",
      [UserRole.SUPER_ADMIN]: "user-admin-it"
    };
    const activeToken = mappedUserMap[currentRole];

    try {
      const res = await fetch(`/api/v1/issues/${selectedIssueId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          body: commentBody
        })
      });

      if (res.ok) {
        setCommentBody("");
        await fetchIssueDetail(selectedIssueId);
      }
    } catch (err) {
      console.error("Error posting comment", err);
    }
  };

  // Handle status update (Officer Only)
  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusUpdate || !selectedIssueId) return;

    const mappedUserMap: Record<UserRole, string> = {
      [UserRole.CITIZEN]: "user-citizen-priya",
      [UserRole.VOLUNTEER]: "user-volunteer-anita",
      [UserRole.OFFICER]: "user-officer-ramesh",
      [UserRole.SUPERVISOR]: "user-supervisor-sanjay",
      [UserRole.ADMIN]: "user-admin-it",
      [UserRole.SUPER_ADMIN]: "user-admin-it"
    };
    const activeToken = mappedUserMap[currentRole];

    try {
      const res = await fetch(`/api/v1/issues/${selectedIssueId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          status: statusUpdate,
          note: statusNote || `Status changed to ${statusUpdate}`,
        })
      });

      if (res.ok) {
        setStatusUpdate("");
        setStatusNote("");
        await fetchSummaryAndIssues();
      }
    } catch (err) {
      console.error("Error updating status", err);
    }
  };

  // Handle voting (Upvote / Validate)
  const handleVote = async (type: "upvote" | "validate") => {
    if (!selectedIssueId) return;

    const mappedUserMap: Record<UserRole, string> = {
      [UserRole.CITIZEN]: "user-citizen-priya",
      [UserRole.VOLUNTEER]: "user-volunteer-anita",
      [UserRole.OFFICER]: "user-officer-ramesh",
      [UserRole.SUPERVISOR]: "user-supervisor-sanjay",
      [UserRole.ADMIN]: "user-admin-it",
      [UserRole.SUPER_ADMIN]: "user-admin-it"
    };
    const activeToken = mappedUserMap[currentRole];

    try {
      const res = await fetch(`/api/v1/issues/${selectedIssueId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          vote_type: type
        })
      });

      if (res.ok) {
        await fetchIssueDetail(selectedIssueId);
        await fetchSummaryAndIssues();
      } else {
        const data = await res.json();
        alert(data.error || "Vote registration failed.");
      }
    } catch (err) {
      console.error("Error voting", err);
    }
  };

  // UI helpers for formatting
  const getStatusBadgeClass = (status: IssueStatus) => {
    switch (status) {
      case IssueStatus.SUBMITTED:
        return "bg-blue-50 text-blue-700 border-blue-200";
      case IssueStatus.UNDER_REVIEW:
        return "bg-purple-50 text-purple-700 border-purple-200";
      case IssueStatus.ACKNOWLEDGED:
        return "bg-teal-50 text-teal-700 border-teal-200";
      case IssueStatus.IN_PROGRESS:
        return "bg-amber-50 text-amber-700 border-amber-200";
      case IssueStatus.RESOLVED:
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case IssueStatus.CLOSED:
        return "bg-slate-100 text-slate-700 border-slate-300";
      case IssueStatus.REJECTED:
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700";
    }
  };

  const getSeverityBadgeClass = (severity: SeverityLevel) => {
    switch (severity) {
      case SeverityLevel.CRITICAL:
        return "bg-red-100 text-red-800 font-bold";
      case SeverityLevel.HIGH:
        return "bg-orange-100 text-orange-800";
      case SeverityLevel.MEDIUM:
        return "bg-yellow-100 text-yellow-800";
      case SeverityLevel.LOW:
        return "bg-green-100 text-green-800";
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesCategory = !filterCategory || issue.category === filterCategory;
    const matchesStatus = !filterStatus || issue.status === filterStatus;
    return matchesCategory && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased">
      {/* 1. TOP HEADER BRAND & PERSONA CONTROLLER */}
      <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 sm:px-8 shrink-0 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
            C
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base flex items-center gap-2">
              Community Hero
              <span className="text-[9px] bg-blue-50 text-blue-700 font-extrabold px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-wider">
                Phase 0
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-bold tracking-wider uppercase hidden sm:block">
              Project Initialization & Civic Engine
            </p>
          </div>
        </div>

        {/* Integration, simulation and pipeline controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 pl-2 pr-0.5 hidden md:inline-flex items-center gap-1">
              <Sliders className="w-3 h-3" /> Simulation Role:
            </span>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value as UserRole)}
              className="bg-white text-[11px] font-bold text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-2xs focus:outline-hidden focus:ring-1 focus:ring-blue-500"
            >
              <option value={UserRole.CITIZEN}>Citizen (Priya)</option>
              <option value={UserRole.VOLUNTEER}>Volunteer (Anita)</option>
              <option value={UserRole.OFFICER}>Officer (Ramesh)</option>
              <option value={UserRole.SUPERVISOR}>Supervisor (Sanjay)</option>
              <option value={UserRole.ADMIN}>Platform Admin</option>
            </select>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-150 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[9px] font-extrabold text-green-700 uppercase tracking-wider hidden xs:inline">Civic Response Active</span>
            <span className="text-[9px] font-extrabold text-green-700 uppercase tracking-wider xs:hidden">Live</span>
          </div>
        </div>
      </header>

      {/* Split layout: Sidebar + Scrollable workspace container */}
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        
        {/* 2. THEME-COMPLIANT CIVIC SIDEBAR (Left Column) */}
        <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white p-6 flex flex-col gap-6 shrink-0 overflow-y-auto">
          <nav className="flex flex-col gap-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-wider">Civic Navigation</div>
            <div className="flex items-center gap-3 px-3 py-2.5 bg-blue-50 text-blue-700 rounded-lg font-bold text-xs">
              <MapPin className="w-4 h-4 text-blue-600" />
              Interactive Ward Map
            </div>
            <div className="flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg font-semibold text-xs cursor-pointer transition-colors duration-150">
              <AlertTriangle className="w-4 h-4 text-slate-400" />
              Community Issues
            </div>
            <div className="flex items-center gap-3 px-3 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg font-semibold text-xs cursor-pointer transition-colors duration-150">
              <Award className="w-4 h-4 text-slate-400" />
              Volunteer Leaderboard
            </div>
          </nav>

          <div className="flex flex-col gap-3.5 border-t border-slate-100 pt-4 mt-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ward Status</div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center text-[10px] mb-1">
                  <span className="text-slate-500 font-medium">Ward SLA Performance</span>
                  <span className="font-mono font-bold text-blue-600">94.2%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[94.2%] rounded-full"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center text-[10px] mb-1">
                  <span className="text-slate-500 font-medium">Volunteer Engagement</span>
                  <span className="font-mono font-bold text-green-600 font-extrabold">Active</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-[85%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 mt-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Community Spotlight</div>
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3.5 font-sans text-xs text-slate-700 space-y-2 leading-relaxed">
              <div className="flex items-center gap-1.5 font-bold text-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Hero of the Month
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Anita G. from Ward 14 validated 14 garbage disposal reports, speeding up municipal resolution times by 40%!
              </p>
            </div>
          </div>
        </aside>

        {/* 3. MAIN WORKSPACE CONTENT WINDOW */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
          
          {/* Active Simulation Persona Alert Card */}
          {currentUser && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition-all duration-150">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-black text-sm shadow-2xs">
                  {currentUser.name.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base">{currentUser.name}</h4>
                    <span className="text-[10px] bg-slate-50 text-slate-600 font-bold px-2 py-0.5 rounded border border-slate-200 uppercase">
                      {currentUser.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {currentUser.phone || currentUser.email} • Level: {currentUser.level}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                <div className="text-left md:text-right">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Gamified Balance</p>
                  <div className="flex items-center gap-1 text-slate-900">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span className="font-extrabold text-xs sm:text-sm">{currentUser.points} Civic Points</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsReportOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Report Issue
                </button>
              </div>
            </div>
          )}

          {/* City Stats Summary Widgets */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Reports</p>
                <h3 className="text-lg font-black text-slate-900">{summary.totalIssues || issues.length}</h3>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active SLA Breach</p>
                <h3 className="text-lg font-black text-slate-900">0</h3>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Resolved Rate</p>
                <h3 className="text-lg font-black text-slate-900">33.3%</h3>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center space-x-3.5">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">BBMP Departments</p>
                <h3 className="text-lg font-black text-slate-900">{summary.totalDepartments || 3}</h3>
              </div>
            </div>
          </div>

          {/* Civic Workspace Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT: ISSUES LIST & FILTER SECTION (Lg: 5/12) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              
              {/* Filters bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center justify-between">
                  <span>Filter Civic Reports</span>
                  {(filterCategory || filterStatus) && (
                    <button 
                      onClick={() => { setFilterCategory(""); setFilterStatus(""); }}
                      className="text-[10px] text-blue-600 font-extrabold hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-slate-50 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-hidden"
                  >
                    <option value="">All Categories</option>
                    {Object.values(IssueCategory).map(cat => (
                      <option key={cat} value={cat}>{cat.replace("_", " ")}</option>
                    ))}
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-slate-50 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-hidden"
                  >
                    <option value="">All Statuses</option>
                    {Object.values(IssueStatus).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* List of Incidents */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                  <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">Seeded Civic Incidents</h3>
                  <span className="text-[10px] bg-slate-200 text-slate-800 font-extrabold px-2 py-0.5 rounded-md">
                    {filteredIssues.length} found
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                  {filteredIssues.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="text-xs font-medium">No complaints match filters.</p>
                    </div>
                  ) : (
                    filteredIssues.map((issue) => (
                      <button
                        key={issue.issueId}
                        onClick={() => setSelectedIssueId(issue.issueId)}
                        className={`w-full text-left p-4 hover:bg-slate-50/50 transition-colors duration-150 flex items-start gap-3 border-l-4 cursor-pointer ${
                          selectedIssueId === issue.issueId ? "bg-blue-50/30 border-blue-600" : "border-transparent"
                        }`}
                      >
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-700 shrink-0">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-wider">
                              {issue.category.replace("_", " ")}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400 font-mono">
                              {new Date(issue.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-xs truncate">{issue.title}</h4>
                          <p className="text-[11px] text-slate-500 truncate mb-2">{issue.description}</p>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[9px] font-bold border px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${getStatusBadgeClass(issue.status)}`}>
                              {issue.status}
                            </span>
                            <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded-sm">
                              Score: {issue.priorityScore.toFixed(0)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 self-center shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: MAP STAGE & DETAIL WORKBENCH (Lg: 7/12) */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              
              {/* Google Maps Viewport with Modernized Border/Shadow Frame */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden h-[280px] relative">
                {!hasValidKey ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-900 text-white text-center">
                    <div className="p-3 bg-blue-600/15 rounded-full text-blue-400 mb-3.5 animate-pulse">
                      <MapPin className="w-8 h-8" />
                    </div>
                    <h3 className="text-sm font-bold mb-1">Google Maps SDK Inactive</h3>
                    <p className="text-[11px] text-slate-400 max-w-sm mb-4 leading-relaxed">
                      A valid <strong>GOOGLE_MAPS_PLATFORM_KEY</strong> is required to render advanced markers, ward boundaries, and hotspot heatmaps.
                    </p>
                    <div className="bg-slate-800 text-[10px] px-3.5 py-2 rounded-lg text-slate-300 font-mono text-left max-w-xs">
                      Configure secret: <span className="text-blue-400 font-bold">GOOGLE_MAPS_PLATFORM_KEY</span> under ⚙️ Settings → Secrets.
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                    <p className="text-slate-500 text-xs font-medium">Loading Live Interactive Ward Boundary Map...</p>
                  </div>
                )}
              </div>

              {/* DETAIL COMPLAINT PANEL */}
              {selectedIssueDetail ? (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  
                  {/* Detail Header */}
                  <div className="p-6 border-b border-slate-200">
                    <div className="flex flex-wrap gap-2 items-center justify-between mb-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-bold border px-2.5 py-1 rounded-sm uppercase tracking-wider ${getStatusBadgeClass(selectedIssueDetail.status)}`}>
                          {selectedIssueDetail.status}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm ${getSeverityBadgeClass(selectedIssueDetail.severity)}`}>
                          Severity: {selectedIssueDetail.severity}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono font-bold">
                        ID: {selectedIssueDetail.issueId}
                      </div>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 mb-2">
                      {selectedIssueDetail.title}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {selectedIssueDetail.description}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 bg-slate-50 p-4 rounded-lg border border-slate-150">
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Category</span>
                        <p className="text-xs font-bold text-slate-700 capitalize mt-0.5">
                          {selectedIssueDetail.category.replace("_", " ")}
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Reported On</span>
                        <p className="text-xs font-bold text-slate-700 mt-0.5">
                          {new Date(selectedIssueDetail.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Dynamic Priority</span>
                        <p className="text-xs font-bold text-slate-700 flex items-center gap-1 mt-0.5">
                          <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                          {selectedIssueDetail.priorityScore.toFixed(1)} Points
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* COMMUNITY VALUATION ACTIONS */}
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <span className="block text-base font-black text-slate-900">
                          {selectedIssueDetail.upvotesCount || 0}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Upvotes</span>
                      </div>
                      <div className="w-px h-6 bg-slate-300"></div>
                      <div className="text-center">
                        <span className="block text-base font-black text-slate-900">
                          {selectedIssueDetail.validationCount || 0}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Validations</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleVote("upvote")}
                        className="bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-[11px] px-3.5 py-2 rounded-lg shadow-2xs transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-slate-500" /> Upvote
                      </button>
                      {currentRole === UserRole.VOLUNTEER && (
                        <button 
                          onClick={() => handleVote("validate")}
                          className="bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 font-bold text-[11px] px-3.5 py-2 rounded-lg shadow-2xs transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-blue-600" /> Physical Validate
                        </button>
                      )}
                    </div>
                  </div>

                  {/* OFFICER ACTIONS FORM */}
                  {currentRole === UserRole.OFFICER && (
                    <div className="p-5 bg-slate-50 border-b border-slate-200">
                      <h3 className="font-bold text-[10px] text-slate-500 uppercase tracking-wider mb-2.5">
                        Officer Actions Panel
                      </h3>
                      <form onSubmit={handleStatusUpdate} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-4">
                          <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Set New Status</label>
                          <select
                            required
                            value={statusUpdate}
                            onChange={(e) => setStatusUpdate(e.target.value as IssueStatus)}
                            className="w-full bg-white text-xs font-semibold px-2.5 py-2 rounded-lg border border-slate-200"
                          >
                            <option value="">Choose Status...</option>
                            <option value={IssueStatus.UNDER_REVIEW}>Under Review</option>
                            <option value={IssueStatus.ACKNOWLEDGED}>Acknowledged</option>
                            <option value={IssueStatus.IN_PROGRESS}>In Progress</option>
                            <option value={IssueStatus.RESOLVED}>Resolved</option>
                            <option value={IssueStatus.CLOSED}>Closed</option>
                            <option value={IssueStatus.REJECTED}>Rejected</option>
                          </select>
                        </div>
                        <div className="sm:col-span-6">
                          <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">Status Note / Field Note</label>
                          <input
                            required
                            type="text"
                            value={statusNote}
                            onChange={(e) => setStatusNote(e.target.value)}
                            placeholder="Crew has been dispatched..."
                            className="w-full bg-white text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-hidden"
                          />
                        </div>
                        <button 
                          type="submit"
                          className="sm:col-span-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg transition-colors duration-150 cursor-pointer h-9"
                        >
                          Apply
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Discussions & Comment Thread */}
                  <div className="p-6 space-y-5">
                    <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-slate-500" /> 
                      Municipal Discussion Thread
                    </h3>

                    <div className="space-y-3.5">
                      {selectedIssueDetail.comments && selectedIssueDetail.comments.length > 0 ? (
                        selectedIssueDetail.comments.map((comm: any) => (
                          <div 
                            key={comm.commentId} 
                            className={`p-4 rounded-xl border ${
                              comm.isOfficial 
                                ? "bg-amber-50/40 border-amber-200" 
                                : "bg-slate-50 border-slate-150"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-slate-900">{comm.authorName}</span>
                                <span className="text-[9px] bg-slate-200/60 text-slate-700 px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider">
                                  {comm.authorRole}
                                </span>
                                {comm.isOfficial && (
                                  <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-sm font-extrabold uppercase tracking-wider">
                                    Official
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {comm.body}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic text-center py-4">No comments posted yet. Start the discussion below!</p>
                      )}
                    </div>

                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={commentBody}
                        onChange={(e) => setCommentBody(e.target.value)}
                        placeholder="Type standard supplementary comment or query..."
                        className="flex-1 bg-slate-50 text-xs px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all duration-150"
                      />
                      <button 
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs p-2.5 rounded-lg shadow-sm transition-colors duration-150 cursor-pointer shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 shadow-2xs text-xs">
                  Select an issue from the list to view community upvotes and municipal comments.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Slide Over Modal Drawer */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            <div onClick={() => setIsReportOpen(false)} className="absolute inset-0 bg-slate-500 bg-opacity-40 transition-opacity"></div>

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-md">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl">
                  <div className="bg-slate-50 px-6 py-5 border-b border-slate-150 flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider" id="slide-over-title">
                        File Civic Complaint
                      </h2>
                    </div>
                    <button onClick={() => setIsReportOpen(false)} className="rounded-md text-slate-400 hover:text-slate-500 focus:outline-hidden cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleReportSubmit} className="flex-1 flex flex-col justify-between p-6 space-y-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issue Title</label>
                        <input
                          required
                          type="text"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Broken street light at 4th Block main road"
                          className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                        <select
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value as IssueCategory)}
                          className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-hidden"
                        >
                          {Object.values(IssueCategory).map(cat => (
                            <option key={cat} value={cat}>{cat.replace("_", " ")}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Detailed Description</label>
                        <textarea
                          required
                          rows={4}
                          value={newDescription}
                          onChange={(e) => setNewDescription(e.target.value)}
                          placeholder="Provide details on size, danger level, exact landmarks..."
                          className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Latitude</label>
                          <input
                            required
                            type="text"
                            value={newLat}
                            onChange={(e) => setNewLat(e.target.value)}
                            className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Longitude</label>
                          <input
                            required
                            type="text"
                            value={newLng}
                            onChange={(e) => setNewLng(e.target.value)}
                            className="w-full bg-slate-50 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200"
                          />
                        </div>
                      </div>

                      <div className="flex items-center space-x-2.5 pt-2">
                        <input
                          type="checkbox"
                          id="anonymous"
                          checked={isAnonymous}
                          onChange={(e) => setIsAnonymous(e.target.checked)}
                          className="w-4 h-4 rounded-sm border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <label htmlFor="anonymous" className="text-xs font-semibold text-slate-600 cursor-pointer">
                          Publish as Anonymous Reporter
                        </label>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-150 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsReportOpen(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
                      >
                        {isSubmitting ? "Submitting..." : "Publish Incident"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER METADATA BAR */}
      <footer className="h-10 bg-white border-t border-slate-200 px-6 sm:px-8 flex items-center justify-between text-[10px] text-slate-500 shrink-0 font-mono">
        <div className="flex gap-4 sm:gap-6">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> master branch</span>
          <span className="hidden sm:inline">Node: v20.10.0</span>
          <span className="hidden md:inline">PostGIS: active</span>
        </div>
        <div className="flex gap-4">
          <span className="text-blue-600 font-bold tracking-tight">COMMUNITY_HERO_ROOT</span>
          <span className="opacity-60 uppercase hidden sm:inline">Architecture: Scalable Monorepo</span>
        </div>
      </footer>
    </div>
  );
}
