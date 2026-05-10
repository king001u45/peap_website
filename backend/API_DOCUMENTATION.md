# PEAP Technologies — API Documentation

## Overview

This document covers all API endpoints for the PEAP Technologies backend. The frontend
(React) communicates with the backend exclusively through these REST endpoints using
JWT authentication.

**Base URL:** `http://localhost:8000/api/`
**Interactive Docs:** `http://localhost:8000/api/docs/` (Swagger UI)

---

## Authentication

PEAP uses JWT (JSON Web Token) authentication via `djangorestframework-simplejwt`.

### How it works

1. Login → receive `access` and `refresh` tokens
2. Include `access` token in every request header:
   ```
   Authorization: Bearer <access_token>
   ```
3. Access tokens expire after **60 minutes**
4. Use the refresh endpoint to get a new access token (refresh tokens last **7 days**)

### Token Refresh (Frontend)

```js
// Axios interceptor example
axios.interceptors.response.use(
  response => response,
  async error => {
    if (error.response.status === 401) {
      const refresh = localStorage.getItem('refresh');
      const res = await axios.post('/api/auth/token/refresh/', { refresh });
      localStorage.setItem('access', res.data.access);
      error.config.headers['Authorization'] = `Bearer ${res.data.access}`;
      return axios(error.config);
    }
    return Promise.reject(error);
  }
);
```

---

## Roles & Permissions Summary

| Role       | What they can do |
|------------|-----------------|
| Customer   | Own repairs, own invoices, own disputes, own notifications, submit reviews |
| Technician | Assigned repairs, update status, upload files, view assigned disputes |
| Manager    | Everything Technician can + manage assignments, create technicians, view analytics |
| Admin      | Full access to everything |

---

## Endpoints

---

### Auth — `/api/auth/`

#### `POST /api/auth/register/`
Register a new customer account.

**Permission:** Public

**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "password2": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

**Response `201`:**
```json
{
  "user": { "id": 1, "username": "john_doe", "role": "customer", ... },
  "access": "<access_token>",
  "refresh": "<refresh_token>"
}
```

---

#### `POST /api/auth/login/`
Login. If 2FA is enabled, returns a flag instead of tokens.

**Permission:** Public

**Request:**
```json
{ "username": "john_doe", "password": "SecurePass123!" }
```

**Response `200` (no 2FA):**
```json
{
  "user": { ... },
  "access": "<access_token>",
  "refresh": "<refresh_token>"
}
```

**Response `200` (2FA enabled):**
```json
{ "requires_2fa": true, "user_id": 1 }
```

---

#### `POST /api/auth/login/2fa/`
Complete login when 2FA is required.

**Permission:** Public

**Request:**
```json
{ "user_id": 1, "token": "123456" }
```

**Response `200`:**
```json
{ "user": { ... }, "access": "...", "refresh": "..." }
```

---

#### `POST /api/auth/logout/`
Blacklist the refresh token.

**Permission:** Authenticated

**Request:**
```json
{ "refresh": "<refresh_token>" }
```

---

#### `POST /api/auth/token/refresh/`
Get a new access token using the refresh token.

**Permission:** Public

**Request:**
```json
{ "refresh": "<refresh_token>" }
```

**Response:**
```json
{ "access": "<new_access_token>" }
```

---

#### `GET /api/auth/profile/`
Get the authenticated user's profile.

**Permission:** Authenticated

**Response `200`:**
```json
{
  "id": 1, "username": "john_doe", "email": "john@example.com",
  "role": "customer", "phone": "...", "is_2fa_enabled": false, ...
}
```

---

#### `PUT/PATCH /api/auth/profile/`
Update the authenticated user's profile.

**Permission:** Authenticated

**Request:**
```json
{ "first_name": "Johnny", "phone": "+1987654321" }
```

---

#### `POST /api/auth/profile/change-password/`

**Request:**
```json
{ "old_password": "OldPass!", "new_password": "NewPass123!", "new_password2": "NewPass123!" }
```

---

#### `POST /api/auth/password-reset/`
Send a password reset link to an email.

**Permission:** Public

**Request:**
```json
{ "email": "john@example.com" }
```

---

#### `POST /api/auth/password-reset/confirm/<uidb64>/<token>/`
Apply the password reset.

**Permission:** Public

**Request:**
```json
{ "new_password": "NewPass123!", "new_password2": "NewPass123!" }
```

---

#### `GET /api/auth/2fa/setup/`
Returns a QR code image (base64 PNG) for the authenticator app.

**Permission:** Authenticated

**Response:**
```json
{ "qr_code": "data:image/png;base64,...", "secret": "BASE32SECRET" }
```

---

#### `POST /api/auth/2fa/verify/`
Confirm the TOTP code and enable 2FA.

**Request:**
```json
{ "token": "123456" }
```

---

#### `POST /api/auth/2fa/disable/`
Disable 2FA (requires valid token).

**Request:**
```json
{ "token": "123456" }
```

---

#### `GET /api/auth/users/?role=customer`
List all users, filter by role.

**Permission:** Admin only

---

#### `GET /api/auth/technicians/`
List all technicians.

**Permission:** Admin, Manager

---

#### `POST /api/auth/technicians/create/`
Create a technician account.

**Permission:** Admin, Manager

**Request:**
```json
{
  "username": "tech_alice",
  "email": "alice@peap.com",
  "password": "SecurePass123!",
  "first_name": "Alice",
  "skills": ["phone", "laptop"],
  "location": "Downtown"
}
```

---

### Repairs — `/api/repairs/`

#### `GET /api/repairs/`
List repairs.
- **Customer:** sees only their repairs
- **Technician:** sees only their assigned repairs
- **Admin/Manager:** sees all

**Query params:** `?status=pending` `?device_type=phone`

---

#### `POST /api/repairs/`
Create a new repair order. Auto-assignment runs immediately after.

**Permission:** Authenticated (any role)

**Request:**
```json
{
  "device_type": "phone",
  "device_brand": "Apple",
  "device_model": "iPhone 14",
  "serial_number": "XXXX",
  "issue_description": "Screen cracked",
  "estimated_completion": "2024-03-15"
}
```

---

#### `GET /api/repairs/<id>/`
Get repair detail including files and status history.

**Permission:** Owner or Staff

---

#### `PATCH /api/repairs/<id>/`
Update repair fields (notes, estimated completion, etc.)

**Permission:** Owner or Staff

---

#### `DELETE /api/repairs/<id>/`
Delete a repair order. Only allowed if status is `pending`.

---

#### `POST /api/repairs/<id>/status/`
Change the status of a repair. Creates a status history entry and notifies the customer.

**Permission:** Staff (Technician, Manager, Admin)

**Request:**
```json
{ "status": "in_progress", "note": "Started diagnostics" }
```

**Valid statuses:** `pending` `assigned` `in_progress` `on_hold` `completed` `cancelled` `disputed`

---

#### `PATCH /api/repairs/<id>/cost/`
Update estimated or final cost.

**Permission:** Staff

**Request:**
```json
{ "estimated_cost": "150.00", "final_cost": "120.00" }
```

---

#### `POST /api/repairs/<id>/files/`
Upload a file to a repair.

**Permission:** Customer (owner) or Staff

**Request:** `multipart/form-data`
```
file: <file>
file_type: device_photo | progress_photo | other
description: "Front of device"
```

---

#### `GET /api/repairs/my/`
Shortcut — get the authenticated customer's repairs.

**Permission:** Authenticated

---

### Assignments — `/api/assignments/`

#### `POST /api/assignments/repairs/<repair_id>/assign/`
Manually assign a technician to a repair.

**Permission:** Admin, Manager

**Request:**
```json
{ "technician_id": 5 }
```

---

#### `POST /api/assignments/repairs/<repair_id>/auto-assign/`
Re-trigger the auto-assignment algorithm.

**Permission:** Admin, Manager

---

### Auto-Assignment Algorithm

Scores each available technician (0–1) using weighted factors:

| Factor | Weight | Logic |
|--------|--------|-------|
| Availability | 40% | `is_available = True` → 1.0, else 0 |
| Skill match | 35% | Device type in technician's skills → 1.0, else **excluded** |
| Workload | 25% | Fewer active repairs = higher score (capped at 10) |

Technicians without a matching skill are **always excluded** regardless of other scores.

---

### Billing — `/api/billing/`

#### `GET /api/billing/invoices/`
List invoices. Customers see only their own.

---

#### `POST /api/billing/invoices/`
Create an invoice for a repair. PDF is auto-generated.

**Permission:** Staff

**Request:**
```json
{
  "repair": 1,
  "amount_due": "150.00",
  "payment_method": "card",
  "notes": "Includes screen replacement"
}
```

**Payment methods:** `cash` `card` `on_pickup` `upfront`

---

#### `GET /api/billing/invoices/<id>/`
Get invoice detail including payment history.

---

#### `POST /api/billing/invoices/<id>/payments/`
Record a payment or deposit against an invoice. Automatically updates payment status.

**Permission:** Staff

**Request:**
```json
{
  "amount": "50.00",
  "payment_method": "cash",
  "reference": "TXN-001",
  "note": "Deposit"
}
```

---

#### `GET /api/billing/invoices/<id>/pdf/`
Download the invoice as a PDF file.

**Permission:** Invoice owner or Staff

---

### Warranties — `/api/warranties/`

#### `GET /api/warranties/`
List warranties. Customers see only their own.

---

#### `POST /api/warranties/`
Create a warranty.

**Permission:** Staff

**Request:**
```json
{
  "repair": 1,
  "warranty_type": "post_repair",
  "duration_days": 90,
  "start_date": "2024-03-01",
  "end_date": "2024-05-29",
  "description": "90-day screen repair warranty"
}
```

**Warranty types:** `post_repair` `plan`

---

#### `GET/PUT/DELETE /api/warranties/<id>/`
Retrieve, update, or delete a warranty.

---

### Disputes — `/api/disputes/`

#### `GET /api/disputes/`
List disputes.
- Customer: their own
- Technician: on their assigned repairs
- Admin/Manager: all

---

#### `POST /api/disputes/`
Open a dispute. Automatically sets the repair status to `disputed`.

**Permission:** Authenticated (any party)

**Request:**
```json
{ "repair": 1, "reason": "Device came back with a new scratch." }
```

---

#### `GET /api/disputes/<id>/`
Get dispute detail including message thread.

---

#### `POST /api/disputes/<id>/resolve/`
Resolve a dispute.

**Permission:** Admin, Manager

**Request:**
```json
{ "resolution_note": "Offered a partial refund. Customer accepted." }
```

---

#### `POST /api/disputes/<id>/messages/`
Add a message to the dispute thread.

**Permission:** Authenticated

**Request:**
```json
{ "message": "I have photos to support my claim." }
```

---

### Notifications — `/api/notifications/`

#### `GET /api/notifications/`
Get all notifications for the authenticated user.

**Query params:** `?unread=true` (filter to unread only)

**Response:**
```json
[
  {
    "id": 1,
    "title": "Repair Status Updated",
    "message": "Your repair #5 is now in_progress.",
    "notification_type": "in_app",
    "is_read": false,
    "created_at": "2024-03-01T10:00:00Z"
  }
]
```

---

#### `POST /api/notifications/<id>/read/`
Mark a single notification as read.

---

#### `POST /api/notifications/read-all/`
Mark all notifications as read.

---

### Activity Log — `/api/activity/`

#### `GET /api/activity/`
- Admin/Manager: full audit log
- Others: their own activity

**Query params:** `?action=login` `?action=payment_event`

**Tracked actions:**
`repair_created` `status_changed` `assignment_changed` `payment_event` `dispute_event` `file_uploaded` `login` `logout`

---

### Analytics — `/api/analytics/`

All analytics endpoints are Admin/Manager only.

---

#### `GET /api/analytics/overview/`
High-level dashboard stats.

**Response:**
```json
{
  "repairs": { "total": 120, "this_month": 30, "completed": 85, "pending": 10, "disputed": 3 },
  "revenue": { "total": 18500.00, "this_month": 4200.00 },
  "users": { "customers": 95, "technicians": 8 }
}
```

---

#### `GET /api/analytics/repairs-over-time/?days=30`
Repairs grouped by day.

---

#### `GET /api/analytics/technician-performance/`
Per-technician stats: total assigned, completed, active, average rating.

---

#### `GET /api/analytics/device-breakdown/`
Repair counts grouped by device type.

---

#### `GET /api/analytics/dispute-rate/`
Total disputes vs total repairs, resolved count, and dispute rate %.

---

#### `GET /api/analytics/traffic/?days=30`
New user registrations and repair submissions per day.

---

### Reviews — `/api/reviews/`

#### `GET /api/reviews/`
- Customer: their given reviews
- Technician: reviews about them
- `?technician_id=5`: public filter

---

#### `POST /api/reviews/`
Submit a review. Only the repair's customer can review, and only on completed repairs.

**Permission:** Authenticated

**Request:**
```json
{ "repair": 1, "rating": 5, "comment": "Fast and professional!" }
```

**Rating:** 1–5

---

#### `GET /api/reviews/<id>/`
Get review detail.

---

## Error Responses

All endpoints return standard DRF error responses:

```json
{ "detail": "Authentication credentials were not provided." }
```
```json
{ "field_name": ["This field is required."] }
```

**Common status codes:**
- `200` OK
- `201` Created
- `400` Bad Request (validation errors)
- `401` Unauthorized (missing/invalid token)
- `403` Forbidden (insufficient role/permission)
- `404` Not Found

---

## Frontend Setup Example (React + Axios)

```js
// api/client.js
import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:8000/api/',
});

// Attach token to every request
client.interceptors.request.use(config => {
  const token = localStorage.getItem('access');
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
client.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh');
        const res = await axios.post('http://localhost:8000/api/auth/token/refresh/', { refresh });
        localStorage.setItem('access', res.data.access);
        original.headers['Authorization'] = `Bearer ${res.data.access}`;
        return client(original);
      } catch {
        // Refresh failed → logout user
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default client;
```

```js
// Example usage
import client from './api/client';

// Login
const login = async (username, password) => {
  const res = await client.post('auth/login/', { username, password });
  if (res.data.requires_2fa) {
    // Redirect to 2FA screen
    return { requires_2fa: true, user_id: res.data.user_id };
  }
  localStorage.setItem('access', res.data.access);
  localStorage.setItem('refresh', res.data.refresh);
  return res.data.user;
};

// Get my repairs
const getMyRepairs = () => client.get('repairs/my/');

// Submit a repair
const submitRepair = (data) => client.post('repairs/', data);

// Upload file to repair
const uploadFile = (repairId, file, fileType) => {
  const form = new FormData();
  form.append('file', file);
  form.append('file_type', fileType);
  return client.post(`repairs/${repairId}/files/`, form);
};
```

---

## Running the Project

```bash
# 1. Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Apply migrations
python manage.py migrate

# 4. Create a superuser (Admin)
python manage.py createsuperuser

# 5. Run the development server
python manage.py runserver

# 6. (Optional) Run Django-Q task worker
python manage.py qcluster
```

---

## Switching to PostgreSQL (Production)

1. Update `config/settings/__init__.py` to import from `production` instead of `development`
2. Fill in database credentials in `.env`
3. Run `python manage.py migrate`

No model or code changes required — Django handles the switch transparently.
