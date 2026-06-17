# 📚 Student API Service Documentation

## 📦 **Service Location:**
`frontend/src/services/student.service.js`

---

## 🎯 **Overview:**

This service provides a complete interface to interact with the Student Management API endpoints. It wraps all HTTP calls with proper error handling using the centralized Axios instance.

---

## 📊 **1. STATISTICS & ANALYTICS (5 Methods)**

### **Get Overall Statistics:**
```javascript
import studentService from '@/services/student.service';

const stats = await studentService.getStudentStats();
// Returns: { total: 1234, active: 1000, inactive: 100, completed: 134 }
```

### **Get Students by Course Stats:**
```javascript
const courseStats = await studentService.getStudentsByCourseStats();
// Returns: [
//   { course: 'Full Stack Development', count: 450 },
//   { course: 'Data Science', count: 320 },
//   ...
// ]
```

### **Get Students by Batch Stats:**
```javascript
const batchStats = await studentService.getStudentsByBatchStats();
// Returns: [
//   { batch: 'BATCH-2025-01', count: 150 },
//   { batch: 'BATCH-2025-02', count: 120 },
//   ...
// ]
```

### **Get Students by College Stats:**
```javascript
const collegeStats = await studentService.getStudentsByCollegeStats();
// Returns: Top 10 colleges with student counts
```

### **Get Enrollment Trend:**
```javascript
const trend = await studentService.getEnrollmentTrend(12); // Last 12 months
// Returns: {
//   '2025-01': 45,
//   '2025-02': 52,
//   '2025-03': 38,
//   ...
// }
```

---

## 🔍 **2. READ OPERATIONS (12 Methods)**

### **Get All Students (Paginated):**
```javascript
const result = await studentService.getAllStudents(
  page = 1,
  limit = 10,
  search = 'Rahul',
  status = 'Active',
  course = 'Full Stack',
  batch = 'BATCH-2025-01'
);
// Returns: {
//   data: [...],
//   pagination: { page: 1, limit: 10, total: 100, totalPages: 10 }
// }
```

### **Advanced Search:**
```javascript
const students = await studentService.advancedSearch({
  search: 'John',
  status: 'Active',
  course: 'Data Science',
  batch: 'BATCH-2025-02',
  college: 'IIT Delhi',
  dateFrom: '2025-01-01',
  dateTo: '2025-12-31'
});
```

### **Get Student by ID (Detailed):**
```javascript
const student = await studentService.getStudentById('student-uuid');
// Returns: Student with attendances, fees, projects, certificates
```

### **Get Student by Email:**
```javascript
const student = await studentService.getStudentByEmail('john@email.com');
```

### **Get Student by Student ID:**
```javascript
const student = await studentService.getStudentByStudentId('STU001');
```

### **Get Students by Batch:**
```javascript
const students = await studentService.getStudentsByBatch('BATCH-2025-01');
```

### **Get Students by Course:**
```javascript
const students = await studentService.getStudentsByCourse('Full Stack Development');
```

### **Get Students by College:**
```javascript
const students = await studentService.getStudentsByCollege('IIT Delhi');
```

### **Get Active Students:**
```javascript
const activeStudents = await studentService.getActiveStudents();
```

### **Get Students with Pending Fees:**
```javascript
const pendingStudents = await studentService.getStudentsWithPendingFees();
// Returns: Students with unpaid fees
```

### **Get Students by Date Range:**
```javascript
const students = await studentService.getStudentsByDateRange(
  '2025-01-01',
  '2025-12-31'
);
```

### **Get Next Student ID:**
```javascript
const nextId = await studentService.getNextStudentId();
// Returns: 'STU009' (auto-incremented)
```

---

## ➕ **3. CREATE OPERATIONS (3 Methods)**

### **Create Single Student:**
```javascript
const newStudent = await studentService.createStudent({
  fullName: 'John Doe',
  email: 'john@email.com',
  phone: '+91 9876543210',
  college: 'IIT Delhi',
  course: 'Full Stack Development',
  batch: 'BATCH-2025-02',
  address: '123 Main Street',
  city: 'New Delhi',
  state: 'Delhi',
  pincode: '110001'
});
```

### **Bulk Create Students:**
```javascript
const students = [
  {
    fullName: 'John Doe',
    email: 'john@email.com',
    phone: '+91 9876543210',
    college: 'IIT Delhi',
    course: 'Full Stack',
    batch: 'BATCH-2025-01'
  },
  {
    fullName: 'Jane Smith',
    email: 'jane@email.com',
    phone: '+91 9876543211',
    college: 'DTU',
    course: 'Data Science',
    batch: 'BATCH-2025-01'
  }
];

const result = await studentService.bulkCreateStudents(students);
// Returns: { count: 2 } (number of students created)
```

### **Import Students from File:**
```javascript
const formData = new FormData();
formData.append('file', selectedFile); // CSV or Excel file

const result = await studentService.importStudents(formData);
// Returns: { success: true, imported: 50, failed: 2, errors: [...] }
```

---

## ✏️ **4. UPDATE OPERATIONS (6 Methods)**

### **Complete Update (PUT):**
```javascript
const updated = await studentService.updateStudent('student-uuid', {
  fullName: 'John Doe Updated',
  email: 'john.new@email.com',
  phone: '+91 9876543210',
  college: 'IIT Bombay',
  course: 'Data Science',
  batch: 'BATCH-2025-03'
});
```

### **Partial Update (PATCH):**
```javascript
const updated = await studentService.updateStudentPartial('student-uuid', {
  phone: '+91 9999999999',
  city: 'Mumbai'
});
```

### **Update Status:**
```javascript
await studentService.updateStudentStatus('student-uuid', 'Completed');
// Status options: 'Active', 'Inactive', 'Completed'
```

### **Update Batch:**
```javascript
await studentService.updateStudentBatch('student-uuid', 'BATCH-2025-03');
```

### **Update Course:**
```javascript
await studentService.updateStudentCourse('student-uuid', 'Data Science');
```

### **Bulk Update Status:**
```javascript
const studentIds = ['id1', 'id2', 'id3'];
await studentService.bulkUpdateStatus(studentIds, 'Inactive');
```

---

## 🗑️ **5. DELETE OPERATIONS (3 Methods)**

### **Hard Delete:**
```javascript
await studentService.deleteStudent('student-uuid');
// Permanently deletes student
```

### **Bulk Delete:**
```javascript
const studentIds = ['id1', 'id2', 'id3'];
await studentService.bulkDeleteStudents(studentIds);
```

### **Soft Delete (Set Inactive):**
```javascript
await studentService.softDeleteStudent('student-uuid');
// Sets status to 'Inactive' instead of deleting
```

---

## ✅ **6. VALIDATION (2 Methods)**

### **Validate Email:**
```javascript
const result = await studentService.validateEmail('john@email.com');
// Returns: { exists: true/false, message: '...' }
```

### **Validate Student ID:**
```javascript
const result = await studentService.validateStudentId('STU001');
// Returns: { exists: true/false, message: '...' }
```

---

## 📤 **7. EXPORT OPERATIONS (3 Methods + 1 Helper)**

### **Export as CSV:**
```javascript
const csvBlob = await studentService.exportCSV({
  status: 'Active',
  course: 'Full Stack',
  batch: 'BATCH-2025-01'
});

// Download the file
studentService.downloadFile(csvBlob, 'students.csv');
```

### **Export as Excel:**
```javascript
const excelBlob = await studentService.exportExcel({
  status: 'Active'
});

studentService.downloadFile(excelBlob, 'students.xlsx');
```

### **Export as PDF:**
```javascript
const pdfBlob = await studentService.exportPDF({
  status: 'Completed'
});

studentService.downloadFile(pdfBlob, 'students.pdf');
```

---

## 🎯 **Complete Usage Examples:**

### **Example 1: Fetch and Display Students:**
```javascript
import { useState, useEffect } from 'react';
import studentService from '@/services/student.service';

function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async (page = 1) => {
    try {
      setLoading(true);
      const response = await studentService.getAllStudents(page, 10, '', 'Active');
      setStudents(response.data);
      setPagination(response.pagination);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {students.map(student => (
        <div key={student.id}>{student.fullName}</div>
      ))}
    </div>
  );
}
```

### **Example 2: Create Student with Validation:**
```javascript
async function handleCreateStudent(formData) {
  try {
    // Validate email first
    const emailCheck = await studentService.validateEmail(formData.email);
    if (emailCheck.exists) {
      alert('Email already exists!');
      return;
    }

    // Create student
    const newStudent = await studentService.createStudent(formData);
    alert('Student created successfully!');
    
    // Refresh list
    fetchStudents();
  } catch (error) {
    if (error.type === 'VALIDATION_ERROR') {
      // Show field-specific errors
      console.error('Validation errors:', error.errors);
    } else {
      alert(error.message);
    }
  }
}
```

### **Example 3: Bulk Operations:**
```javascript
async function handleBulkDelete(selectedIds) {
  if (!confirm(`Delete ${selectedIds.length} students?`)) return;

  try {
    await studentService.bulkDeleteStudents(selectedIds);
    alert('Students deleted successfully!');
    fetchStudents();
  } catch (error) {
    alert(error.message);
  }
}

async function handleBulkStatusChange(selectedIds, newStatus) {
  try {
    await studentService.bulkUpdateStatus(selectedIds, newStatus);
    alert(`Status updated to ${newStatus}`);
    fetchStudents();
  } catch (error) {
    alert(error.message);
  }
}
```

### **Example 4: Export Data:**
```javascript
async function handleExport(format) {
  try {
    let blob, filename;

    switch (format) {
      case 'csv':
        blob = await studentService.exportCSV({ status: 'Active' });
        filename = 'students.csv';
        break;
      case 'excel':
        blob = await studentService.exportExcel({ status: 'Active' });
        filename = 'students.xlsx';
        break;
      case 'pdf':
        blob = await studentService.exportPDF({ status: 'Active' });
        filename = 'students.pdf';
        break;
    }

    studentService.downloadFile(blob, filename);
  } catch (error) {
    alert('Export failed: ' + error.message);
  }
}
```

### **Example 5: Import Students:**
```javascript
async function handleFileImport(file) {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const result = await studentService.importStudents(formData);
    
    alert(`Imported: ${result.imported}, Failed: ${result.failed}`);
    
    if (result.errors && result.errors.length > 0) {
      console.error('Import errors:', result.errors);
    }

    fetchStudents();
  } catch (error) {
    alert('Import failed: ' + error.message);
  }
}
```

---

## 📊 **Response Formats:**

### **List Response:**
```javascript
{
  success: true,
  data: [
    {
      id: 'uuid',
      studentId: 'STU001',
      fullName: 'John Doe',
      email: 'john@email.com',
      phone: '+91 9876543210',
      college: 'IIT Delhi',
      course: 'Full Stack',
      batch: 'BATCH-2025-01',
      status: 'Active',
      joiningDate: '2025-01-15T00:00:00.000Z',
      createdAt: '2025-01-15T00:00:00.000Z',
      updatedAt: '2025-01-15T00:00:00.000Z'
    }
  ],
  pagination: {
    page: 1,
    limit: 10,
    total: 100,
    totalPages: 10
  }
}
```

### **Single Student Response:**
```javascript
{
  success: true,
  data: {
    id: 'uuid',
    studentId: 'STU001',
    fullName: 'John Doe',
    // ... other fields
    attendances: [...],
    fees: [...],
    projects: [...],
    certificates: [...]
  }
}
```

### **Success Response:**
```javascript
{
  success: true,
  message: 'Student created successfully',
  data: { ... }
}
```

---

## ⚠️ **Error Handling:**

All errors are automatically handled by the Axios interceptor and return:

```javascript
{
  message: 'Error message',
  type: 'ERROR_TYPE', // VALIDATION_ERROR, AUTH_ERROR, etc.
  errors: { ... } // Field-specific errors (for 422)
}
```

### **Error Handling Example:**
```javascript
try {
  await studentService.createStudent(data);
} catch (error) {
  switch (error.type) {
    case 'VALIDATION_ERROR':
      console.error('Field errors:', error.errors);
      break;
    case 'AUTH_ERROR':
      // Redirect to login
      break;
    case 'NETWORK_ERROR':
      alert('No internet connection');
      break;
    default:
      alert(error.message);
  }
}
```

---

## 🎨 **Best Practices:**

### **1. Always Use Try-Catch:**
```javascript
// ✅ Good
try {
  const students = await studentService.getAllStudents();
  setStudents(students.data);
} catch (error) {
  setError(error.message);
}

// ❌ Bad - No error handling
const students = await studentService.getAllStudents();
```

### **2. Show Loading States:**
```javascript
const [loading, setLoading] = useState(false);

async function fetchData() {
  setLoading(true);
  try {
    const response = await studentService.getAllStudents();
    setData(response.data);
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}
```

### **3. Use with Zustand Store:**
```javascript
import useStudentStore from '@/store/studentStore';

function StudentComponent() {
  const { students, fetchStudents } = useStudentStore();

  useEffect(() => {
    fetchStudents(1);
  }, []);

  return (
    <div>
      {students.map(student => (
        <div key={student.id}>{student.fullName}</div>
      ))}
    </div>
  );
}
```

---

## 📁 **File Structure:**

```
frontend/src/services/
├── api.js                  ✅ Axios instance
├── student.service.js      ✅ Complete student API ✅
├── auth.service.js         ✅ Authentication
├── trainer.service.js      ✅ Trainer operations
└── attendance.service.js   ✅ Attendance tracking
```

---

## ✅ **Checklist:**

- [x] Statistics methods (5)
- [x] Read operations (12)
- [x] Create operations (3)
- [x] Update operations (6)
- [x] Delete operations (3)
- [x] Validation methods (2)
- [x] Export operations (3 + 1 helper)
- [x] Error handling integrated
- [x] JSDoc comments
- [x] Singleton pattern
- [x] File upload support
- [x] Blob download support

---

## 🎉 **Status: COMPLETE**

The Student API Service is now production-ready with **35+ methods** covering all backend endpoints!
