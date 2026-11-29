# CareConnect REST API Documentation

Base URL: `http://localhost:5000/api` (Local) or `https://careconnect-api.onrender.com/api` (Production)

Standard Response Envelope:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

---

## 1. Authentication Endpoints

### `POST /auth/register`
Register a new user account.
- **Request Body:**
  ```json
  {
    "fullName": "Priya Patil",
    "email": "priya@example.com",
    "password": "Password123!",
    "role": "PATIENT"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Account registered successfully",
    "data": {
      "user": { "id": "user_123", "email": "priya@example.com", "fullName": "Priya Patil", "role": "PATIENT" },
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### `POST /auth/login`
Authenticate with email and password.
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "UserPassword123!"
  }
  ```
- **Response (200 OK):** Returns user profile and JWT bearer token.

### `GET /auth/me`
Retrieve profile of currently authenticated user.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** UserProfile object.

---

## 2. Symptom & Assessment Endpoints

### `GET /symptoms`
Retrieve the curated clinical symptom catalogue.
- **Query Parameters (Optional):**
  - `bodyArea`: `head`, `chest`, `abdomen`, `limbs`, `skin`, `throat_neck`, `whole_body`
  - `category`: `respiratory`, `cardiovascular`, `gastrointestinal`, `neurological`, `ent`, `dermatological`, `general`
  - `query`: Keyword filter string

### `POST /assessments/submit`
Submit user symptoms for deterministic clinical triage evaluation.
- **Headers (Optional):** `Authorization: Bearer <token>` (enables auto-saving to user records)
- **Request Body:**
  ```json
  {
    "age": 30,
    "gender": "female",
    "symptoms": [
      {
        "symptomId": "cough",
        "symptomName": "Persistent Cough",
        "severity": "moderate",
        "durationDays": 4,
        "progression": "stable"
      }
    ],
    "preExistingConditions": ["Asthma"],
    "allergies": ["Penicillin"]
  }
  ```
- **Response (200 OK):** Returns structured `AssessmentResult` with urgency level, matched condition probabilities, precautions, and warning signs.

### `GET /assessments/history`
Retrieve past assessments for the authenticated user.
- **Headers:** `Authorization: Bearer <token>`

---

## 3. Healthcare Facility & Doctor Endpoints

### `GET /facilities`
Search and filter nearby medical facilities.
- **Query Parameters:**
  - `type`: `hospital`, `clinic`, `pharmacy`, `diagnostic_center`
  - `query`: Text search by name or address
  - `lat`, `lng`: Geolocation coordinates (triggers distance calculation)
  - `radiusKm`: Search radius in kilometers (default: 30)
  - `isVerifiedOnly`: `true` | `false`
  - `isOpen24HoursOnly`: `true` | `false`

### `GET /facilities/:id`
Retrieve detailed profile of a facility including available services, emergency ER numbers, and associated doctors.

### `GET /facilities/doctors`
Search verified medical doctors by specialization, city, or name.

---

## 4. Admin Management Endpoints

All admin endpoints require `Authorization: Bearer <admin-token>` with `ADMIN` role.

- `GET /admin/stats`: Aggregate system statistics.
- `GET /admin/users`: List registered accounts.
- `PATCH /admin/facilities/:id/verify`: Approve and verify a facility listing.
- `POST /admin/facilities`: Add a new verified medical facility.
- `POST /admin/diseases`: Add a new condition to the clinical rule catalog.
