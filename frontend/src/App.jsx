import { useState, useEffect, useRef, useCallback } from "react";
import "./styles/index.css";
import { uid, now, formatDate, isOverdue, daysLeft } from "./utils/helpers";
import { SEED } from "./utils/data";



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
  return <span className={`due-chip ${cls}`}><Icon n="calendar" style={{ fontSize: 11 }} />{formatDate(due)}</span>;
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
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 3 }}><strong style={{ color: "var(--text)" }}>{u?.name}</strong> · {formatDate(c.at)}</div>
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
function AuthPage({ users, onLogin, onSignup, onSeed }) {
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

        {users.length === 0 && (
          <div style={{ marginTop: 20, padding: 16, background: "rgba(124,106,247,0.1)", borderRadius: 12, border: "1px solid rgba(124,106,247,0.2)", textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10 }}>The database is currently empty.</div>
            <button className="btn primary sm" style={{ width: "100%", justifyContent: "center" }} onClick={onSeed}><Icon n="database-import" />Seed Database</button>
          </div>
        )}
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
                        {d < 0 ? "⚠ " : ""}{formatDate(t.due)}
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
  const ut = tasks.filter(t => t.assigneeId === (u._id || u.id));
          const done = ut.filter(t => t.status === "done").length;
          const inprog = ut.filter(t => t.status === "in-progress").length;
          return (
            <div key={u._id || u.id} className={`member-card animate-in stagger-${Math.min(i+1,4)}`}>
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
              {currentUser.role === "admin" && (u._id || u.id) !== (currentUser._id || currentUser.id) && (
                <button className="btn danger sm" onClick={() => onRemove(u._id || u.id)}><Icon n="user-minus" />Remove</button>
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
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [taskModal, setTaskModal] = useState(null);
  const [projectModal, setProjectModal] = useState(null);
  const [memberModal, setMemberModal] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const { toasts, add: toast } = useToasts();

  useEffect(() => {
    const fetchData = async () => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 8000); // 8s timeout

      try {
        const [uRes, pRes, tRes] = await Promise.all([
          fetch('/api/users', { signal: controller.signal }),
          fetch('/api/projects', { signal: controller.signal }),
          fetch('/api/tasks', { signal: controller.signal })
        ]);
        
        clearTimeout(id);
        if (!uRes.ok || !pRes.ok || !tRes.ok) throw new Error("Server error");

        const [uData, pData, tData] = await Promise.all([uRes.json(), pRes.json(), tRes.json()]);
        
        if (Array.isArray(uData)) setUsers(uData.map(u => ({ ...u, id: u._id })));
        if (Array.isArray(pData)) setProjects(pData.map(p => ({ ...p, id: p._id })));
        if (Array.isArray(tData)) setTasks(tData.map(t => ({ ...t, id: t._id })));
      } catch (err) {
        console.error("Failed to fetch data:", err);
        toast(err.name === 'AbortError' ? "Server timeout" : "Connection error", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const handler = e => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (loading) return (
    <div className="app-loading" style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0f172a", color: "#f8fafc", fontFamily: "inherit" }}>
      <div className="loading-spinner" style={{ width: 40, height: 40, border: "3px solid rgba(124,106,247,0.2)", borderTopColor: "#7c6af7", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: 16 }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: "0.02em" }}>Loading Taskflow...</div>
    </div>
  );

  const seedDB = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (!res.ok) throw new Error("Seed failed");
      window.location.reload();
    } catch (err) {
      console.error("Seed error:", err);
      toast("Failed to seed database. Check your MONGO_URI and password.", "error");
      setLoading(false);
    }
  };

  if (!currentUser) return (
    <AuthPage users={users} onSeed={seedDB} onLogin={u => { setCurrentUser(u); toast(`Welcome back, ${u.name.split(" ")[0]}!`, "success"); }} onSignup={async u => { 
      try {
        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(u)
        });
        const newUser = await res.json();
        const mappedUser = { ...newUser, id: newUser._id };
        setUsers(us => [...us, mappedUser]); 
        setCurrentUser(mappedUser); 
        toast(`Account created. Welcome, ${mappedUser.name.split(" ")[0]}!`, "success"); 
      } catch (err) {
        toast("Failed to create account", "error");
      }
    }} />
  );

  const saveTask = async t => {
    try {
      const isNew = !t.id || t.id.length < 10;
      const url = isNew ? '/api/tasks' : `/api/tasks/${t.id}`;
      const method = isNew ? 'POST' : 'PUT';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(t)
      });
      const savedTask = await res.json();
      const mappedTask = { ...savedTask, id: savedTask._id };
      
      setTasks(ts => ts.find(x => x.id === mappedTask.id) ? ts.map(x => x.id === mappedTask.id ? mappedTask : x) : [...ts, mappedTask]);
      toast(isNew ? "Task created" : "Task saved", "success");
      setTaskModal(null);
    } catch (err) {
      toast("Failed to save task", "error");
    }
  };
  
  const deleteTask = async id => { 
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(ts => ts.filter(t => t.id !== id)); 
      toast("Task deleted", "info"); 
    } catch (err) {
      toast("Failed to delete task", "error");
    }
  };
  
  const changeStatus = async (id, status) => { 
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const updatedTask = await res.json();
      const mappedTask = { ...updatedTask, id: updatedTask._id };
      setTasks(ts => ts.map(t => t.id === id ? mappedTask : t)); 
      toast("Status updated", "success"); 
    } catch (err) {
      toast("Failed to update status", "error");
    }
  };

  const saveProject = async p => {
    try {
      const isNew = !p.id || p.id.length < 10;
      const url = isNew ? '/api/projects' : `/api/projects/${p.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p)
      });
      const savedProject = await res.json();
      const mappedProject = { ...savedProject, id: savedProject._id };

      setProjects(ps => ps.find(x => x.id === mappedProject.id) ? ps.map(x => x.id === mappedProject.id ? mappedProject : x) : [...ps, mappedProject]);
      toast("Project saved", "success"); 
      setProjectModal(null);
    } catch (err) {
      toast("Failed to save project", "error");
    }
  };

  const deleteProject = async id => { 
    try {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      setProjects(ps => ps.filter(p => p.id !== id)); 
      setTasks(ts => ts.filter(t => t.projectId !== id)); 
      toast("Project deleted", "info"); 
    } catch (err) {
      toast("Failed to delete project", "error");
    }
  };

  const inviteMember = async u => { 
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(u)
      });
      const newUser = await res.json();
      const mappedUser = { ...newUser, id: newUser._id };
      setUsers(us => [...us, mappedUser]); 
      toast(`${mappedUser.name} invited`, "success"); 
      setMemberModal(false); 
    } catch (err) {
      toast("Failed to invite member", "error");
    }
  };

  const removeMember = async id => { 
    try {
      setUsers(us => us.filter(u => u.id !== id)); 
      toast("Member removed", "info"); 
    } catch (err) {
      toast("Failed to remove member", "error");
    }
  };

  const updateUser = async form => { 
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const updatedUser = await res.json();
      const mappedUser = { ...updatedUser, id: updatedUser._id };
      setCurrentUser(mappedUser); 
      setUsers(us => us.map(u => u.id === mappedUser.id ? mappedUser : u)); 
      toast("Profile updated", "success"); 
    } catch (err) {
      toast("Failed to update profile", "error");
    }
  };

  const myProjects = projects.filter(p => p.members.includes(currentUser._id || currentUser.id));
  const overdueTasks = tasks.filter(t => isOverdue(t.due) && t.status !== "done");

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
    { id: "tasks", label: "Tasks", icon: "checklist", badge: tasks.filter(t => t.status !== "done").length },
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "members", label: "Members", icon: "users" },
  ];

  return (
    <>
      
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
                      <small>{formatDate(t.due)}</small>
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
