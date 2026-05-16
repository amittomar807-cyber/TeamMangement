require('dotenv').config({ path: './backend/.env' });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend/dist')));

// Database Connection
let isConnected = false;
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/team-manager', {
  serverSelectionTimeoutMS: 5000
})
  .then(() => { 
    isConnected = true; 
    console.log('Connected to MongoDB'); 
  })
  .catch(err => {
    console.error('MongoDB connection error. Falling back to In-Memory Mode.', err.message);
    isConnected = false;
  });

// In-Memory Fallback Data
let MOCK_DB = { users: [], projects: [], tasks: [] };

// API Routes
// Seed Data
app.post('/api/seed', async (req, res) => {
  const seedUsers = [
    { name: "Alex Rivera", email: "alex@co.io", role: "admin", avatar: "AR", color: "#6366f1" },
    { name: "Sam Chen",   email: "sam@co.io",  role: "member", avatar: "SC", color: "#06b6d4" },
    { name: "Jordan Lee", email: "j@co.io",    role: "member", avatar: "JL", color: "#f59e0b" },
    { name: "Maya Patel", email: "m@co.io",    role: "member", avatar: "MP", color: "#10b981" },
  ];

  if (isConnected) {
    try {
      await User.deleteMany({});
      await Project.deleteMany({});
      await Task.deleteMany({});
      const users = await User.insertMany(seedUsers);
      const projects = await Project.insertMany([
        { name: "Phoenix Redesign", description: "Full product redesign", color: "#6366f1", ownerId: users[0]._id, members: [users[0]._id, users[1]._id, users[2]._id] },
        { name: "API v3 Migration", description: "Backend modernization", color: "#06b6d4", ownerId: users[0]._id, members: [users[0]._id, users[2]._id, users[3]._id] },
      ]);
      await Task.insertMany([
        { title: "Wireframe dashboard", desc: "Create wireframes", projectId: projects[0]._id, assigneeId: users[1]._id, status: "in-progress", priority: "high", createdBy: users[0]._id },
        { title: "Auth endpoints", desc: "JWT logic", projectId: projects[1]._id, assigneeId: users[3]._id, status: "done", priority: "high", createdBy: users[0]._id },
      ]);
      return res.json({ message: "Seeded to MongoDB" });
    } catch (err) {
      console.error("Seed error, falling back to memory:", err.message);
    }
  }

  // Memory Fallback
  MOCK_DB.users = seedUsers.map(u => ({ ...u, _id: Math.random().toString(36).slice(2, 10) }));
  MOCK_DB.projects = [
    { _id: "p1", name: "Phoenix Redesign", description: "Full product redesign", color: "#6366f1", ownerId: MOCK_DB.users[0]._id, members: [MOCK_DB.users[0]._id] },
  ];
  MOCK_DB.tasks = [
    { _id: "t1", title: "Review components", projectId: "p1", assigneeId: MOCK_DB.users[0]._id, status: "in-progress", priority: "high" }
  ];
  res.json({ message: "Seeded to Memory Mode" });
});

// Users
app.get('/api/users', async (req, res) => {
  if (isConnected) {
    try { return res.json(await User.find()); } catch(e) {}
  }
  res.json(MOCK_DB.users);
});

app.post('/api/users', async (req, res) => {
  if (isConnected) {
    try { const u = new User(req.body); await u.save(); return res.json(u); } catch(e) {}
  }
  const u = { ...req.body, _id: Math.random().toString(36).slice(2, 10) };
  MOCK_DB.users.push(u);
  res.json(u);
});

app.put('/api/users/:id', async (req, res) => {
  if (isConnected) {
    try { const u = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }); return res.json(u); } catch(e) {}
  }
  MOCK_DB.users = MOCK_DB.users.map(u => u._id === req.params.id ? { ...u, ...req.body } : u);
  res.json(MOCK_DB.users.find(u => u._id === req.params.id));
});

// Projects
app.get('/api/projects', async (req, res) => {
  if (isConnected) {
    try { return res.json(await Project.find()); } catch(e) {}
  }
  res.json(MOCK_DB.projects);
});

app.post('/api/projects', async (req, res) => {
  if (isConnected) {
    try { const p = new Project(req.body); await p.save(); return res.json(p); } catch(e) {}
  }
  const p = { ...req.body, _id: Math.random().toString(36).slice(2, 10) };
  MOCK_DB.projects.push(p);
  res.json(p);
});

// Tasks
app.get('/api/tasks', async (req, res) => {
  if (isConnected) {
    try { return res.json(await Task.find()); } catch(e) {}
  }
  res.json(MOCK_DB.tasks);
});

app.post('/api/tasks', async (req, res) => {
  if (isConnected) {
    try { const t = new Task(req.body); await t.save(); return res.json(t); } catch(e) {}
  }
  const t = { ...req.body, _id: Math.random().toString(36).slice(2, 10) };
  MOCK_DB.tasks.push(t);
  res.json(t);
});

app.put('/api/tasks/:id', async (req, res) => {
  if (isConnected) {
    try { const t = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }); return res.json(t); } catch(e) {}
  }
  MOCK_DB.tasks = MOCK_DB.tasks.map(t => t._id === req.params.id ? { ...t, ...req.body } : t);
  res.json(MOCK_DB.tasks.find(t => t._id === req.params.id));
});

app.delete('/api/tasks/:id', async (req, res) => {
  if (isConnected) {
    try { await Task.findByIdAndDelete(req.params.id); return res.json({ success: true }); } catch(e) {}
  }
  MOCK_DB.tasks = MOCK_DB.tasks.filter(t => t._id !== req.params.id);
  res.json({ success: true });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
