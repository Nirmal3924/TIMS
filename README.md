# 🎓 TIMS - Training & Internship Management System

TIMS is a comprehensive, enterprise-grade **Training & Internship Management System** designed to streamline student onboarding, course scheduling, batch management, trainer allocation, attendance tracking, fee collection, project evaluations, and certificate issuance.

Built using a modern decoupled architecture, TIMS combines a high-performance **Node.js/Express** backend with a responsive, dynamic **Next.js** frontend.

---

## 📸 System Screenshot

Here is a preview of the TIMS Home/Dashboard interface:

![TIMS Home Dashboard](Frontend/public/HOME.jpeg)

---

## 🚀 Key Features

### 🔐 1. Authentication & Security
*   **Role-Based Access Control (RBAC):** Custom levels of access for `ADMIN`, `HR`, `TRAINER`, and `STUDENT`.
*   **Secure Authentication:** Secure JWT-based session management, hashed passwords, rate limiting, and security headers (Helmet).
*   **Audit Logging:** Detailed tracking of critical actions across the system.

### 👥 2. Student & Trainer Management
*   **Profiles:** Complete profile management for students and trainers, including document uploads (profile photos, leaves, materials).
*   **Enrollments:** Structured registration flow linked to specific courses and batches.

### 📚 3. Courses & Batches
*   **Course Catalog:** Easy creation and classification of courses.
*   **Batch Scheduling:** Flexible scheduling and management of batches.

### 📝 4. Attendance Tracking
*   **Daily Log:** Live attendance capturing with automated locking jobs (via BullMQ/Redis).
*   **Visual Reports:** Instant visual summaries of student and batch attendance rates.

### 💳 5. Fee & Payment Management
*   **Fee Structures:** Tailored installment configurations.
*   **Razorpay Integration:** Secure payment gateway integration.
*   **Automated Reminders:** Automated fee reminder notifications.

### 🛠️ 6. Projects & Evaluations
*   **Assignments:** Distribution of projects/assignments to students.
*   **Submissions:** Easy submission portal for students.
*   **Grading:** Evaluation dashboard for trainers and admins to grade student work.

### 📜 7. Certificate Issuance
*   **Verification:** Automatic or manual issuance of certificates upon course completion.
*   **Public Verification:** Unique URLs/IDs to verify certificates.

### 💬 8. Notifications & Real-Time Communication
*   **WebSockets:** Real-time system notifications and messaging powered by Socket.IO.

---

## 🛠️ Technology Stack

### **Frontend**
*   **Framework:** Next.js (React)
*   **State Management:** Zustand
*   **Styling:** Tailwind CSS (Vanilla PostCSS)
*   **Animations:** Framer Motion
*   **Charts & Analytics:** ApexCharts
*   **HTTP Client:** Axios (with custom request/response interceptors)
*   **Real-time Communication:** Socket.IO Client

### **Backend**
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database ORM:** Sequelize (PostgreSQL)
*   **Job Queue:** BullMQ / Redis (for background workers and email queueing)
*   **File Uploads:** Multer (categorized storage rules)
*   **Validation:** Joi / Zod
*   **Logging:** Winston & Morgan

---

## ⚙️ Setup & Installation

### Prerequisites
*   **Node.js** (v18+ recommended)
*   **PostgreSQL** database
*   **Redis** server (for queues and caching)

---

### 1. Database Setup

1.  Create a PostgreSQL database:
    ```bash
    psql -U postgres -c "CREATE DATABASE tims_db;"
    ```

2.  Configure database connection URLs in your environment files.

---

### 2. Backend Setup

1.  Navigate to the Backend directory:
    ```bash
    cd Backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure environment variables by creating a `.env` file:
    ```env
    PORT=5000
    NODE_ENV=development
    DATABASE_URL="postgresql://username:password@localhost:5432/tims_db"
    JWT_SECRET="your-super-secret-jwt-key"
    REDIS_HOST="127.0.0.1"
    REDIS_PORT=6379
    ```
4.  Run database synchronization scripts:
    ```bash
    npm run migrate
    # or run custom setup script
    node scripts/db_sync_and_seed.js
    ```
5.  Start the backend development server:
    ```bash
    npm run dev
    ```

---

### 3. Frontend Setup

1.  Navigate to the Frontend directory:
    ```bash
    cd ../Frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure environment variables by creating a `.env.local` file:
    ```env
    NEXT_PUBLIC_API_URL="http://localhost:5000/api/v1"
    ```
4.  Start the Next.js development server:
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

---

## 📡 API Reference & Documentation

For detailed guides, please refer to:
*   [Student Management API Guide](STUDENT_API_SETUP.md)
*   [Frontend Zustand Store Documentation](Frontend/ZUSTAND_STORE_DOCS.md)
*   [API Client Configuration](Frontend/API_CLIENT_DOCS.md)
*   [Student Service Layer Documentation](Frontend/STUDENT_SERVICE_DOCS.md)
