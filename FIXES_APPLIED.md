# HRMS v2 — Bug Fixes Applied

All 10 bugs identified in code review have been fixed.

---

## 🔴 Critical Fixes

### Fix 1 — Plain-text password fallback in login removed
**File:** `src/controllers/authController.js`
The `|| password === user.password` fallback allowed login using raw bcrypt hash. Removed.

### Fix 2 — Same plain-text fallback in changePassword removed
**File:** `src/controllers/employeeController.js`
Same vulnerability in change-password flow. Removed.

### Fix 3 — Unique DB index added to Attendance
**File:** `src/models/Attendance.js`
Added: `AttendanceSchema.index({ employee_id: 1, date: 1 }, { unique: true })`
Prevents duplicate punch-in records from race conditions.

---

## 🟠 High Severity Fixes

### Fix 4 — Cross-month leaves now counted in payroll
**File:** `src/controllers/payrollController.js`
Now uses `$or` query to catch leaves that start OR end within the payroll month.

### Fix 5 — Salary data hidden from non-admin employees
**File:** `src/controllers/employeeController.js`
Non-admins no longer receive `base_salary` in the employees list.

---

## 🟡 Medium Severity Fixes

### Fix 6 — Duplicate/overlapping leave check added
**File:** `src/controllers/leaveController.js`
Returns 400 if a pending/approved leave already overlaps the requested dates.

### Fix 7 — Delete returns 404 for non-existent employee
**File:** `src/controllers/employeeController.js`
Checks return value of `findByIdAndDelete` and returns proper 404.

### Fix 8 — Input validation on punch-in and punch-out
**File:** `src/controllers/attendanceController.js`
Missing fields and invalid date/time formats now return clear 400 errors.

### Fix 9 — .env.example updated with Atlas URI template
**File:** `.env.example`
Shows the correct MongoDB Atlas connection string format.

### Fix 10 — JWT_SECRET required at startup
**File:** `src/config/env.js`
Server exits immediately with a clear error if JWT_SECRET is missing.

---

## ⚠️ Reminder — Generate a strong JWT secret before deploying:
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
