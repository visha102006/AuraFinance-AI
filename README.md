# AI-Powered Expense Tracker and Personal Finance Management System (PFMS)

A modern, responsive, and professional full-stack web application designed for personal finance tracking, automated expense prediction, anomaly detection, budget planning, and interactive analytics.

![AuraFinance AI](https://img.shields.io/badge/AuraFinance-v1.0.0-6366F1?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Python-Flask-3776AB?style=for-the-badge&logo=python&logoColor=white)
![AI Framework](https://img.shields.io/badge/Scikit--Learn-ML Engine-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)
![Frontend](https://img.shields.io/badge/React-Vite%20%2B%20Glassmorphism-61DAFB?style=for-the-badge&logo=react&logoColor=black)

---

## 🌟 Key Features

### 1. Landing Page & Public Showcase
- **Hero Section**: Dynamic CTA buttons, gradient mesh glow, interactive feature stats strip.
- **Features Grid**: Highlighted cards detailing AI forecasting, cash flow tracking, budget caps, security, and admin features.
- **Testimonials & Feedback**: User reviews section and an interactive Feedback form submitting directly to the admin panel.

### 2. Secure Authentication & Authorization
- **JWT Authentication**: Password hashing with `werkzeug.security` salts and 24-hour expiration tokens.
- **Role-Based Access Control (RBAC)**: Distinct permissions for `user` and `admin` roles.
- **Forgot Password Flow**: Simulated password reset link flow.

### 3. User Dashboard
- **KPI Summary**: Total Incomes, Total Expenses, Net Surplus/Deficit Balance, and Monthly Budget Cap status.
- **AI Financial Insights Box**: Financial health score (100-point scale), 50/30/20 budget analysis, and savings rate.
- **Cash Flow Bar Chart**: Real-time Chart.js month-over-month income vs expense comparison.
- **Recent Transactions Table**: Categorized view with visual badges and quick actions.

### 4. Income & Expense Management
- **Income Tracker**: Categorized income logging with dates, titles, amounts, and optional notes.
- **Expense Tracker**: Categorized expense logging with receipt file upload (PNG, JPG, PDF) and interactive image modal viewer.
- **Search & Filtering**: Multi-field text search, category dropdown filter, and date range filters.

### 5. Monthly Budget Planner
- **Category Caps**: Configure spending limits per expense category.
- **Visual Progress Gauges**: Color-coded progress bars (Green < 75%, Yellow 75%-90%, Red >= 100%).
- **Exceed Alerts**: Automated warning banners when approaching or overshooting budget limits.

### 6. AI Spending Analysis (Machine Learning Engine)
- **Scikit-Learn Expense Forecaster**: Fits Polynomial & Linear Regression models on historical cash flows to project upcoming expenses for Month +1, +2, and +3.
- **IsolationForest Anomaly Detector**: Identifies unusual transactions and spending spikes with calculated anomaly severity scores.
- **Smart Saving Tips**: Automated rules-based advisory engine.

### 7. Reports & Analytics
- **Multi-Chart Dashboard**: Pie/Doughnut category distribution, Bar chart monthly comparison, and Line chart daily velocity.
- **Export to Excel (.xlsx)**: Downloads formatted Excel spreadsheets containing all incomes and expenses.
- **Export to PDF**: Print-ready statement generation.

### 8. User Profile & Settings
- **Profile Info**: Name and email management.
- **Avatar Photo Upload**: Custom profile avatar photo uploader.
- **Password Security**: Password update dialog.

### 9. Admin Control Panel
- **System Metrics**: Total registered accounts, total system volume, and pending feedback counts.
- **User Management**: Switch user roles (`user` / `admin`) and delete accounts.
- **Feedback Manager**: Review and update user feedback status (`pending`, `reviewed`, `resolved`).

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (v18), Vite, Vanilla CSS (Glassmorphism), Lucide Icons, Chart.js, `react-chartjs-2`, `xlsx` |
| **Backend** | Python 3.13, Flask (v3.0), Flask-CORS, PyJWT, Werkzeug |
| **Machine Learning** | Scikit-Learn (LinearRegression, IsolationForest), Pandas, NumPy |
| **Database** | SQLite (Default for zero-config local execution) & MySQL (`schema.sql` provided) |
| **Document Export** | OpenPyXL, ReportLab |

---

## 🚀 Quick Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run backend server (starts on http://127.0.0.1:5000 and seeds sample data)
python app.py
```

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install Node modules
npm install

# Start Vite development server (starts on http://localhost:3000)
npm run dev
```

---

## 🔑 Demo Account Credentials

The application automatically seeds the database with initial sample data and two pre-configured accounts:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Demo User** | `user@pfms.com` | `user123` | Personal Finance, AI Insights, Incomes, Expenses, Budgets, Reports |
| **Administrator** | `admin@pfms.com` | `admin123` | Full Access + Admin Control Panel & User Management |

---

## 📂 Project Structure

```
pfms/
├── backend/
│   ├── app.py                  # Main Flask Server
│   ├── config.py               # Application Config (JWT, DB, Uploads)
│   ├── db.py                   # DB Connection Manager (SQLite & MySQL)
│   ├── schema.sql              # Database Schema SQL File
│   ├── seed_data.py            # Sample Generator & Database Seeder
│   ├── requirements.txt        # Python Dependencies
│   ├── ai_engine/
│   │   ├── predictor.py        # Scikit-Learn Expense Forecaster
│   │   ├── anomaly.py          # Isolation Forest Anomaly Detector
│   │   └── insights.py         # Financial Health Scoring & Tips
│   └── routes/
│       ├── auth.py             # Auth & Profile Endpoints
│       ├── transactions.py     # Incomes & Expenses Endpoints
│       ├── budgets.py          # Budget Planner & Alerts Endpoints
│       ├── ai.py               # AI Analysis API Endpoints
│       ├── reports.py          # Analytics & Export Endpoints
│       └── admin.py            # Admin Panel Endpoints
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # React Router & Layout Configuration
│       ├── index.css           # Glassmorphism Design System & Theme Tokens
│       ├── components/         # Navbar, Sidebar, Footer, Modal, StatCard, AIInsightCard
│       ├── context/            # AuthContext, ThemeContext
│       ├── pages/              # Landing, Login, Register, Dashboard, Incomes, Expenses, Budgets, AIAnalysis, Reports, Profile, Admin
│       └── utils/              # API Client & JWT helpers
├── README.md                   # Full System Documentation
├── API_DOCUMENTATION.md        # Complete REST API Specifications
└── TESTING_REPORT.md           # Verification Test Cases & Matrix
```

---

## 📄 License & Attribution
Designed and built for Personal Finance Management & AI Financial Intelligence.
