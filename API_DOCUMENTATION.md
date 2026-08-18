# REST API Documentation - AI-Powered Expense Tracker (PFMS)

This document provides detailed API specifications for the **AI-Powered Expense Tracker and Personal Finance Management System**.

- **Base URL**: `http://127.0.0.1:5000/api`
- **Authentication**: Bearer JWT Token in `Authorization` header (`Authorization: Bearer <token>`).

---

## 1. Authentication & Profile Endpoints

### `POST /api/auth/register`
Creates a new user account.
- **Request Body**:
  ```json
  {
    "name": "Alex Morgan",
    "email": "user@pfms.com",
    "password": "user123",
    "role": "user"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Registration successful!",
    "token": "<JWT_TOKEN>",
    "user": { "id": 1, "name": "Alex Morgan", "email": "user@pfms.com", "role": "user" }
  }
  ```

### `POST /api/auth/login`
Authenticates user credentials.
- **Request Body**:
  ```json
  {
    "email": "user@pfms.com",
    "password": "user123"
  }
  ```
- **Response (200 OK)**: Returns JWT token and user profile.

### `GET /api/auth/profile` *(Protected)*
Gets current authenticated user profile.

### `PUT /api/auth/profile` *(Protected)*
Updates profile details (Name, Email).

### `PUT /api/auth/change-password` *(Protected)*
Changes account password.

### `POST /api/auth/avatar` *(Protected)*
Uploads user profile picture (`multipart/form-data` with `avatar` file).

---

## 2. Income Management Endpoints

### `GET /api/incomes` *(Protected)*
Fetches filtered income records.
- **Query Params**: `search`, `category_id`, `start_date`, `end_date`

### `POST /api/incomes` *(Protected)*
Adds a new income entry.
- **Request Body**:
  ```json
  {
    "title": "Freelance Milestone",
    "amount": 1200.00,
    "category_id": 2,
    "date": "2026-08-01",
    "notes": "Client web development work"
  }
  ```

### `PUT /api/incomes/<id>` *(Protected)*
Updates an income entry.

### `DELETE /api/incomes/<id>` *(Protected)*
Deletes an income entry.

---

## 3. Expense Management Endpoints

### `GET /api/expenses` *(Protected)*
Fetches filtered expense records.
- **Query Params**: `search`, `category_id`, `start_date`, `end_date`

### `POST /api/expenses` *(Protected)*
Adds a new expense entry with optional receipt file attachment (`multipart/form-data` or `json`).
- **Form Data**: `title`, `amount`, `category_id`, `date`, `notes`, `receipt` (file)

### `PUT /api/expenses/<id>` *(Protected)*
Updates expense entry.

### `DELETE /api/expenses/<id>` *(Protected)*
Deletes expense entry.

### `GET /api/recent-transactions` *(Protected)*
Returns combined recent incomes and expenses ordered by date.

---

## 4. Budget Planner Endpoints

### `GET /api/budgets` *(Protected)*
Fetches monthly budget caps, spent amounts per category, progress percentages, and status alerts.

### `POST /api/budgets` *(Protected)*
Sets or updates budget cap for a category.
- **Request Body**:
  ```json
  {
    "category_id": 6,
    "monthly_limit": 500.00,
    "month": 8,
    "year": 2026
  }
  ```

### `DELETE /api/budgets/<id>` *(Protected)*
Deletes a budget limit entry.

---

## 5. AI Spending Engine Endpoints

### `GET /api/ai/analysis` *(Protected)*
Returns complete AI analysis payload:
- **Predictions**: Scikit-Learn expense forecast for upcoming months (`Month +1`, `Month +2`, `Month +3`), trend direction, and confidence.
- **Anomalies**: IsolationForest detected spending spikes with anomaly scores and explanatory notes.
- **Insights**: Financial Health Score (100-point scale), savings rate %, and 50/30/20 rule tips.

### `GET /api/ai/predictions` *(Protected)*
Returns expense forecast metrics.

### `GET /api/ai/anomalies` *(Protected)*
Returns flagged unusual spending transactions.

---

## 6. Reports & Admin Endpoints

### `GET /api/reports/analytics` *(Protected)*
Returns Pie chart category breakdown data, Bar chart income vs expense comparison, and Line chart daily velocity.

### `GET /api/reports/export/excel` *(Protected)*
Generates and downloads `.xlsx` Excel statement.

### `GET /api/admin/stats` *(Admin Only)*
Returns system-wide total users, volume, and pending feedback counts.

### `GET /api/admin/users` *(Admin Only)*
Lists all system users.

### `PUT /api/admin/users/<id>/role` *(Admin Only)*
Toggles user role between `user` and `admin`.

### `DELETE /api/admin/users/<id>` *(Admin Only)*
Deletes user account and associated records.

### `POST /api/admin/feedback` *(Public / User)*
Submits feedback/inquiry message.

### `GET /api/admin/feedback` *(Admin Only)*
Lists submitted feedback.

### `PUT /api/admin/feedback/<id>/status` *(Admin Only)*
Updates feedback review status (`pending`, `reviewed`, `resolved`).
