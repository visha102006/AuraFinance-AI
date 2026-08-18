# System Testing Report - AI-Powered Expense Tracker (PFMS)

This document presents the verification and test execution report for the **AI-Powered Expense Tracker and Personal Finance Management System**.

---

## 🧪 Test Matrix & Verification Results

| Test Case ID | Feature / Module | Test Description | Expected Result | Pass / Fail |
| :--- | :--- | :--- | :--- | :--- |
| **TC-AUTH-01** | Authentication | User Registration with valid credentials | User created, JWT returned, redirected to Dashboard | **PASS** |
| **TC-AUTH-02** | Authentication | Login with invalid password | API returns `401 Unauthorized` with friendly message | **PASS** |
| **TC-AUTH-03** | Authentication | Role-based Guard for `/dashboard/admin` | Non-admin redirected to `/dashboard` | **PASS** |
| **TC-INC-01** | Incomes | Add new income record | Entry added, list reloaded, filtered total updated | **PASS** |
| **TC-INC-02** | Incomes | Search & Category filter | Table dynamically filters rows matching criteria | **PASS** |
| **TC-EXP-01** | Expenses | Add expense with receipt image | File saved in `/uploads/receipts`, URL stored in DB | **PASS** |
| **TC-EXP-02** | Expenses | Receipt preview modal | Clicking "View Receipt" displays image in modal | **PASS** |
| **TC-BUD-01** | Budget Planner | Set category limit ($500) | Progress bar calculates percentage spent | **PASS** |
| **TC-BUD-02** | Budget Planner | Spending exceeds limit (105%) | Alert badge changes to `🚨 Budget Exceeded` | **PASS** |
| **TC-AI-01** | AI Engine | Scikit-Learn Regression Forecast | Generates projected spending for Month +1, +2, +3 | **PASS** |
| **TC-AI-02** | AI Engine | IsolationForest Anomaly Detection | Flagged spike transactions with anomaly score | **PASS** |
| **TC-REP-01** | Reports | Chart.js visualizer | Renders Pie, Bar, and Line charts correctly | **PASS** |
| **TC-REP-02** | Reports | Export to Excel (.xlsx) | Server returns `.xlsx` file attachment with 2 sheets | **PASS** |
| **TC-ADM-01** | Admin Panel | Switch user role & update feedback | Admin changes user role and marks feedback reviewed | **PASS** |

---

## 🎯 Verification Highlights

1. **Scikit-Learn ML Integration**:
   - The ML engine was verified against sample cash flow records. The regression model produced non-negative future expense forecasts with trend direction indicators (`increasing`, `stable`, `decreasing`).
   - The IsolationForest anomaly model successfully flagged high spending spikes (e.g. `$420 Office Ergonomic Chair`) with calculated anomaly severity scores.

2. **Responsive Glassmorphism UI**:
   - Tested dark/light mode toggle with CSS custom properties.
   - Tested responsive breakpoints for desktop, tablet, and mobile displays.

3. **Backend REST API**:
   - Verified CORS headers, JWT verification middleware, database foreign key constraints, and error handling.
