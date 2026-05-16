import { now } from './helpers';

export const SEED = {
  users: [
    { id: "u1", name: "Alex Rivera", email: "alex@co.io", role: "admin", avatar: "AR", color: "#6366f1" },
    { id: "u2", name: "Sam Chen",   email: "sam@co.io",  role: "member", avatar: "SC", color: "#06b6d4" },
    { id: "u3", name: "Jordan Lee", email: "j@co.io",    role: "member", avatar: "JL", color: "#f59e0b" },
    { id: "u4", name: "Maya Patel", email: "m@co.io",    role: "member", avatar: "MP", color: "#10b981" },
  ],
  projects: [
    { id: "p1", name: "Phoenix Redesign", description: "Full product redesign", color: "#6366f1", ownerId: "u1", members: ["u1","u2","u3"], createdAt: now() },
    { id: "p2", name: "API v3 Migration", description: "Backend modernization", color: "#06b6d4", ownerId: "u1", members: ["u1","u3","u4"], createdAt: now() },
    { id: "p3", name: "Mobile Launch",    description: "iOS & Android release",  color: "#10b981", ownerId: "u2", members: ["u2","u4"],       createdAt: now() },
  ],
  tasks: [
    { id: "t1", title: "Wireframe dashboard",     desc: "Create wireframes for new dash",  projectId: "p1", assigneeId: "u2", status: "in-progress", priority: "high",   due: "2025-07-01", createdBy: "u1", createdAt: now(), comments: [] },
    { id: "t2", title: "Design system tokens",    desc: "Define colors, spacing, type",    projectId: "p1", assigneeId: "u3", status: "todo",        priority: "medium", due: "2025-06-20", createdBy: "u1", createdAt: now(), comments: [] },
    { id: "t3", title: "Auth endpoints",          desc: "JWT & refresh token logic",       projectId: "p2", assigneeId: "u4", status: "done",        priority: "high",   due: "2025-05-30", createdBy: "u1", createdAt: now(), comments: [] },
    { id: "t4", title: "Rate limiting",           desc: "Implement API rate limits",       projectId: "p2", assigneeId: "u3", status: "in-progress", priority: "medium", due: "2025-06-15", createdBy: "u1", createdAt: now(), comments: [] },
    { id: "t5", title: "Push notifications",      desc: "FCM integration",                 projectId: "p3", assigneeId: "u2", status: "todo",        priority: "low",    due: "2025-07-10", createdBy: "u2", createdAt: now(), comments: [] },
    { id: "t6", title: "App Store submission",    desc: "Prepare for review",              projectId: "p3", assigneeId: "u4", status: "todo",        priority: "high",   due: "2025-06-05", createdBy: "u2", createdAt: now(), comments: [] },
    { id: "t7", title: "Component library",       desc: "Build reusable components",       projectId: "p1", assigneeId: "u1", status: "in-progress", priority: "high",   due: "2025-06-25", createdBy: "u1", createdAt: now(), comments: [] },
    { id: "t8", title: "Database migrations",     desc: "Schema updates for v3",           projectId: "p2", assigneeId: "u1", status: "todo",        priority: "high",   due: "2025-06-10", createdBy: "u1", createdAt: now(), comments: [] },
  ],
};
