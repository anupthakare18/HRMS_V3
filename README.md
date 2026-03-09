# 🏢 HRMS — HR Management System

A complete, mobile-first HR Management System built with Node.js, MongoDB, and vanilla JavaScript. Installable as a PWA on iPhone, Android, and desktop.

---

## ✨ Features

| Module | Description |
|---|---|
| 🔐 Authentication | Role-based login (Admin / Employee) with secure bcrypt passwords |
| 🕐 Attendance | Punch In/Out with IP restriction (office-only), overtime auto-calculation |
| 📅 Leave Management | Apply, approve/reject leaves with balance counter per employee |
| 📋 Daily Reports | Employees submit end-of-day work summaries |
| 💰 Payroll | Monthly salary calculation with deductions, overtime pay, PDF payslips |
| 🔔 Notifications | In-app alerts for leave decisions, payroll, punch reminders |
| 🔑 Password Change | Employees can change their own password securely |
| 📊 Excel Export | Export Attendance, Leaves, Reports, Payroll to .xlsx |
| 🛡️ IP Restriction | Admin sets office WiFi IP — employees can only punch from office |
| 📱 PWA | Installable on iPhone/Android home screen, works offline |

---

## 🗂️ Project Structure

```
HRMS/
├── server.js              ← All API routes (Express)
├── database.js            ← MongoDB schemas + seed data
├── package.json
├── .env                   ← Your secrets (never commit this)
├── .env.example           ← Template for .env
├── .gitignore
│
└── public/
    ├── index.html         ← Login page
    ├── manifest.json      ← PWA manifest
    ├── sw.js              ← Service Worker (offline support)
    ├── icons/             ← App icons (72px to 512px)
    ├── css/
    │   └── style.css      ← Custom styles + iPhone layout
    ├── js/
    │   ├── api.js         ← Fetch helpers
    │   └── main.js        ← Sidebar, bottom nav, PWA install
    ├── admin/
    │   ├── dashboard.html
    │   ├── employees.html
    │   ├── attendance.html
    │   ├── leaves.html
    │   ├── reports.html
    │   ├── payroll.html
    │   └── settings.html
    └── employee/
        ├── dashboard.html
        ├── attendance.html
        ├── leave.html
        ├── report.html
        ├── payslip.html
        ├── notifications.html
        └── profile.html
```

---

## 🚀 Local Setup

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/hrms-app.git
cd hrms-app
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
```
Open `.env` and paste your MongoDB Atlas connection string.

### 3. Run
```bash
npm run dev       # development (auto-restart)
npm start         # production
```

Open: `http://localhost:3000`

---

## ☁️ Deploy on Render (Free)

### Step 1 — MongoDB Atlas
1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free account
2. Create a free **M0** cluster in **Mumbai (ap-south-1)**
3. Go to **Connect → Drivers** → Copy the connection string
4. Replace `<password>` with your actual password

### Step 2 — GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hrms-app.git
git push -u origin main
```

### Step 3 — Render
1. Go to [render.com](https://render.com) → Sign up with GitHub
2. New → **Web Service** → Connect your repo
3. Settings:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
4. Add Environment Variable:
   - `MONGODB_URI` = your Atlas connection string
5. Click **Create Web Service**
6. Wait ~3 minutes → Your URL is live ✅

---

## 📱 Install as App on iPhone

1. Open your live URL in **Safari** (must be Safari)
2. Tap the **Share button** (box with arrow) at the bottom
3. Tap **"Add to Home Screen"**
4. Tap **Add**
5. HRMS icon appears on your home screen ✅

---

## 🔑 Default Login

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | admin123 |

> ⚠️ Change the admin password immediately after first login.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Frontend:** Vanilla JS, Tailwind CSS, Font Awesome
- **Auth:** bcryptjs
- **Export:** xlsx
- **PDF:** jsPDF (client-side)
- **PWA:** Service Worker, Web App Manifest

---

## 📋 API Endpoints

### Auth
- `POST /api/login`

### Employees
- `GET /api/employees`
- `POST /api/employees`
- `PUT /api/employees/:id`
- `DELETE /api/employees/:id`
- `POST /api/employees/:id/change-password`

### Attendance
- `POST /api/attendance/punch-in`
- `POST /api/attendance/punch-out`
- `GET /api/attendance/:employee_id`
- `GET /api/attendance`
- `POST /api/attendance/send-reminders`

### Leaves
- `POST /api/leaves/apply`
- `GET /api/leaves/history/:employee_id`
- `GET /api/leaves/balance/:employee_id`
- `GET /api/leaves`
- `PUT /api/leaves/:id`

### Payroll
- `POST /api/payroll/generate`
- `GET /api/payroll`
- `GET /api/payroll/employee/:employee_id`

### Notifications
- `GET /api/notifications/:employee_id`
- `PUT /api/notifications/:id/read`
- `PUT /api/notifications/read-all/:employee_id`

### Settings
- `GET/POST /api/settings/ip`
- `POST /api/settings/ip/autodetect`
- `DELETE /api/settings/ip`
- `GET /api/settings/myip`
- `GET/POST /api/settings/shift`

### Export
- `GET /api/export/attendance`
- `GET /api/export/leaves`
- `GET /api/export/reports`
- `GET /api/export/payroll`

### Admin Stats
- `GET /api/admin/dashboard-stats`

---

## 🔒 Security Notes

- Passwords are hashed with bcryptjs (10 salt rounds)
- IP restriction prevents remote punch in/out
- `.env` file is gitignored — never expose your MongoDB URI
- Session stored in localStorage — use JWT for production hardening

---

## 📄 License

Built by Anup | Shah Overseas, Nagpur
MIT License — free to use and modify
