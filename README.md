# 🚀 TaskFlow: MERN Team Management App

A professional, full-stack team management application built with the MERN stack (MongoDB, Express, React, Node.js). This app allows teams to manage projects, assign tasks, and track progress in real-time.

## ✨ Features

- **Project Management**: Create and organize multiple projects with unique color coding.
- **Task Tracking**: Assign tasks, set priorities (High/Medium/Low), and update statuses.
- **Team Collaboration**: Manage team members and their roles.
- **Responsive UI**: Modern, dark-themed interface designed for visual excellence.
- **Robust Persistence**: Full MongoDB integration with a smart in-memory fallback for offline testing.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Vanilla CSS
- **Backend**: Node.js, Express
- **Database**: MongoDB Atlas (Mongoose)
- **State Management**: React Hooks (useState, useEffect)

## 🚦 Getting Started

### Prerequisites

- Node.js installed on your machine.
- A MongoDB Atlas account (or a local MongoDB instance).

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/jyotisingh1278/team-management.git
   cd team-management
   ```

2. **Install dependencies**:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the `backend/` directory and add:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```

4. **Run the app**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

## ☁️ Deployment

This project is optimized for deployment on **Railway**.

1. Connect your GitHub repository to Railway.
2. Add your `MONGO_URI` and `JWT_SECRET` in the Railway Variables tab.
3. Railway will automatically build and deploy the app using the root `package.json`.

## 👤 Author

**Jyoti Singh**
- GitHub: [@jyotisingh1278](https://github.com/jyotisingh1278)

---
*Created with ❤️ for better team productivity.*
