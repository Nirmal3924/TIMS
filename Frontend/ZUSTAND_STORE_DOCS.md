# 🏪 Zustand Student Store Documentation

## 📦 **Store Location:**
`frontend/src/store/student.store.js`

---

## 🎯 **Overview:**

This is a comprehensive Zustand store for managing student data with **pure async API flow**. All operations interact directly with the backend through the student service, eliminating local dummy data and ensuring real-time data synchronization.

---

## 📊 **State Structure:**

```javascript
{
  // Data
  students: [],                    // List of students
  selectedStudent: null,           // Currently selected student (for edit/delete)
  viewingStudent: null,            // Student being viewed
  
  // Loading States
  isLoading: false,                // Data fetching
  isSubmitting: false,             // Form submission
  isDeleting: false,               // Delete operation
  
  // Error States
  error: null,                     // General errors
  submitError: null,               // Form submission errors
  
  // Pagination
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  
  // Filters
  filters: {
    search: '',
    status: 'All',
    course: '',
    batch: '',
  },
  
  // Statistics
  stats: {
    total: 0,
    active: 0,
    inactive: 0,
    completed: 0,
  },
  
  // Selection
  selectedStudents: [],            // Multi-select IDs
  isSelectAll: false,              // Select all state
  
  // Modals
  isAddModalOpen: false,
  isEditModalOpen: false,
  isViewModalOpen: false,
  isDeleteModalOpen: false,
}
```

---

## 🔥 **Store Methods:**

### **1. STATISTICS & ANALYTICS (4 Methods)**

#### **fetchStats()**
```javascript
import useStudentStore from '@/store/student.store';

const { fetchStats, stats } = useStudentStore();

// Fetch overall statistics
await fetchStats();
console.log(stats); // { total: 1234, active: 1000, inactive: 100, completed: 134 }
```

#### **fetchCourseStats()**
```javascript
const { fetchCourseStats } = useStudentStore();

const courseDistribution = await fetchCourseStats();
// Returns: [{ course: 'Full Stack', count: 450 }, ...]
```

#### **fetchBatchStats()**
```javascript
const batchDistribution = await fetchBatchStats();
// Returns: [{ batch: 'BATCH-2025-01', count: 150 }, ...]
```

#### **fetchEnrollmentTrend(months)**
```javascript
const trend = await fetchEnrollmentTrend(12);
// Returns: { '2025-01': 45, '2025-02': 52, ... }
```

---

### **2. READ OPERATIONS (6 Methods)**

#### **fetchStudents(page, filters)**
```javascript
const { fetchStudents, students, pagination } = useStudentStore();

// Fetch with pagination
await fetchStudents(1, { search: 'Rahul', status: 'Active' });

console.log(students); // Array of students
console.log(pagination); // { page: 1, limit: 10, total: 100, totalPages: 10 }
```

#### **advancedSearch(filters)**
```javascript
const { advancedSearch } = useStudentStore();

const results = await advancedSearch({
  search: 'John',
  status: 'Active',
  course: 'Data Science',
  dateFrom: '2025-01-01',
  dateTo: '2025-12-31'
});
```

#### **fetchStudentById(id)**
```javascript
const { fetchStudentById, selectedStudent } = useStudentStore();

const student = await fetchStudentById('student-uuid');
// selectedStudent is automatically set
```

#### **fetchStudentByEmail(email)**
```javascript
const { fetchStudentByEmail } = useStudentStore();

const student = await fetchStudentByEmail('john@email.com');
```

#### **fetchActiveStudents()**
```javascript
const { fetchActiveStudents } = useStudentStore();

const activeStudents = await fetchActiveStudents();
```

#### **fetchPendingFeesStudents()**
```javascript
const { fetchPendingFeesStudents } = useStudentStore();

const pendingStudents = await fetchPendingFeesStudents();
```

---

### **3. CREATE OPERATIONS (3 Methods)**

#### **createStudent(data)**
```javascript
const { createStudent, isSubmitting, submitError } = useStudentStore();

try {
  await createStudent({
    fullName: 'John Doe',
    email: 'john@email.com',
    phone: '+91 9876543210',
    college: 'IIT Delhi',
    course: 'Full Stack',
    batch: 'BATCH-2025-01'
  });
  
  // Modal automatically closes
  // List automatically refreshes
} catch (error) {
  console.error('Create failed:', error);
}
```

#### **bulkCreateStudents(studentsArray)**
```javascript
const { bulkCreateStudents } = useStudentStore();

const students = [
  { fullName: 'John', email: 'john@email.com', ... },
  { fullName: 'Jane', email: 'jane@email.com', ... }
];

await bulkCreateStudents(students);
```

#### **importStudents(formData)**
```javascript
const { importStudents } = useStudentStore();

const formData = new FormData();
formData.append('file', selectedFile);

const result = await importStudents(formData);
// result: { imported: 50, failed: 2, errors: [...] }
```

---

### **4. UPDATE OPERATIONS (6 Methods)**

#### **updateStudent(id, data)**
```javascript
const { updateStudent } = useStudentStore();

await updateStudent('student-uuid', {
  fullName: 'John Doe Updated',
  email: 'john.new@email.com',
  phone: '+91 9999999999'
});

// Edit modal automatically closes
// List automatically refreshes
```

#### **updateStudentPartial(id, data)**
```javascript
const { updateStudentPartial } = useStudentStore();

await updateStudentPartial('student-uuid', {
  phone: '+91 9999999999'
});
```

#### **updateStudentStatus(id, status)**
```javascript
const { updateStudentStatus } = useStudentStore();

await updateStudentStatus('student-uuid', 'Completed');
// Stats automatically refresh
```

#### **updateStudentBatch(id, batch)**
```javascript
const { updateStudentBatch } = useStudentStore();

await updateStudentBatch('student-uuid', 'BATCH-2025-03');
```

#### **updateStudentCourse(id, course)**
```javascript
const { updateStudentCourse } = useStudentStore();

await updateStudentCourse('student-uuid', 'Data Science');
```

#### **bulkUpdateStatus(ids, status)**
```javascript
const { bulkUpdateStatus, selectedStudents } = useStudentStore();

await bulkUpdateStatus(selectedStudents, 'Inactive');
// Selection automatically clears
// Stats automatically refresh
```

---

### **5. DELETE OPERATIONS (3 Methods)**

#### **deleteStudent(id)**
```javascript
const { deleteStudent } = useStudentStore();

await deleteStudent('student-uuid');
// Delete modal automatically closes
// List and stats automatically refresh
```

#### **bulkDeleteStudents(ids)**
```javascript
const { bulkDeleteStudents, selectedStudents } = useStudentStore();

await bulkDeleteStudents(selectedStudents);
// Selection automatically clears
```

#### **softDeleteStudent(id)**
```javascript
const { softDeleteStudent } = useStudentStore();

await softDeleteStudent('student-uuid');
// Sets status to 'Inactive'
```

---

### **6. VALIDATION (2 Methods)**

#### **validateEmail(email)**
```javascript
const { validateEmail } = useStudentStore();

const result = await validateEmail('john@email.com');
// Returns: { exists: true/false }
```

#### **validateStudentId(studentId)**
```javascript
const { validateStudentId } = useStudentStore();

const result = await validateStudentId('STU001');
// Returns: { exists: true/false }
```

---

### **7. EXPORT OPERATIONS (3 Methods)**

#### **exportCSV(filters)**
```javascript
const { exportCSV } = useStudentStore();

await exportCSV({ status: 'Active', course: 'Full Stack' });
// Automatically downloads 'students.csv'
```

#### **exportExcel(filters)**
```javascript
const { exportExcel } = useStudentStore();

await exportExcel({ status: 'Active' });
// Automatically downloads 'students.xlsx'
```

#### **exportPDF(filters)**
```javascript
const { exportPDF } = useStudentStore();

await exportPDF({ status: 'Completed' });
// Automatically downloads 'students.pdf'
```

---

### **8. FILTER & SEARCH (3 Methods)**

#### **setFilters(filters)**
```javascript
const { setFilters } = useStudentStore();

setFilters({ search: 'Rahul', status: 'Active' });
```

#### **resetFilters()**
```javascript
const { resetFilters } = useStudentStore();

resetFilters(); // Resets to initial state
```

#### **applyFilters(filters)**
```javascript
const { applyFilters } = useStudentStore();

// Updates filters AND fetches data
await applyFilters({ search: 'John', status: 'Active' });
```

---

### **9. SELECTION METHODS (5 Methods)**

#### **toggleStudentSelection(id)**
```javascript
const { toggleStudentSelection } = useStudentStore();

// Toggle single selection
toggleStudentSelection('student-uuid');
```

#### **toggleSelectAll()**
```javascript
const { toggleSelectAll } = useStudentStore();

// Select/deselect all students
toggleSelectAll();
```

#### **clearSelection()**
```javascript
const { clearSelection } = useStudentStore();

clearSelection();
```

#### **selectStudent(student)**
```javascript
const { selectStudent } = useStudentStore();

selectStudent(studentObject);
```

#### **clearSelectedStudent()**
```javascript
const { clearSelectedStudent } = useStudentStore();

clearSelectedStudent();
```

---

### **10. MODAL CONTROLS (8 Methods)**

```javascript
const {
  openAddModal, closeAddModal,
  openEditModal, closeEditModal,
  openViewModal, closeViewModal,
  openDeleteModal, closeDeleteModal
} = useStudentStore();

// Open modals
openAddModal();
openEditModal();
openViewModal();
openDeleteModal();

// Close modals
closeAddModal();
closeEditModal();
closeViewModal();
closeDeleteModal();
```

---

### **11. PAGINATION (3 Methods)**

#### **nextPage()**
```javascript
const { nextPage } = useStudentStore();

await nextPage(); // Goes to next page
```

#### **prevPage()**
```javascript
const { prevPage } = useStudentStore();

await prevPage(); // Goes to previous page
```

#### **goToPage(page)**
```javascript
const { goToPage } = useStudentStore();

await goToPage(5); // Goes to page 5
```

---

### **12. UTILITY METHODS (6 Methods)**

#### **setLoading(isLoading)**
```javascript
const { setLoading } = useStudentStore();

setLoading(true);
```

#### **setSubmitting(isSubmitting)**
```javascript
const { setSubmitting } = useStudentStore();

setSubmitting(true);
```

#### **setError(error)**
```javascript
const { setError } = useStudentStore();

setError('Custom error message');
```

#### **clearError()**
```javascript
const { clearError } = useStudentStore();

clearError(); // Clears both error and submitError
```

#### **reset()**
```javascript
const { reset } = useStudentStore();

reset(); // Resets entire store to initial state
```

#### **refreshData()**
```javascript
const { refreshData } = useStudentStore();

// Refreshes students list and stats
await refreshData();
```

---

## 🎯 **Complete Usage Examples:**

### **Example 1: Student List Component**
```javascript
import { useEffect } from 'react';
import useStudentStore from '@/store/student.store';

function StudentList() {
  const {
    students,
    isLoading,
    pagination,
    fetchStudents,
    fetchStats,
    nextPage,
    prevPage,
  } = useStudentStore();

  useEffect(() => {
    fetchStudents(1);
    fetchStats();
  }, []);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Students ({pagination.total})</h1>
      
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Course</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map(student => (
            <tr key={student.id}>
              <td>{student.fullName}</td>
              <td>{student.email}</td>
              <td>{student.course}</td>
              <td>{student.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <button onClick={prevPage} disabled={pagination.page === 1}>
          Previous
        </button>
        <span>Page {pagination.page} of {pagination.totalPages}</span>
        <button onClick={nextPage} disabled={pagination.page === pagination.totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}
```

### **Example 2: Add Student Modal**
```javascript
import { useState } from 'react';
import useStudentStore from '@/store/student.store';

function AddStudentModal() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: '',
    course: '',
    batch: '',
  });

  const {
    isAddModalOpen,
    isSubmitting,
    submitError,
    closeAddModal,
    createStudent,
  } = useStudentStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await createStudent(formData);
      setFormData({ fullName: '', email: '', phone: '', college: '', course: '', batch: '' });
    } catch (error) {
      // Error is already in submitError state
      console.error('Create failed:', error);
    }
  };

  if (!isAddModalOpen) return null;

  return (
    <div className="modal">
      <h2>Add Student</h2>
      
      {submitError && <div className="error">{submitError}</div>}
      
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          placeholder="Full Name"
          required
        />
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="Email"
          required
        />
        {/* Other fields... */}
        
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Student'}
        </button>
        <button type="button" onClick={closeAddModal}>
          Cancel
        </button>
      </form>
    </div>
  );
}
```

### **Example 3: Bulk Operations**
```javascript
function BulkActions() {
  const {
    selectedStudents,
    isSelectAll,
    toggleSelectAll,
    clearSelection,
    bulkDeleteStudents,
    bulkUpdateStatus,
  } = useStudentStore();

  const handleBulkDelete = async () => {
    if (selectedStudents.length === 0) return;
    
    if (confirm(`Delete ${selectedStudents.length} students?`)) {
      await bulkDeleteStudents(selectedStudents);
    }
  };

  const handleBulkDeactivate = async () => {
    if (selectedStudents.length === 0) return;
    
    await bulkUpdateStatus(selectedStudents, 'Inactive');
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={isSelectAll}
          onChange={toggleSelectAll}
        />
        Select All
      </label>

      {selectedStudents.length > 0 && (
        <div>
          <span>{selectedStudents.length} selected</span>
          <button onClick={handleBulkDelete}>Delete Selected</button>
          <button onClick={handleBulkDeactivate}>Deactivate Selected</button>
          <button onClick={clearSelection}>Clear Selection</button>
        </div>
      )}
    </div>
  );
}
```

### **Example 4: Search and Filter**
```javascript
function SearchFilter() {
  const {
    filters,
    setFilters,
    resetFilters,
    applyFilters,
  } = useStudentStore();

  const handleSearch = (e) => {
    e.preventDefault();
    applyFilters(filters); // Apply and fetch
  };

  return (
    <form onSubmit={handleSearch}>
      <input
        type="text"
        value={filters.search}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="Search students..."
      />
      
      <select
        value={filters.status}
        onChange={(e) => setFilters({ status: e.target.value })}
      >
        <option value="All">All</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
        <option value="Completed">Completed</option>
      </select>

      <button type="submit">Search</button>
      <button type="button" onClick={resetFilters}>Reset</button>
    </form>
  );
}
```

### **Example 5: Export Data**
```javascript
function ExportButtons() {
  const { exportCSV, exportExcel, exportPDF } = useStudentStore();

  return (
    <div>
      <button onClick={() => exportCSV({ status: 'Active' })}>
        Export CSV
      </button>
      <button onClick={() => exportExcel({ status: 'Active' })}>
        Export Excel
      </button>
      <button onClick={() => exportPDF({ status: 'Active' })}>
        Export PDF
      </button>
    </div>
  );
}
```

---

## 🎨 **Best Practices:**

### **1. Always Use Async/Await:**
```javascript
// ✅ Good
await fetchStudents(1);

// ❌ Bad - No await
fetchStudents(1);
```

### **2. Handle Loading States:**
```javascript
const { isLoading, isSubmitting, students } = useStudentStore();

if (isLoading) return <LoadingSpinner />;
if (isSubmitting) return <SubmittingIndicator />;

return <StudentList data={students} />;
```

### **3. Error Handling:**
```javascript
const { error, submitError, clearError } = useStudentStore();

useEffect(() => {
  if (error) {
    showToast(error, 'error');
    clearError();
  }
}, [error]);
```

### **4. Cleanup on Unmount:**
```javascript
useEffect(() => {
  fetchStudents(1);
  
  return () => {
    reset(); // Clean up store
  };
}, []);
```

---

## 📁 **Store Architecture:**

```
studentStore.js
├── State
│   ├── Data (students, selectedStudent)
│   ├── Loading (isLoading, isSubmitting, isDeleting)
│   ├── Errors (error, submitError)
│   ├── Pagination
│   ├── Filters
│   ├── Statistics
│   ├── Selection
│   └── Modals
│
├── API Methods
│   ├── Statistics (4)
│   ├── Read (6)
│   ├── Create (3)
│   ├── Update (6)
│   ├── Delete (3)
│   ├── Validation (2)
│   └── Export (3)
│
├── UI Methods
│   ├── Filters (3)
│   ├── Selection (5)
│   ├── Modals (8)
│   └── Pagination (3)
│
└── Utility (6)
```

---

## ✅ **Features Checklist:**

- [x] Pure async API flow (no local dummy data)
- [x] Automatic data refresh after mutations
- [x] Separate loading states (fetch, submit, delete)
- [x] Error handling with auto-clear
- [x] Pagination support
- [x] Advanced filtering
- [x] Multi-select functionality
- [x] Modal state management
- [x] Statistics tracking
- [x] Export functionality
- [x] Email/ID validation
- [x] Bulk operations
- [x] File import support

---

## 🎉 **Status: PRODUCTION-READY**

The Zustand store is now fully configured for **pure async API workflow** with comprehensive state management, automatic data synchronization, and clean UI controls!
