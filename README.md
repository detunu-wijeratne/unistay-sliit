🏠 UniStay – Student Accommodation Management System

A modern MERN stack web application designed to simplify how students find and book accommodations near universities.

📌 Overview

UniStay is a full-stack web application that helps students easily discover, compare, and book boarding places or hostels.
It also allows property owners and administrators to manage listings, bookings, and services efficiently.

🚀 Features
🎓 Student Module
🔐 Secure Registration & Login (JWT Authentication)
🔍 Browse available accommodations
🏠 View property details (price, location, facilities)
🍽️ Explore meal plans
🛎️ View additional services
📅 Book rooms بسهولة
📖 Manage bookings
🏢 Property Owner Module
➕ Add and manage properties
✏️ Update property details
📊 Track bookings
🛠️ Admin Module
👥 Manage users
🏠 Manage properties
📋 Monitor bookings
⚙️ System control

🧱 Tech Stack
  Technology	      Description
  MongoDB	           NoSQL database
  Express.js	       Backend framework
  React.js	         Frontend UI
  Node.js	           Server runtime
  JWT	               Authentication

🏗️ System Architecture
Frontend (React)
        ↓
 REST API Requests
        ↓
Backend (Node.js + Express)
        ↓
Database (MongoDB)

📂 Project Structure
unistay/
│
├── frontend/        # React frontend
│
├── backend/
│   ├── controllers/ # Business logic
│   ├── models/      # Database schemas
│   ├── routes/      # API routes
│   ├── middleware/  # Authentication
│   └── index.js     # Server entry point
│
└── README.md

🔐 Authentication Flow
User logs in
  1.Server generates JWT token
  2.Token sent to frontend
  3.Token used for secure requests
  4.Backend verifies token before access

⚙️ Installation & Setup

1️⃣ Clone the repository
    git clone https://github.com/your-username/unistay.git
    cd unistay

2️⃣ Install dependencies
    Backend
    cd backend
    npm install
    Frontend
    cd frontend
    npm install

3️⃣ Environment Variables

  Create a .env file inside backend/
  
  PORT=5000
  MONGO_URI=your_mongodb_connection
  JWT_SECRET=your_secret_key

4️⃣ Run the project
  Backend
  npm run dev
  Frontend
  npm start
  
🌱 Database Seeding
To populate sample data:
    npm run seed
    
🔄 API Endpoints (Examples)
  POST   /api/auth/register
  POST   /api/auth/login
  GET    /api/properties
  POST   /api/bookings

🎯 Project Goal

To build a user-friendly and secure platform that:
  Simplifies accommodation search
  Reduces manual effort
  Provides centralized booking management
