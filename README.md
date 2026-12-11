# 🔧 FixNear – Home Repair Service Platform

FixNear is a MERN Stack-based home repair service platform that connects users with nearby mechanics and technicians. Users can find mechanics, book repair services, track booking status, communicate with mechanics, and get AI-powered repair assistance.

## 🌐 Live Demo

**Frontend:** https://repair-fronted.vercel.app/

**GitHub Repository:** https://github.com/Vishal1535/RepairSetu

## ✨ Features

### 👤 User Features
- User Registration and Login with OTP Verification.
- Forgot Password and Reset Password.
- Find nearby mechanics based on location.
- Browse available repair services.
- Book mechanics for repair services.
- Manage and track bookings.
- Chat with mechanics.
- Upload and share images in chat.
- Submit reviews and ratings.
- Update user profile.

### 🔧 Mechanic Features
- Mechanic Registration and Authentication.
- Manage profile and services.
- Receive and manage booking requests.
- Accept or reject bookings.
- Update booking status.
- Communicate with customers.

### 🛡️ Admin Features
- Admin authentication.
- Dashboard with platform statistics.
- Manage users and mechanics.
- Monitor and manage bookings.

### 🤖 FixNear AI
- AI-powered repair assistance.
- Understands common home appliance problems.
- Provides possible causes and troubleshooting advice.
- Suggests when professional mechanic assistance is needed.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Redux Toolkit
- React Router DOM
- Tailwind CSS
- DaisyUI
- Lucide React
- Axios

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer
- Cloudinary
- Nodemailer

**Additional Technologies**
- Groq AI API
- Socket.IO (if applicable)
- Geolocation API
- GeoJSON
- Razorpay (if applicable)

## 📍 Location-Based Mechanic Search

FixNear uses geolocation and MongoDB's 2dsphere geospatial indexing to find mechanics near the user's location.

## 🔐 Security
- JWT-based authentication.
- HTTP-only cookies.
- Role-based authorization.
- OTP verification.
- Protected API routes.

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vishal1535/RepairSetu.git
cd RepairSetu
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file and configure your environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GROQ_API_KEY=your_groq_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

## 👨‍💻 Developer

**Vishal Chaitu Gupta**

- GitHub: https://github.com/Vishal1535

## 🎯 Project Objective

The main objective of FixNear is to simplify the process of finding reliable repair professionals nearby and make home repair services more accessible through a single platform.

---

⭐ If you find this project useful, consider giving it a star!
