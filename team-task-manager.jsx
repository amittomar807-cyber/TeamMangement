import { useState, useEffect, useRef, useCallback } from "react";

// ─── Utility helpers ────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();
const fmt = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const isOverdue = (due) => due && new Date(due) < new Date();
const daysLeft = (due) => {
  if (!due) return null;
  const diff = new Date(due) - new Date();
  return Math.ceil(diff / 86400000);
};

// ─── Seed data ───────────────────────────────────────────────────────────────
const SEED = {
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

// ─── CSS ─────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --bg1: #111118;
    --bg2: #16161f;
    --bg3: #1d1d28;
    --bg4: #252535;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.12);
    --text: #f0f0f8;
    --text2: #8888aa;
    --text3: #555570;
    --accent: #7c6af7;
    --accent2: #9d8fff;
    --cyan: #22d3ee;
    --green: #10b981;
    --amber: #f59e0b;
    --red: #f43f5e;
    --font: 'DM Sans', sans-serif;
    --mono: 'DM Mono', monospace;
    --r: 10px;
    --r2: 14px;
    --r3: 20px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
    --shadow2: 0 8px 48px rgba(0,0,0,0.6);
    --glow: 0 0 0 1px rgba(124,106,247,0.3), 0 4px 24px rgba(124,106,247,0.15);
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font); font-size: 14px; line-height: 1.5; -webkit-font-smoothing: antialiased; }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--bg4); border-radius: 99px; }

  /* ── Layout ── */
  .app { display: grid; grid-template-columns: 240px 1fr; grid-template-rows: 52px 1fr; min-height: 100vh; }
  .topbar { grid-column: 1/-1; display: flex; align-items: center; padding: 0 20px 0 0; border-bottom: 1px solid var(--border); background: var(--bg1); gap: 12px; position: sticky; top: 0; z-index: 100; }
  .sidebar { grid-row: 2; background: var(--bg1); border-right: 1px solid var(--border); padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; position: sticky; top: 52px; height: calc(100vh - 52px); }
  .main { grid-row: 2; overflow-y: auto; min-height: 0; }
  .page { padding: 28px 32px; max-width: 1200px; }

  /* ── Logo ── */
  .logo { width: 240px; padding: 0 20px; border-right: 1px solid var(--border); height: 100%; display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; flex-shrink: 0; }
  .logo-icon { width: 28px; height: 28px; background: linear-gradient(135deg, var(--accent) 0%, var(--cyan) 100%); border-radius: 7px; display: grid; place-items: center; font-size: 13px; }

  /* ── Topbar ── */
  .tb-search { flex: 1; max-width: 360px; position: relative; }
  .tb-search input { width: 100%; background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r); padding: 7px 12px 7px 34px; color: var(--text); font-family: var(--font); font-size: 13px; outline: none; transition: border-color .2s, box-shadow .2s; }
  .tb-search input:focus { border-color: var(--accent); box-shadow: var(--glow); }
  .tb-search .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--text3); font-size: 15px; pointer-events: none; }
  .tb-right { margin-left: auto; display: flex; align-items: center; gap: 8px; }
  .notif-btn { position: relative; width: 34px; height: 34px; background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r); display: grid; place-items: center; cursor: pointer; color: var(--text2); font-size: 16px; transition: all .2s; }
  .notif-btn:hover { border-color: var(--border2); color: var(--text); }
  .notif-dot { position: absolute; top: 7px; right: 7px; width: 6px; height: 6px; background: var(--accent); border-radius: 50%; }

  /* ── Sidebar nav ── */
  .nav-label { font-size: 11px; font-weight: 500; color: var(--text3); letter-spacing: .08em; text-transform: uppercase; padding: 10px 10px 4px; }
  .nav-item { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px; cursor: pointer; color: var(--text2); font-size: 13px; font-weight: 400; transition: all .18s; user-select: none; position: relative; }
  .nav-item:hover { background: var(--bg2); color: var(--text); }
  .nav-item.active { background: rgba(124,106,247,0.15); color: var(--accent2); font-weight: 500; }
  .nav-item.active::before { content: ''; position: absolute; left: 0; top: 20%; bottom: 20%; width: 2px; background: var(--accent); border-radius: 99px; }
  .nav-item i { font-size: 16px; width: 18px; }
  .nav-badge { margin-left: auto; background: var(--bg3); border-radius: 99px; font-size: 11px; padding: 1px 7px; color: var(--text2); }
  .nav-item.active .nav-badge { background: rgba(124,106,247,0.2); color: var(--accent2); }
  .project-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .sidebar-divider { height: 1px; background: var(--border); margin: 8px 4px; }
  .sidebar-bottom { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border); }

  /* ── Avatar ── */
  .avatar { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 600; flex-shrink: 0; }
  .avatar.lg { width: 38px; height: 38px; font-size: 14px; }
  .avatar.xl { width: 44px; height: 44px; font-size: 16px; border: 2px solid var(--border2); }
  .avatar-stack { display: flex; }
  .avatar-stack .avatar { margin-left: -8px; border: 2px solid var(--bg1); }
  .avatar-stack .avatar:first-child { margin-left: 0; }

  /* ── Cards ── */
  .card { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; transition: border-color .2s, transform .2s; }
  .card:hover { border-color: var(--border2); }
  .card.clickable { cursor: pointer; }
  .card.clickable:hover { transform: translateY(-1px); box-shadow: var(--shadow); }

  /* ── Stat cards ── */
  .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
  .stat-card { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r2); padding: 18px 20px; position: relative; overflow: hidden; transition: border-color .2s, transform .2s; }
  .stat-card:hover { border-color: var(--border2); transform: translateY(-1px); }
  .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; }
  .stat-card.s-purple::before { background: var(--accent); }
  .stat-card.s-cyan::before { background: var(--cyan); }
  .stat-card.s-green::before { background: var(--green); }
  .stat-card.s-red::before { background: var(--red); }
  .stat-label { font-size: 12px; color: var(--text3); font-weight: 500; letter-spacing: .04em; margin-bottom: 8px; }
  .stat-val { font-size: 28px; font-weight: 600; color: var(--text); line-height: 1; margin-bottom: 4px; }
  .stat-sub { font-size: 12px; color: var(--text3); }
  .stat-icon { position: absolute; right: 16px; top: 16px; font-size: 20px; opacity: .3; }

  /* ── Section heading ── */
  .section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .section-title { font-size: 15px; font-weight: 600; color: var(--text); }
  .section-sub { font-size: 12px; color: var(--text3); margin-top: 2px; }

  /* ── Buttons ── */
  .btn { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: var(--r); border: 1px solid var(--border2); background: transparent; color: var(--text2); font-family: var(--font); font-size: 13px; font-weight: 500; cursor: pointer; transition: all .18s; user-select: none; white-space: nowrap; }
  .btn:hover { background: var(--bg2); color: var(--text); border-color: var(--border2); }
  .btn:active { transform: scale(.97); }
  .btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn.primary:hover { background: var(--accent2); border-color: var(--accent2); }
  .btn.sm { padding: 5px 10px; font-size: 12px; gap: 5px; }
  .btn.icon-only { padding: 7px; }
  .btn.danger { color: var(--red); border-color: rgba(244,63,94,0.3); }
  .btn.danger:hover { background: rgba(244,63,94,0.1); }

  /* ── Badge / pill ── */
  .badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; padding: 2px 8px; border-radius: 99px; white-space: nowrap; }
  .badge.todo { background: rgba(255,255,255,0.07); color: var(--text2); }
  .badge.in-progress { background: rgba(124,106,247,0.2); color: var(--accent2); }
  .badge.done { background: rgba(16,185,129,0.2); color: var(--green); }
  .badge.p-high { background: rgba(244,63,94,0.15); color: var(--red); }
  .badge.p-medium { background: rgba(245,158,11,0.15); color: var(--amber); }
  .badge.p-low { background: rgba(34,211,238,0.15); color: var(--cyan); }
  .badge.role-admin { background: rgba(124,106,247,0.2); color: var(--accent2); }
  .badge.role-member { background: rgba(255,255,255,0.07); color: var(--text2); }

  /* ── Priority dot ── */
  .prio { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .prio.high { background: var(--red); }
  .prio.medium { background: var(--amber); }
  .prio.low { background: var(--cyan); }

  /* ── Table ── */
  .tbl-wrap { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r2); overflow: hidden; }
  table { width: 100%; border-collapse: collapse; }
  th { font-size: 11px; font-weight: 500; color: var(--text3); letter-spacing: .06em; text-transform: uppercase; padding: 11px 16px; text-align: left; border-bottom: 1px solid var(--border); background: var(--bg2); }
  td { padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: middle; color: var(--text); font-size: 13px; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(255,255,255,0.02); }

  /* ── Progress bar ── */
  .progress { height: 4px; background: var(--bg3); border-radius: 99px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 99px; transition: width .5s cubic-bezier(.4,0,.2,1); }

  /* ── Modal ── */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn .15s ease; padding: 20px; }
  .modal { background: var(--bg2); border: 1px solid var(--border2); border-radius: var(--r3); padding: 28px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; animation: slideUp .2s ease; box-shadow: var(--shadow2); }
  .modal.wide { max-width: 680px; }
  .modal-title { font-size: 16px; font-weight: 600; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
  .modal-footer { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); }

  /* ── Form ── */
  .form-group { margin-bottom: 16px; }
  .form-label { display: block; font-size: 12px; font-weight: 500; color: var(--text2); margin-bottom: 6px; }
  .form-input { width: 100%; background: var(--bg3); border: 1px solid var(--border); border-radius: var(--r); padding: 9px 12px; color: var(--text); font-family: var(--font); font-size: 13px; outline: none; transition: border-color .18s, box-shadow .18s; }
  .form-input:focus { border-color: var(--accent); box-shadow: var(--glow); }
  .form-input::placeholder { color: var(--text3); }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  select.form-input { cursor: pointer; }
  textarea.form-input { resize: vertical; min-height: 80px; }

  /* ── Kanban ── */
  .kanban { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .kanban-col { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r2); padding: 14px; min-height: 400px; }
  .kanban-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
  .kanban-title { font-size: 13px; font-weight: 600; }
  .kanban-count { background: var(--bg3); border-radius: 99px; font-size: 11px; padding: 1px 8px; color: var(--text2); margin-left: auto; }
  .task-card { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r); padding: 14px; margin-bottom: 10px; cursor: pointer; transition: all .18s; }
  .task-card:hover { border-color: var(--border2); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.3); }
  .task-card:last-child { margin-bottom: 0; }
  .task-title { font-size: 13px; font-weight: 500; margin-bottom: 8px; line-height: 1.4; }
  .task-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

  /* ── Page header ── */
  .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; gap: 16px; }
  .page-title { font-size: 22px; font-weight: 600; line-height: 1.2; }
  .page-desc { font-size: 13px; color: var(--text3); margin-top: 4px; }

  /* ── Dashboard activity ── */
  .activity-list { display: flex; flex-direction: column; gap: 0; }
  .activity-item { display: flex; align-items: flex-start; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); }
  .activity-item:last-child { border-bottom: none; }
  .activity-text { font-size: 13px; color: var(--text2); flex: 1; }
  .activity-text strong { color: var(--text); font-weight: 500; }
  .activity-time { font-size: 11px; color: var(--text3); white-space: nowrap; }

  /* ── Project grid ── */
  .project-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .project-card { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r2); padding: 20px; cursor: pointer; transition: all .2s; position: relative; overflow: hidden; }
  .project-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; }
  .project-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: var(--shadow); }
  .project-name { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .project-desc { font-size: 12px; color: var(--text3); margin-bottom: 14px; }
  .project-footer { display: flex; align-items: center; justify-content: space-between; }

  /* ── Tabs ── */
  .tabs { display: flex; gap: 2px; background: var(--bg2); border: 1px solid var(--border); border-radius: var(--r); padding: 3px; margin-bottom: 24px; width: fit-content; }
  .tab { padding: 6px 14px; border-radius: 7px; font-size: 13px; font-weight: 500; cursor: pointer; color: var(--text2); transition: all .18s; }
  .tab.active { background: var(--bg3); color: var(--text); }
  .tab:hover:not(.active) { color: var(--text); }

  /* ── Tag/filter strip ── */
  .filter-strip { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }

  /* ── Member card ── */
  .member-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
  .member-card { background: var(--bg1); border: 1px solid var(--border); border-radius: var(--r2); padding: 18px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; transition: border-color .2s; }
  .member-card:hover { border-color: var(--border2); }
  .member-name { font-size: 14px; font-weight: 600; }
  .member-email { font-size: 12px; color: var(--text3); }

  /* ── Empty state ── */
  .empty { text-align: center; padding: 60px 20px; color: var(--text3); }
  .empty i { font-size: 40px; margin-bottom: 14px; display: block; opacity: .3; }
  .empty p { font-size: 14px; }

  /* ── Overdue indicator ── */
  .overdue-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--red); background: rgba(244,63,94,0.1); border-radius: 99px; padding: 2px 8px; }

  /* ── Auth page ── */
  .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg); position: relative; overflow: hidden; }
  .auth-bg { position: absolute; inset: 0; pointer-events: none; }
  .auth-blob { position: absolute; border-radius: 50%; filter: blur(80px); opacity: .12; }
  .auth-card { background: var(--bg1); border: 1px solid var(--border2); border-radius: var(--r3); padding: 40px; width: 100%; max-width: 420px; position: relative; z-index: 1; box-shadow: var(--shadow2); animation: slideUp .3s ease; }
  .auth-logo { display: flex; align-items: center; gap: 10px; justify-content: center; margin-bottom: 28px; font-size: 18px; font-weight: 700; }
  .auth-title { font-size: 22px; font-weight: 700; text-align: center; margin-bottom: 6px; }
  .auth-sub { font-size: 13px; color: var(--text3); text-align: center; margin-bottom: 28px; }
  .auth-toggle { text-align: center; margin-top: 20px; font-size: 13px; color: var(--text3); }
  .auth-toggle span { color: var(--accent2); cursor: pointer; font-weight: 500; }
  .auth-toggle span:hover { text-decoration: underline; }
  .auth-demo { background: rgba(124,106,247,0.1); border: 1px solid rgba(124,106,247,0.2); border-radius: var(--r); padding: 12px; margin-bottom: 20px; font-size: 12px; color: var(--text2); line-height: 1.6; }
  .auth-demo strong { color: var(--accent2); }

  /* ── Notifications ── */
  .notif-panel { position: absolute; top: calc(100% + 8px); right: 0; background: var(--bg2); border: 1px solid var(--border2); border-radius: var(--r2); padding: 8px; width: 300px; box-shadow: var(--shadow2); z-index: 200; animation: slideDown .15s ease; }
  .notif-item { padding: 10px 12px; border-radius: 8px; cursor: pointer; transition: background .15s; }
  .notif-item:hover { background: var(--bg3); }
  .notif-item p { font-size: 13px; color: var(--text); line-height: 1.4; }
  .notif-item small { font-size: 11px; color: var(--text3); }
  .notif-panel-title { font-size: 12px; font-weight: 600; color: var(--text2); padding: 4px 12px 8px; letter-spacing: .05em; text-transform: uppercase; }

  /* ── Toasts ── */
  .toast-wrap { position: fixed; bottom: 24px; right: 24px; display: flex; flex-direction: column; gap: 8px; z-index: 9999; pointer-events: none; }
  .toast { background: var(--bg2); border: 1px solid var(--border2); border-radius: var(--r); padding: 12px 16px; display: flex; align-items: center; gap: 10px; font-size: 13px; box-shadow: var(--shadow); animation: slideRight .2s ease; pointer-events: auto; min-width: 240px; }
  .toast.success { border-left: 3px solid var(--green); }
  .toast.error { border-left: 3px solid var(--red); }
  .toast.info { border-left: 3px solid var(--accent); }

  /* ── Due date ── */
  .due-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; }
  .due-chip.soon { color: var(--amber); }
  .due-chip.overdue { color: var(--red); }
  .due-chip.ok { color: var(--text3); }

  /* ── Skeleton ── */
  .skel { background: var(--bg3); border-radius: 4px; animation: pulse 1.4s ease-in-out infinite; }

  /* ── Separator ── */
  .sep { height: 1px; background: var(--border); margin: 20px 0; }

  /* ── Animations ── */
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes countUp { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

  .animate-in { animation: slideUp .22s ease both; }
  .stagger-1 { animation-delay: .04s; }
  .stagger-2 { animation-delay: .08s; }
  .stagger-3 { animation-delay: .12s; }
  .stagger-4 { animation-delay: .16s; }

  /* ── Responsive ── */
  @media (max-width: 900px) {
    .stat-grid { grid-template-columns: repeat(2, 1fr); }
    .project-grid { grid-template-columns: repeat(2, 1fr); }
    .kanban { grid-template-columns: 1fr; }
    .form-row { grid-template-columns: 1fr; }
  }
`;

// ─── Toast Context ────────────────────────────────────────────────────────────
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "info") => {
    const id = uid();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  return { toasts, add };
}

// ─── Icons shorthand ──────────────────────────────────────────────────────────
const Icon = ({ n, style, className }) => <i className={`ti ti-${n}${className ? " "+className : ""}`} style={style} aria-hidden />;

// ─── Avatar ──────────────────────────────────────────────────────────────────
function Av({ user, size = "" }) {
  if (!user) return null;
  return <div className={`avatar ${size}`} style={{ background: user.color + "30", color: user.color }} title={user.name}>{user.avatar}</div>;
}

// ─── Status/Priority helpers ──────────────────────────────────────────────────
const STATUS_LABELS = { todo: "To Do", "in-progress": "In Progress", done: "Done" };
const PRIORITY_LABELS = { high: "High", medium: "Medium", low: "Low" };

function StatusBadge({ s }) {
  return <span className={`badge ${s}`}>{STATUS_LABELS[s] || s}</span>;
}
function PriorityBadge({ p }) {
  return <span className={`badge p-${p}`}>{PRIORITY_LABELS[p] || p}</span>;
}
function DueChip({ due }) {
  if (!due) return null;
  const d = daysLeft(due);
  const cls = d < 0 ? "overdue" : d <= 3 ? "soon" : "ok";
  return <span className={`due-chip ${cls}`}><Icon n="calendar" style={{ fontSize: 11 }} />{fmt(due)}</span>;
}

// ─── Modal wrapper ────────────────────────────────────────────────────────────
function Modal({ children, onClose, wide }) {
  useEffect(() => {
    const esc = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? " wide" : ""}`}>{children}</div>
    </div>
  );
}

// ─── Task Modal ───────────────────────────────────────────────────────────────
function TaskModal({ task, projects, users, onSave, onDelete, onClose, currentUser }) {
  const isNew = !task.id;
  const [form, setForm] = useState({ title: "", desc: "", projectId: projects[0]?.id || "", assigneeId: "", status: "todo", priority: "medium", due: "", ...task });
  const [comment, setComment] = useState("");
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = () => {
    if (!form.title.trim()) return;
    onSave({ ...form, id: form.id || uid(), createdBy: currentUser.id, createdAt: form.createdAt || now(), comments: form.comments || [] });
  };

  const addComment = () => {
    if (!comment.trim()) return;
    const c = { id: uid(), userId: currentUser.id, text: comment.trim(), at: now() };
    setForm(f => ({ ...f, comments: [...(f.comments || []), c] }));
    setComment("");
  };

  return (
    <Modal onClose={onClose} wide>
      <div className="modal-title"><Icon n={isNew ? "plus" : "checklist"} style={{ color: "var(--accent2)" }} />{isNew ? "New Task" : "Edit Task"}</div>
      <div className="form-group"><label className="form-label">Title *</label><input className="form-input" value={form.title} onChange={set("title")} placeholder="What needs to be done?" /></div>
      <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" value={form.desc} onChange={set("desc")} placeholder="Add details…" /></div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Project</label>
          <select className="form-input" value={form.projectId} onChange={set("projectId")}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Assign to</label>
          <select className="form-input" value={form.assigneeId} onChange={set("assigneeId")}>
            <option value="">Unassigned</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Status</label>
          <select className="form-input" value={form.status} onChange={set("status")}>
            <option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="done">Done</option>
          </select>
        </div>
        <div className="form-group"><label className="form-label">Priority</label>
          <select className="form-input" value={form.priority} onChange={set("priority")}>
            <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
        </div>
      </div>
      <div className="form-group"><label className="form-label">Due Date</label><input className="form-input" type="date" value={form.due} onChange={set("due")} /></div>

      {!isNew && (
        <>
          <div className="sep" />
          <div style={{ marginBottom: 12, fontSize: 13, fontWeight: 600 }}>Comments ({(form.comments || []).length})</div>
          {(form.comments || []).map(c => {
            const u = users.find(x => x.id === c.userId);
            return <div key={c.id} style={{ display: "flex", gap: 10, marginBottom: 12 }}>
              <Av user={u} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 3 }}><strong style={{ color: "var(--text)" }}>{u?.name}</strong> · {fmt(c.at)}</div>
                <div style={{ fontSize: 13, color: "var(--text)", background: "var(--bg3)", borderRadius: 8, padding: "8px 10px" }}>{c.text}</div>
              </div>
            </div>;
          })}
          <div style={{ display: "flex", gap: 8 }}>
            <input className="form-input" value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment…" onKeyDown={e => e.key === "Enter" && addComment()} style={{ flex: 1 }} />
            <button className="btn primary sm" onClick={addComment}><Icon n="send" /></button>
          </div>
        </>
      )}

      <div className="modal-footer">
        {!isNew && currentUser.role === "admin" && <button className="btn danger" onClick={() => { onDelete(form.id); onClose(); }}><Icon n="trash" />Delete</button>}
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" onClick={save}><Icon n="check" />{isNew ? "Create Task" : "Save"}</button>
      </div>
    </Modal>
  );
}

// ─── Project Modal ────────────────────────────────────────────────────────────
function ProjectModal({ project, users, onSave, onDelete, onClose, currentUser }) {
  const isNew = !project.id;
  const COLORS = ["#6366f1","#06b6d4","#10b981","#f59e0b","#f43f5e","#a855f7","#3b82f6","#14b8a6"];
  const [form, setForm] = useState({ name: "", description: "", color: COLORS[0], ownerId: currentUser.id, members: [currentUser.id], ...project });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const toggleMember = id => setForm(f => ({ ...f, members: f.members.includes(id) ? f.members.filter(x => x !== id) : [...f.members, id] }));

  const save = () => {
    if (!form.name.trim()) return;
    onSave({ ...form, id: form.id || uid(), createdAt: form.createdAt || now() });
  };

  return (
    <Modal onClose={onClose}>
      <div className="modal-title"><Icon n="folder" style={{ color: "var(--accent2)" }} />{isNew ? "New Project" : "Edit Project"}</div>
      <div className="form-group"><label className="form-label">Name *</label><input className="form-input" value={form.name} onChange={set("name")} placeholder="Project name" /></div>
      <div className="form-group"><label className="form-label">Description</label><input className="form-input" value={form.description} onChange={set("description")} placeholder="What's this project about?" /></div>
      <div className="form-group">
        <label className="form-label">Color</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {COLORS.map(c => <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{ width: 26, height: 26, borderRadius: "50%", background: c, cursor: "pointer", border: form.color === c ? "2px solid white" : "2px solid transparent", transition: "transform .15s", transform: form.color === c ? "scale(1.2)" : "scale(1)" }} />)}
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Team Members</label>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {users.map(u => <label key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "7px 10px", borderRadius: 8, background: form.members.includes(u.id) ? "rgba(124,106,247,0.1)" : "transparent", border: `1px solid ${form.members.includes(u.id) ? "rgba(124,106,247,0.2)" : "var(--border)"}`, transition: "all .15s" }}>
            <input type="checkbox" checked={form.members.includes(u.id)} onChange={() => toggleMember(u.id)} style={{ accentColor: "var(--accent)" }} />
            <Av user={u} />
            <span style={{ fontSize: 13 }}>{u.name}</span>
            <span className={`badge role-${u.role}`} style={{ marginLeft: "auto" }}>{u.role}</span>
          </label>)}
        </div>
      </div>
      <div className="modal-footer">
        {!isNew && currentUser.role === "admin" && <button className="btn danger" onClick={() => { onDelete(form.id); onClose(); }}><Icon n="trash" />Delete</button>}
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" onClick={save}><Icon n="check" />{isNew ? "Create" : "Save"}</button>
      </div>
    </Modal>
  );
}

// ─── Member Modal ─────────────────────────────────────────────────────────────
function MemberModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: "", email: "", role: "member" });
  const COLORS = ["#6366f1","#06b6d4","#10b981","#f59e0b","#f43f5e","#a855f7"];
  const save = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);
    onSave({ ...form, id: uid(), avatar: initials, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
  };
  return (
    <Modal onClose={onClose}>
      <div className="modal-title"><Icon n="user-plus" style={{ color: "var(--accent2)" }} />Invite Member</div>
      <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Jane Smith" /></div>
      <div className="form-group"><label className="form-label">Email *</label><input className="form-input" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="jane@company.io" /></div>
      <div className="form-group"><label className="form-label">Role</label>
        <select className="form-input" value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))}>
          <option value="admin">Admin</option><option value="member">Member</option>
        </select>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" onClick={save}><Icon n="check" />Invite</button>
      </div>
    </Modal>
  );
}

// ─── Auth Page ────────────────────────────────────────────────────────────────
function AuthPage({ users, onLogin, onSignup }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [err, setErr] = useState("");
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    setErr("");
    if (mode === "login") {
      const u = users.find(x => x.email.toLowerCase() === form.email.toLowerCase());
      if (!u) { setErr("No account found with that email."); return; }
      onLogin(u);
    } else {
      if (!form.name.trim()) { setErr("Name required."); return; }
      if (!form.email.trim()) { setErr("Email required."); return; }
      if (users.find(x => x.email.toLowerCase() === form.email.toLowerCase())) { setErr("Email already registered."); return; }
      const initials = form.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
      const COLORS = ["#6366f1","#06b6d4","#10b981","#f59e0b","#f43f5e","#a855f7"];
      onSignup({ id: uid(), name: form.name, email: form.email, role: form.role, avatar: initials, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-bg">
        <div className="auth-blob" style={{ width: 500, height: 500, background: "#6366f1", top: -200, left: -100 }} />
        <div className="auth-blob" style={{ width: 400, height: 400, background: "#06b6d4", bottom: -150, right: -100 }} />
      </div>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">⚡</div> Taskflow
        </div>
        <div className="auth-title">{mode === "login" ? "Welcome back" : "Create account"}</div>
        <div className="auth-sub">{mode === "login" ? "Sign in to your workspace" : "Start managing your team's work"}</div>

        {mode === "login" && (
          <div className="auth-demo">
            <strong>Demo accounts:</strong><br />
            Admin: alex@co.io · Member: sam@co.io, j@co.io, m@co.io<br />
            (any password works)
          </div>
        )}

        {mode === "signup" && <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={set("name")} placeholder="Your name" /></div>}
        <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.email} onChange={set("email")} placeholder="you@company.io" type="email" /></div>
        <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" value={form.password} onChange={set("password")} placeholder="••••••••" /></div>
        {mode === "signup" && (
          <div className="form-group"><label className="form-label">Role</label>
            <select className="form-input" value={form.role} onChange={set("role")}><option value="member">Member</option><option value="admin">Admin</option></select>
          </div>
        )}

        {err && <div style={{ color: "var(--red)", fontSize: 12, marginBottom: 14, padding: "8px 12px", background: "rgba(244,63,94,0.1)", borderRadius: 8 }}>{err}</div>}

        <button className="btn primary" style={{ width: "100%", justifyContent: "center", padding: "10px" }} onClick={submit}>
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <div className="auth-toggle">
          {mode === "login" ? <>Don't have an account? <span onClick={() => setMode("signup")}>Sign up</span></> : <>Already have an account? <span onClick={() => setMode("login")}>Sign in</span></>}
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ tasks, projects, users, currentUser, onNewTask, onSelectTask }) {
  const myTasks = tasks.filter(t => t.assigneeId === currentUser.id);
  const overdueTasks = tasks.filter(t => isOverdue(t.due) && t.status !== "done");
  const doneTasks = tasks.filter(t => t.status === "done");
  const inProg = tasks.filter(t => t.status === "in-progress");

  const recentTasks = [...tasks].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, {currentUser.name.split(" ")[0]} 👋</div>
          <div className="page-desc">{new Date().toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })}</div>
        </div>
        <button className="btn primary" onClick={onNewTask}><Icon n="plus" />New Task</button>
      </div>

      <div className="stat-grid">
        {[
          { label: "Total Tasks", val: tasks.length, sub: `${inProg.length} in progress`, cls: "s-purple", icon: "checklist" },
          { label: "My Tasks", val: myTasks.length, sub: `${myTasks.filter(t=>t.status!=="done").length} pending`, cls: "s-cyan", icon: "user" },
          { label: "Completed", val: doneTasks.length, sub: `${Math.round(doneTasks.length/Math.max(tasks.length,1)*100)}% done`, cls: "s-green", icon: "circle-check" },
          { label: "Overdue", val: overdueTasks.length, sub: "needs attention", cls: "s-red", icon: "alert-triangle" },
        ].map((s, i) => (
          <div key={s.label} className={`stat-card ${s.cls} animate-in stagger-${i+1}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-val">{s.val}</div>
            <div className="stat-sub">{s.sub}</div>
            <Icon n={s.icon} className="stat-icon" />
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card animate-in stagger-2">
          <div className="section-head">
            <div>
              <div className="section-title">Recent Tasks</div>
              <div className="section-sub">Latest activity</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentTasks.map(t => {
              const assignee = users.find(u => u.id === t.assigneeId);
              const project = projects.find(p => p.id === t.projectId);
              return (
                <div key={t.id} onClick={() => onSelectTask(t)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "var(--bg2)", borderRadius: 8, cursor: "pointer", transition: "background .15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                  onMouseLeave={e => e.currentTarget.style.background = "var(--bg2)"}>
                  <span className={`prio ${t.priority}`} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text3)" }}>{project?.name}</div>
                  </div>
                  <StatusBadge s={t.status} />
                  {assignee && <Av user={assignee} />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card animate-in stagger-3">
          <div className="section-head"><div><div className="section-title">Projects Overview</div><div className="section-sub">{projects.length} active</div></div></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {projects.map(p => {
              const pts = tasks.filter(t => t.projectId === p.id);
              const done = pts.filter(t => t.status === "done").length;
              const pct = pts.length ? Math.round(done / pts.length * 100) : 0;
              return (
                <div key={p.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
                    <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{p.name}</span>
                    <span style={{ fontSize: 12, color: "var(--text3)" }}>{done}/{pts.length}</span>
                  </div>
                  <div className="progress"><div className="progress-fill" style={{ width: `${pct}%`, background: p.color }} /></div>
                </div>
              );
            })}
          </div>

          <div className="sep" />
          <div className="section-title" style={{ marginBottom: 12, fontSize: 13 }}>Team</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {users.map(u => {
              const ut = tasks.filter(t => t.assigneeId === u.id);
              const done = ut.filter(t => t.status === "done").length;
              return (
                <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Av user={u} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: "var(--text3)" }}>{ut.length} tasks · {done} done</div>
                  </div>
                  <span className={`badge role-${u.role}`}>{u.role}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tasks Page ───────────────────────────────────────────────────────────────
function TasksPage({ tasks, projects, users, currentUser, onNew, onSelect, onStatusChange }) {
  const [view, setView] = useState("list");
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterAssignee, setFilterAssignee] = useState("all");
  const [search, setSearch] = useState("");

  const visible = tasks.filter(t => {
    if (filterProject !== "all" && t.projectId !== filterProject) return false;
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    if (filterAssignee !== "all" && t.assigneeId !== filterAssignee) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const canEdit = t => currentUser.role === "admin" || t.createdBy === currentUser.id || t.assigneeId === currentUser.id;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-title">Tasks</div>
          <div className="page-desc">{visible.length} of {tasks.length} shown</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <div className={`tab ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}><Icon n="list" /> List</div>
            <div className={`tab ${view === "kanban" ? "active" : ""}`} onClick={() => setView("kanban")}><Icon n="layout-kanban" /> Kanban</div>
          </div>
          <button className="btn primary" onClick={onNew}><Icon n="plus" />New Task</button>
        </div>
      </div>

      <div className="filter-strip">
        <input className="form-input" style={{ width: 200 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search tasks…" />
        <select className="form-input" style={{ width: 160 }} value={filterProject} onChange={e => setFilterProject(e.target.value)}>
          <option value="all">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="form-input" style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="done">Done</option>
        </select>
        <select className="form-input" style={{ width: 140 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="all">All Priorities</option>
          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select className="form-input" style={{ width: 150 }} value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)}>
          <option value="all">All Members</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>

      {view === "list" ? (
        <div className="tbl-wrap animate-in">
          <table>
            <thead><tr>
              <th>Task</th><th>Project</th><th>Assignee</th><th>Status</th><th>Priority</th><th>Due</th><th></th>
            </tr></thead>
            <tbody>
              {visible.length === 0 && <tr><td colSpan={7}><div className="empty"><Icon n="checklist" /><p>No tasks match your filters</p></div></td></tr>}
              {visible.map(t => {
                const assignee = users.find(u => u.id === t.assigneeId);
                const project = projects.find(p => p.id === t.projectId);
                const d = daysLeft(t.due);
                return (
                  <tr key={t.id} style={{ cursor: "pointer" }} onClick={() => canEdit(t) && onSelect(t)}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`prio ${t.priority}`} />
                        <div>
                          <div style={{ fontWeight: 500 }}>{t.title}</div>
                          {t.desc && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{t.desc.slice(0,60)}{t.desc.length > 60 ? "…" : ""}</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      {project && <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 7, height: 7, borderRadius: "50%", background: project.color }} />{project.name}
                      </div>}
                    </td>
                    <td>{assignee ? <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Av user={assignee} /><span style={{ fontSize: 12 }}>{assignee.name.split(" ")[0]}</span></div> : <span style={{ color: "var(--text3)", fontSize: 12 }}>—</span>}</td>
                    <td><StatusBadge s={t.status} /></td>
                    <td><PriorityBadge p={t.priority} /></td>
                    <td>
                      {t.due ? <span style={{ fontSize: 12, color: d < 0 ? "var(--red)" : d <= 3 ? "var(--amber)" : "var(--text3)" }}>
                        {d < 0 ? "⚠ " : ""}{fmt(t.due)}
                      </span> : <span style={{ color: "var(--text3)" }}>—</span>}
                    </td>
                    <td>
                      {canEdit(t) && (
                        <select className="form-input" style={{ fontSize: 12, padding: "4px 8px", width: "auto" }} value={t.status} onClick={e => e.stopPropagation()} onChange={e => { e.stopPropagation(); onStatusChange(t.id, e.target.value); }}>
                          <option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="done">Done</option>
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="kanban animate-in">
          {["todo","in-progress","done"].map(status => {
            const col = visible.filter(t => t.status === status);
            const colors = { todo: "var(--text3)", "in-progress": "var(--accent2)", done: "var(--green)" };
            return (
              <div key={status} className="kanban-col">
                <div className="kanban-header">
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: colors[status] }} />
                  <div className="kanban-title">{STATUS_LABELS[status]}</div>
                  <div className="kanban-count">{col.length}</div>
                </div>
                {col.length === 0 && <div style={{ color: "var(--text3)", fontSize: 12, textAlign: "center", padding: 20 }}>No tasks</div>}
                {col.map(t => {
                  const assignee = users.find(u => u.id === t.assigneeId);
                  const project = projects.find(p => p.id === t.projectId);
                  return (
                    <div key={t.id} className="task-card" onClick={() => canEdit(t) && onSelect(t)}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                        <span className={`prio ${t.priority}`} style={{ marginTop: 5 }} />
                        <div className="task-title">{t.title}</div>
                      </div>
                      {project && <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 8 }}>{project.name}</div>}
                      <div className="task-meta">
                        <PriorityBadge p={t.priority} />
                        {t.due && <DueChip due={t.due} />}
                        {assignee && <div style={{ marginLeft: "auto" }}><Av user={assignee} /></div>}
                      </div>
                    </div>
                  );
                })}
                <button className="btn sm" style={{ width: "100%", justifyContent: "center", marginTop: 8, borderStyle: "dashed" }} onClick={onNew}><Icon n="plus" />Add Task</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Projects Page ────────────────────────────────────────────────────────────
function ProjectsPage({ projects, tasks, users, currentUser, onNew, onEdit }) {
  return (
    <div className="page">
      <div className="page-header">
        <div><div className="page-title">Projects</div><div className="page-desc">{projects.length} active projects</div></div>
        {currentUser.role === "admin" && <button className="btn primary" onClick={onNew}><Icon n="plus" />New Project</button>}
      </div>
      {projects.length === 0 && <div className="empty"><Icon n="folder" /><p>No projects yet. Create your first one!</p></div>}
      <div className="project-grid">
        {projects.map((p, i) => {
          const pts = tasks.filter(t => t.projectId === p.id);
          const done = pts.filter(t => t.status === "done").length;
          const inprog = pts.filter(t => t.status === "in-progress").length;
          const pct = pts.length ? Math.round(done / pts.length * 100) : 0;
          const members = users.filter(u => p.members.includes(u.id));
          const canEdit = currentUser.role === "admin" || p.ownerId === currentUser.id;
          return (
            <div key={p.id} className={`project-card animate-in stagger-${Math.min(i+1,4)}`} style={{ cursor: canEdit ? "pointer" : "default" }} onClick={() => canEdit && onEdit(p)}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: p.color, borderRadius: "var(--r2) var(--r2) 0 0" }} />
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: p.color + "25", display: "grid", placeItems: "center", fontSize: 16 }}>
                  <Icon n="folder" style={{ color: p.color }} />
                </div>
                {canEdit && <button className="btn sm icon-only" onClick={e => { e.stopPropagation(); onEdit(p); }}><Icon n="pencil" /></button>}
              </div>
              <div className="project-name">{p.name}</div>
              <div className="project-desc">{p.description}</div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text3)", marginBottom: 6 }}>
                  <span>Progress</span><span>{pct}%</span>
                </div>
                <div className="progress"><div className="progress-fill" style={{ width: `${pct}%`, background: p.color }} /></div>
              </div>
              <div className="project-footer">
                <div className="avatar-stack">{members.slice(0,4).map(u => <Av key={u.id} user={u} />)}{members.length > 4 && <div className="avatar" style={{ background: "var(--bg3)", color: "var(--text3)" }}>+{members.length-4}</div>}</div>
                <div style={{ display: "flex", gap: 12, font: "12px var(--font)", color: "var(--text3)" }}>
                  <span><Icon n="checklist" style={{ fontSize: 12 }} /> {pts.length}</span>
                  <span style={{ color: "var(--amber)" }}><Icon n="loader" style={{ fontSize: 12 }} /> {inprog}</span>
                  <span style={{ color: "var(--green)" }}><Icon n="circle-check" style={{ fontSize: 12 }} /> {done}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Members Page ─────────────────────────────────────────────────────────────
function MembersPage({ users, tasks, currentUser, onInvite, onRemove }) {
  return (
    <div className="page">
      <div className="page-header">
        <div><div className="page-title">Team Members</div><div className="page-desc">{users.length} members</div></div>
        {currentUser.role === "admin" && <button className="btn primary" onClick={onInvite}><Icon n="user-plus" />Invite Member</button>}
      </div>
      <div className="member-grid">
        {users.map((u, i) => {
          const ut = tasks.filter(t => t.assigneeId === u.id);
          const done = ut.filter(t => t.status === "done").length;
          const inprog = ut.filter(t => t.status === "in-progress").length;
          return (
            <div key={u.id} className={`member-card animate-in stagger-${Math.min(i+1,4)}`}>
              <Av user={u} size="xl" />
              <div>
                <div className="member-name">{u.name}</div>
                <div className="member-email">{u.email}</div>
              </div>
              <span className={`badge role-${u.role}`}>{u.role}</span>
              <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--text3)" }}>
                <span><Icon n="checklist" style={{ fontSize: 13 }} /> {ut.length} tasks</span>
                <span style={{ color: "var(--green)" }}><Icon n="circle-check" style={{ fontSize: 13 }} /> {done} done</span>
              </div>
              <div style={{ width: "100%" }}>
                <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 4 }}>Task completion</div>
                <div className="progress"><div className="progress-fill" style={{ width: `${ut.length ? Math.round(done/ut.length*100) : 0}%`, background: u.color }} /></div>
              </div>
              {currentUser.role === "admin" && u.id !== currentUser.id && (
                <button className="btn danger sm" onClick={() => onRemove(u.id)}><Icon n="user-minus" />Remove</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Settings Page ─────────────────────────────────────────────────────────────
function SettingsPage({ currentUser, onUpdateUser, onLogout }) {
  const [form, setForm] = useState({ name: currentUser.name, email: currentUser.email });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <div className="page-header">
        <div><div className="page-title">Settings</div><div className="page-desc">Manage your account</div></div>
      </div>
      <div className="card animate-in" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Profile</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
          <Av user={currentUser} size="xl" />
          <div>
            <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
            <div style={{ fontSize: 12, color: "var(--text3)" }}>{currentUser.email}</div>
            <span className={`badge role-${currentUser.role}`} style={{ marginTop: 4 }}>{currentUser.role}</span>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={set("name")} /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.email} onChange={set("email")} /></div>
        </div>
        <button className="btn primary sm" onClick={() => onUpdateUser(form)}><Icon n="check" />Save Changes</button>
      </div>
      <div className="card animate-in stagger-1">
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Danger Zone</div>
        <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 16 }}>Sign out of your account</div>
        <button className="btn danger" onClick={onLogout}><Icon n="logout" />Sign Out</button>
      </div>
    </div>
  );
}

// ─── Toasts component ─────────────────────────────────────────────────────────
function Toasts({ toasts }) {
  const icons = { success: "circle-check", error: "alert-circle", info: "info-circle" };
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <Icon n={icons[t.type] || "info-circle"} style={{ color: t.type === "success" ? "var(--green)" : t.type === "error" ? "var(--red)" : "var(--accent2)", fontSize: 16 }} />
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(SEED.users);
  const [projects, setProjects] = useState(SEED.projects);
  const [tasks, setTasks] = useState(SEED.tasks);
  const [page, setPage] = useState("dashboard");
  const [taskModal, setTaskModal] = useState(null);
  const [projectModal, setProjectModal] = useState(null);
  const [memberModal, setMemberModal] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const { toasts, add: toast } = useToasts();

  useEffect(() => {
    const handler = e => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!currentUser) return <AuthPage users={users} onLogin={u => { setCurrentUser(u); toast(`Welcome back, ${u.name.split(" ")[0]}!`, "success"); }} onSignup={u => { setUsers(us => [...us, u]); setCurrentUser(u); toast(`Account created. Welcome, ${u.name.split(" ")[0]}!`, "success"); }} />;

  const saveTask = t => {
    setTasks(ts => ts.find(x => x.id === t.id) ? ts.map(x => x.id === t.id ? t : x) : [...ts, t]);
    toast(t.createdAt === t.updatedAt ? "Task created" : "Task saved", "success");
    setTaskModal(null);
  };
  const deleteTask = id => { setTasks(ts => ts.filter(t => t.id !== id)); toast("Task deleted", "info"); };
  const changeStatus = (id, status) => { setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t)); toast("Status updated", "success"); };

  const saveProject = p => {
    setProjects(ps => ps.find(x => x.id === p.id) ? ps.map(x => x.id === p.id ? p : x) : [...ps, p]);
    toast("Project saved", "success"); setProjectModal(null);
  };
  const deleteProject = id => { setProjects(ps => ps.filter(p => p.id !== id)); setTasks(ts => ts.filter(t => t.projectId !== id)); toast("Project deleted", "info"); };

  const inviteMember = u => { setUsers(us => [...us, u]); toast(`${u.name} invited`, "success"); setMemberModal(false); };
  const removeMember = id => { setUsers(us => us.filter(u => u.id !== id)); toast("Member removed", "info"); };
  const updateUser = form => { setCurrentUser(u => ({ ...u, ...form })); setUsers(us => us.map(u => u.id === currentUser.id ? { ...u, ...form } : u)); toast("Profile updated", "success"); };

  const myProjects = projects.filter(p => p.members.includes(currentUser.id));
  const overdueTasks = tasks.filter(t => isOverdue(t.due) && t.status !== "done");

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
    { id: "tasks", label: "Tasks", icon: "checklist", badge: tasks.filter(t => t.status !== "done").length },
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "members", label: "Members", icon: "users" },
  ];

  return (
    <>
      <style>{CSS}</style>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css" />

      <div className="app">
        {/* Topbar */}
        <header className="topbar">
          <div className="logo">
            <div className="logo-icon">⚡</div>
            Taskflow
          </div>
          <div className="tb-search">
            <Icon n="search" className="search-icon" />
            <input placeholder="Search tasks, projects…" onFocus={() => setPage("tasks")} />
          </div>
          <div className="tb-right">
            {overdueTasks.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 8, fontSize: 12, color: "var(--red)", cursor: "pointer" }} onClick={() => setPage("tasks")}>
                <Icon n="alert-triangle" style={{ fontSize: 13 }} />{overdueTasks.length} overdue
              </div>
            )}
            <div ref={notifRef} style={{ position: "relative" }}>
              <div className="notif-btn" onClick={() => setNotifOpen(v => !v)}>
                <Icon n="bell" />
                <span className="notif-dot" />
              </div>
              {notifOpen && (
                <div className="notif-panel">
                  <div className="notif-panel-title">Notifications</div>
                  {overdueTasks.slice(0,5).map(t => (
                    <div key={t.id} className="notif-item" onClick={() => { setTaskModal(t); setNotifOpen(false); }}>
                      <p>⚠️ <strong>{t.title}</strong> is overdue</p>
                      <small>{fmt(t.due)}</small>
                    </div>
                  ))}
                  {overdueTasks.length === 0 && <div style={{ padding: "12px", fontSize: 13, color: "var(--text3)", textAlign: "center" }}>All caught up! 🎉</div>}
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "5px 10px 5px 5px", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 99, cursor: "pointer" }} onClick={() => setPage("settings")}>
              <Av user={currentUser} />
              <span style={{ fontSize: 13, fontWeight: 500 }}>{currentUser.name.split(" ")[0]}</span>
              <Icon n="chevron-down" style={{ fontSize: 13, color: "var(--text3)" }} />
            </div>
          </div>
        </header>

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="nav-label">Navigation</div>
          {navItems.map(n => (
            <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
              <Icon n={n.icon} />{n.label}
              {n.badge > 0 && <span className="nav-badge">{n.badge}</span>}
            </div>
          ))}

          <div className="sidebar-divider" />
          <div className="nav-label">Projects</div>
          {myProjects.map(p => (
            <div key={p.id} className="nav-item" onClick={() => setPage("projects")}>
              <div className="project-dot" style={{ background: p.color }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
            </div>
          ))}
          {currentUser.role === "admin" && (
            <div className="nav-item" style={{ borderStyle: "dashed", borderWidth: 1, borderColor: "var(--border2)", marginTop: 4 }} onClick={() => setProjectModal({})}>
              <Icon n="plus" /><span>New Project</span>
            </div>
          )}

          <div className="sidebar-bottom">
            <div className={`nav-item ${page === "settings" ? "active" : ""}`} onClick={() => setPage("settings")}>
              <Icon n="settings" />Settings
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="main">
          {page === "dashboard" && <Dashboard tasks={tasks} projects={projects} users={users} currentUser={currentUser} onNewTask={() => setTaskModal({})} onSelectTask={t => setTaskModal(t)} />}
          {page === "tasks" && <TasksPage tasks={tasks} projects={projects} users={users} currentUser={currentUser} onNew={() => setTaskModal({})} onSelect={t => setTaskModal(t)} onStatusChange={changeStatus} />}
          {page === "projects" && <ProjectsPage projects={projects} tasks={tasks} users={users} currentUser={currentUser} onNew={() => setProjectModal({})} onEdit={p => setProjectModal(p)} />}
          {page === "members" && <MembersPage users={users} tasks={tasks} currentUser={currentUser} onInvite={() => setMemberModal(true)} onRemove={removeMember} />}
          {page === "settings" && <SettingsPage currentUser={currentUser} onUpdateUser={updateUser} onLogout={() => { setCurrentUser(null); setPage("dashboard"); toast("Signed out", "info"); }} />}
        </main>
      </div>

      {/* Modals */}
      {taskModal !== null && (
        <TaskModal task={taskModal} projects={projects} users={users} currentUser={currentUser} onSave={saveTask} onDelete={deleteTask} onClose={() => setTaskModal(null)} />
      )}
      {projectModal !== null && (
        <ProjectModal project={projectModal} users={users} onSave={saveProject} onDelete={deleteProject} onClose={() => setProjectModal(null)} currentUser={currentUser} />
      )}
      {memberModal && <MemberModal onSave={inviteMember} onClose={() => setMemberModal(false)} />}

      <Toasts toasts={toasts} />
    </>
  );
}
