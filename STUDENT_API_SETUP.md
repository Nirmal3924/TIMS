# Student Management API Setup Guide

## 📋 Overview
Complete Student Management system with Backend (Node.js/Express/Prisma/PostgreSQL) and Frontend (Next.js/Axios/Zustand).

## 🗄️ Database Setup

### 1. Install PostgreSQL
Make sure PostgreSQL is installed and running on your system.

### 2. Create Database
```bash
psql -U postgres
CREATE DATABASE tims_db;
\q
```

### 3. Configure Environment Variables

**Backend (.env):**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/tims_db?schema=public"
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

## 🚀 Backend Setup

### 1. Install Dependencies
```bash
cd Backend
npm install
```

### 2. Run Prisma Migrations
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 3. Start Backend Server
```bash
npm start
# or for development with auto-reload
npx nodemon src/server.js
```

Backend will run on: `http://localhost:5000`

## 🌐 Frontend Setup

### 1. Install Dependencies (if not already installed)
```bash
cd Frontend
npm install
```

### 2. Start Frontend Server
```bash
npm run dev
```

Frontend will run on: `http://localhost:3000`

## 📡 API Endpoints

### Base URL: `http://localhost:5000/api/v1/students`

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/students` | Get all students (paginated) | ✅ Yes | All |
| GET | `/students/stats` | Get student statistics | ✅ Yes | All |
| GET | `/students/:id` | Get student by ID | ✅ Yes | All |
| POST | `/students` | Create new student | ✅ Yes | ADMIN |
| PUT | `/students/:id` | Update student | ✅ Yes | ADMIN |
| PATCH | `/students/:id/status` | Update student status | ✅ Yes | ADMIN |
| DELETE | `/students/:id` | Delete student | ✅ Yes | ADMIN |
| DELETE | `/students/bulk` | Bulk delete students | ✅ Yes | ADMIN |
| GET | `/students/batch/:batch` | Get students by batch | ✅ Yes | All |
| GET | `/students/course/:course` | Get students by course | ✅ Yes | All |

## 🔧 API Usage Examples

### Get All Students (with pagination & search)
```javascript
// Query Parameters: page, limit, search, status
GET /api/v1/students?page=1&limit=10&search=Rahul&status=Active
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "studentId": "STU001",
      "fullName": "Rahul Sharma",
      "email": "rahul.sharma@email.com",
      "phone": "+91 9876543210",
      "college": "Delhi Technological University",
      "course": "Full Stack Development",
      "batch": "BATCH-2025-01",
      "status": "Active",
      "joiningDate": "2025-01-15T00:00:00.000Z",
      "createdAt": "2025-01-15T00:00:00.000Z",
      "updatedAt": "2025-01-15T00:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

### Create New Student
```javascript
POST /api/v1/students
Content-Type: application/json
Authorization: Bearer <token>

{
  "fullName": "John Doe",
  "email": "john.doe@email.com",
  "phone": "+91 9876543210",
  "college": "IIT Delhi",
  "course": "Data Science",
  "batch": "BATCH-2025-02"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "studentId": "STU002",
    "fullName": "John Doe",
    "email": "john.doe@email.com",
    "phone": "+91 9876543210",
    "college": "IIT Delhi",
    "course": "Data Science",
    "batch": "BATCH-2025-02",
    "status": "Active",
    "joiningDate": "2025-01-20T00:00:00.000Z",
    "createdAt": "2025-01-20T00:00:00.000Z",
    "updatedAt": "2025-01-20T00:00:00.000Z"
  },
  "message": "Student created successfully"
}
```

### Update Student
```javascript
PUT /api/v1/students/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "fullName": "John Doe Updated",
  "phone": "+91 9876543999",
  "status": "Inactive"
}
```

### Delete Student
```javascript
DELETE /api/v1/students/:id
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Student deleted successfully"
}
```

### Get Student Statistics
```javascript
GET /api/v1/students/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "active": 35,
    "inactive": 5,
    "completed": 10
  }
}
```

## 📦 Frontend Integration

### Using Student Service in Components

```javascript
import studentService from '@/services/student.service';

// Get all students
const fetchStudents = async () => {
  try {
    const result = await studentService.getAllStudents(1, 10, '', 'Active');
    console.log(result.data);
    console.log(result.pagination);
  } catch (error) {
    console.error(error.message);
  }
};

// Create student
const createStudent = async (studentData) => {
  try {
    const result = await studentService.createStudent(studentData);
    console.log(result.message);
  } catch (error) {
    console.error(error.message);
  }
};

// Delete student
const deleteStudent = async (id) => {
  try {
    const result = await studentService.deleteStudent(id);
    console.log(result.message);
  } catch (error) {
    console.error(error.message);
  }
};
```

## 🗃️ Database Schema

### Student Model
```prisma
model Student {
  id          String   @id @default(uuid())
  studentId   String   @unique @map("student_id")
  fullName    String   @map("full_name")
  email       String   @unique
  phone       String
  college     String
  course      String
  batch       String
  status      String   @default("Active")
  joiningDate DateTime @map("joining_date") @default(now())
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## 🔐 Authentication

All endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

Write operations (POST, PUT, DELETE) require ADMIN role.

## 🛠️ Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in .env file
- Ensure database exists

### Prisma Client Not Generated
```bash
npx prisma generate
```

### Migration Issues
```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Re-run migrations
npx prisma migrate dev
```

### CORS Issues
Ensure backend CORS is configured to allow frontend URL.

## 📝 Notes

1. Student ID is auto-generated (STU001, STU002, etc.)
2. Joining date is set automatically on creation
3. Email must be unique
4. Status can be: Active, Inactive, or Completed
5. Pagination default: page=1, limit=10
6. Search is case-insensitive across name, email, studentId, and course

## 🎯 Next Steps

1. Update your `.env` files with actual database credentials
2. Run `npx prisma migrate dev` to create database tables
3. Start both backend and frontend servers
4. Test the API endpoints using Postman or your frontend
5. Integrate the student service with your existing components

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/)
- [Axios Documentation](https://axios-http.com/)
- [Next.js Documentation](https://nextjs.org/docs)
