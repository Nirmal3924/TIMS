# 🚀 Batch Management Setup & Migration Guide

## ✅ **Current Status:**

All batch management components are already integrated:
- ✅ **Repository:** `backend/src/repositories/batch.repository.js` (695 lines)
- ✅ **Routes:** `backend/src/routes/batch.routes.js` (154 lines, 36 endpoints)
- ✅ **Central Router:** Already bound at `/api/v1/batches`
- ✅ **Database Schema:** Batch model exists in `prisma/schema.prisma`

---

## 📋 **Setup Steps:**

### **Step 1: Generate Prisma Client**
```bash
cd Backend
npx prisma generate
```

**Output:**
```
✔ Generated Prisma Client (v7.x.x) to ./node_modules/@prisma/client
```

---

### **Step 2: Create Database Migration**
```bash
npx prisma migrate dev --name add_batch_management
```

**This will:**
1. Create a new migration file
2. Apply schema changes to database
3. Regenerate Prisma Client
4. Seed database (if seed file exists)

**Expected Output:**
```
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "tims_db"

Applying migration `20250201120000_add_batch_management`

The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20250201120000_add_batch_management/
      └─ migration.sql

Your database is now in sync with your schema.

✔ Generated Prisma Client (v7.x.x) to ./node_modules/@prisma/client
```

---

### **Step 3: View Database (Optional)**
```bash
npx prisma studio
```

**Opens:** http://localhost:5555

**You can:**
- View all tables
- Add/edit/delete records
- Run queries
- Explore relationships

---

### **Step 4: Test API Endpoints**

#### **Health Check:**
```bash
curl http://localhost:5000/api/v1/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "TIMS API is running",
  "timestamp": "2025-02-01T12:00:00.000Z",
  "version": "1.0.0"
}
```

#### **Get All Batches:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/v1/batches
```

#### **Get Batch Statistics:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/v1/batches/stats
```

---

## 🗄️ **Database Schema:**

### **Batch Model:**
```prisma
model Batch {
  id               String    @id @default(uuid())
  batchCode        String    @unique @map("batch_code")
  courseId         String    @map("course_id")
  course           Course    @relation(fields: [courseId], references: [id])
  trainerId        String?   @map("trainer_id")
  trainer          Trainer?  @relation(fields: [trainerId], references: [id])
  startDate        DateTime  @map("start_date")
  endDate          DateTime  @map("end_date")
  status           String    @default("Active")
  maxStudents      Int       @map("max_students") @default(30)
  currentStudents  Int       @map("current_students") @default(0)
  timing           String?
  daysOfWeek       String    @map("days_of_week")
  roomNumber       String?   @map("room_number")
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  // Relations
  attendances      Attendance[]
  enrollments      Enrollment[]
  assignments      Assignment[]

  @@map("batches")
}
```

---

## 🔗 **Relationships:**

```
Course 1───0..* Batch
Trainer 1───0..* Batch
Batch 1───0..* Attendance
Batch 1───0..* Enrollment
Batch 1───0..* Assignment
```

---

## 📊 **API Endpoints Summary:**

### **Statistics (5 endpoints):**
```
GET /api/v1/batches/stats
GET /api/v1/batches/stats/courses
GET /api/v1/batches/stats/enrollment-trend
GET /api/v1/batches/stats/average-size
GET /api/v1/batches/stats/capacity
```

### **READ (13 endpoints):**
```
GET /api/v1/batches
GET /api/v1/batches/search
GET /api/v1/batches/active
GET /api/v1/batches/upcoming
GET /api/v1/batches/ongoing
GET /api/v1/batches/completed
GET /api/v1/batches/available-seats
GET /api/v1/batches/course/:courseId
GET /api/v1/batches/trainer/:trainerId
GET /api/v1/batches/date-range
GET /api/v1/batches/code/:batchCode
GET /api/v1/batches/next-code
GET /api/v1/batches/:id
```

### **CREATE (2 endpoints):**
```
POST /api/v1/batches
POST /api/v1/batches/bulk
```

### **UPDATE (7 endpoints):**
```
PUT    /api/v1/batches/:id
PATCH  /api/v1/batches/:id
PATCH  /api/v1/batches/:id/status
PATCH  /api/v1/batches/:id/trainer
PATCH  /api/v1/batches/:id/increment-students
PATCH  /api/v1/batches/:id/decrement-students
PATCH  /api/v1/batches/bulk/status
```

### **DELETE (3 endpoints):**
```
DELETE /api/v1/batches/:id
DELETE /api/v1/batches/bulk
DELETE /api/v1/batches/:id/soft
```

### **Validation (3 endpoints):**
```
GET /api/v1/batches/validate/code/:batchCode
GET /api/v1/batches/:id/is-full
GET /api/v1/batches/:id/available-seats
```

### **Export (3 endpoints):**
```
GET /api/v1/batches/export/csv
GET /api/v1/batches/export/excel
GET /api/v1/batches/export/pdf
```

**Total: 36 endpoints**

---

## 🧪 **Testing with Postman/Thunder Client:**

### **1. Create Batch:**
```json
POST http://localhost:5000/api/v1/batches
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: application/json

Body:
{
  "batchCode": "BATCH-2025-015",
  "courseId": "course-uuid-here",
  "trainerId": "trainer-uuid-here",
  "startDate": "2025-03-01T00:00:00.000Z",
  "endDate": "2025-06-01T00:00:00.000Z",
  "maxStudents": 30,
  "timing": "10 AM - 1 PM",
  "daysOfWeek": "Mon,Wed,Fri",
  "roomNumber": "Room 101",
  "status": "Active"
}
```

### **2. Get All Batches:**
```json
GET http://localhost:5000/api/v1/batches?page=1&limit=10&status=Active
Headers:
  Authorization: Bearer YOUR_TOKEN
```

### **3. Get Batch by ID:**
```json
GET http://localhost:5000/api/v1/batches/BATCH_UUID
Headers:
  Authorization: Bearer YOUR_TOKEN
```

### **4. Update Batch Status:**
```json
PATCH http://localhost:5000/api/v1/batches/BATCH_UUID/status
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: application/json

Body:
{
  "status": "Completed"
}
```

### **5. Check Available Seats:**
```json
GET http://localhost:5000/api/v1/batches/BATCH_UUID/available-seats
Headers:
  Authorization: Bearer YOUR_TOKEN
```

---

## 🔄 **Migration Commands Reference:**

### **Create Migration:**
```bash
npx prisma migrate dev --name migration_name
```

### **Apply Pending Migrations:**
```bash
npx prisma migrate deploy
```

### **Reset Database:**
```bash
npx prisma migrate reset
```
⚠️ **Warning:** This will delete all data!

### **View Migration History:**
```bash
npx prisma migrate status
```

### **Resolve Migration Issues:**
```bash
npx prisma migrate resolve --applied 20250201120000_migration_name
npx prisma migrate resolve --rolled-back 20250201120000_migration_name
```

---

## 🐛 **Troubleshooting:**

### **Error: Prisma Client not generated**
```bash
npx prisma generate
```

### **Error: Database connection failed**
Check `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/tims_db"
```

### **Error: Migration failed**
```bash
# Check migration status
npx prisma migrate status

# Reset and reapply
npx prisma migrate reset
npx prisma migrate dev
```

### **Error: Route not found**
1. Check if server is running
2. Verify route in `backend/src/routes/index.js`
3. Check for typos in URL
4. Ensure authentication token is valid

---

## 📝 **Next Steps After Migration:**

### **1. Create Batch Controller:**
```javascript
// backend/src/controllers/batch.controller.js
const batchRepository = require('../repositories/batch.repository');

class BatchController {
  async getAllBatches(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '', status = '', courseId = '' } = req.query;
      const result = await batchRepository.getAllBatches(page, limit, search, status, courseId);
      res.json({
        success: true,
        data: result.batches,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ... other controller methods
}

module.exports = new BatchController();
```

### **2. Create Batch Service (Optional):**
```javascript
// backend/src/services/batch.service.js
// Add business logic layer if needed
```

### **3. Create Frontend Service:**
```javascript
// frontend/src/services/batch.service.js
import api from './api';

class BatchService {
  async getAllBatches(page = 1, limit = 10, search = '', status = '') {
    const response = await api.get('/batches', {
      params: { page, limit, search, status },
    });
    return response.data;
  }

  // ... other service methods
}

export default new BatchService();
```

### **4. Create Zustand Store:**
```javascript
// frontend/src/store/batch.store.js
import { create } from 'zustand';
import batchService from '@/services/batch.service';

const useBatchStore = create((set, get) => ({
  batches: [],
  isLoading: false,
  error: null,
  
  fetchBatches: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const result = await batchService.getAllBatches(page, 10, filters.search, filters.status);
      set({ batches: result.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // ... other store methods
}));

export default useBatchStore;
```

---

## ✅ **Checklist:**

- [x] Repository created (695 lines)
- [x] Routes created (154 lines, 36 endpoints)
- [x] Routes integrated in central router
- [x] Database schema defined
- [x] Relationships configured
- [ ] Prisma client generated
- [ ] Migration created and applied
- [ ] Controller created
- [ ] Service created (optional)
- [ ] Frontend service created
- [ ] Frontend store created
- [ ] Frontend pages created
- [ ] API endpoints tested

---

## 🎉 **Status:**

**Backend Infrastructure:** ✅ COMPLETE  
**Ready for:** Migration & Controller Creation

Run `npx prisma migrate dev` to apply the schema changes! 🚀
