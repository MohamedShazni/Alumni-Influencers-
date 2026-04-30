# Combined Architecture Report for Coursework 1 and Coursework 2

## 1. Executive Summary

This report presents a single, integrated architecture view for the Alumni Influencers Web API project. It covers both Coursework 1 and the CW2 extension within the same document, allowing an evaluator to understand: the system architecture, data model, MVC flow, endpoints, routing, and load-balancing considerations at a glance.

The report includes:
- overall system architecture
- database schema and entity relationships
- MVC application flow
- API routing paths and endpoint behavior
- load balancing and deployment considerations
- CW2 extension design and integration strategy

---

## 2. System Architecture Overview

The application is implemented as a Node.js / Express REST API backed by MongoDB. It serves authenticated alumni and student users, handles file uploads, and executes daily cron-driven business rules for the bidding mechanism.

### 2.1 Architecture Components

- Client / Front-end: any HTTP client / AR client consuming REST endpoints
- Express Server: `app.js` / `server.js`
- Route layer: `/routes/*`
- Controller layer: `/controllers/*`
- Model layer: `/models/*`
- Database: MongoDB via Mongoose
- Storage: local filesystem for uploaded images
- Cron service: `node-cron` to determine daily bid winners
- Swagger: API documentation via `swagger.yaml`

### 2.2 High-Level Architecture Diagram

```mermaid
flowchart LR
  A[Client / AR Web Client] -->|HTTPS / REST| B[Express API Server]
  B --> C[Routes]
  C --> D[Controllers]
  D --> E[MongoDB via Mongoose]
  D --> F[Local Upload Storage]
  D --> G[Email Service via SMTP]
  D --> H[Swagger UI / API Docs]
  B --> I[Rate Limiter / Helmet / CORS]
  D --> J[API Usage Tracking]
  E --> K[User, Profile, Bid, TokenBlacklist, ApiUsage]

  subgraph Server
    B
    C
    D
    I
    H
    J
  end

  subgraph Persistence
    E
    F
  end
```

### 2.3 Explanation

- The server receives requests from the client and protects routes using JWT-based authentication.
- Requests are routed through Express `routes/*`, handed to controller functions in `controllers/*`, and persisted using Mongoose models.
- Uploaded profile images are stored locally in the `uploads/` folder and served as static assets.
- A background cron job runs daily to compute the winning bid and update related bid status records.
- Swagger exposes documentation at `/api-docs`.

---

## 3. MVC Architecture and Request Flow

The application follows an MVC-like separation:
- Routes: `routes/*.js`
- Controllers: `controllers/*.js`
- Models: `models/*.js`

### 3.1 MVC Flow Diagram

```mermaid
flowchart TD
  subgraph Client
    A[HTTP Client / Browser] -->|Request| B[Express Router]
  end
  B --> C[Auth Middleware]
  B --> D[Controller Action]
  D --> E[Model / Mongoose Query]
  E --> F[MongoDB]
  F --> E
  E --> D
  D --> G[JSON Response]
  G --> A

  style D fill:#f9f,stroke:#333,stroke-width:1px
  style E fill:#bbf,stroke:#333,stroke-width:1px
  style C fill:#ffe0b2,stroke:#333,stroke-width:1px
```

### 3.2 Route-to-Controller Mapping

- `/api/auth/*` → `routes/auth.js` → `controllers/auth.js`
- `/api/profile/*` → `routes/profile.js` → `controllers/profile.js`
- `/api/bid/*` → `routes/bid.js` → `controllers/bid.js`
- `/api/featured-alumni/*` → `routes/featured-alumni.js` → `controllers/featured-alumni.js`
- `/api/stats/*` → `routes/stats.js` → `controllers/stats.js`

### 3.3 Security and Middleware

- `helmet()` for HTTP header security
- `cors()` to allow cross-origin requests
- `express-rate-limit` on `/api/` to prevent brute force and abuse
- `protect` middleware verifies JWT and prevents revoked tokens using `TokenBlacklist`
- Authenticated requests are logged via `ApiUsage`

---

## 4. Database Schema and Relationships

The data model is built using Mongoose schemas. The primary entities are:
- `User`
- `Profile`
- `Bid`
- `TokenBlacklist`
- `ApiUsage`

### 4.1 Database Schema Diagram

```mermaid
erDiagram
  USER ||--o{ PROFILE : owns
  USER ||--o{ BID : places
  USER ||--o{ APIUSAGE : tracked_by
  USER ||--o{ TOKENBLACKLIST : blacklists

  USER {
    ObjectId _id PK
    String name
    String email
    String password
    String role
    Boolean isVerified
    String verificationToken
    String resetPasswordToken
    Date resetPasswordExpires
    Date createdAt
  }
  PROFILE {
    ObjectId _id PK
    ObjectId user FK
    String bio
    String linkedInUrl
    Array degrees
    Array certifications
    Array licences
    Array courses
    Array employmentHistory
    String profileImageUrl
    Boolean attendedUniversityEvent
    Date createdAt
    Date updatedAt
  }
  BID {
    ObjectId _id PK
    ObjectId alumni FK
    Number amount
    String status
    Date createdAt
  }
  TOKENBLACKLIST {
    ObjectId _id PK
    String token
    Date createdAt
  }
  APIUSAGE {
    ObjectId _id PK
    ObjectId user FK
    String endpoint
    String method
    String ip
    Date timestamp
  }
```

### 4.2 Key Data Relationships

- `Profile.user` references `User._id` and is unique per user.
- `Bid.alumni` references `User._id` and stores bid activity for alumni accounts.
- `ApiUsage.user` references `User._id` for audit tracking.
- `TokenBlacklist.token` stores revoked JWTs for logout invalidation.

### 4.3 Notes on Data Flow

- User accounts are created, then profiles are created/updated separately.
- Bids are created by alumni users and analyzed daily by cron jobs.
- The featured alumni endpoint looks up the latest `Bid` with status `won` and returns the associated `Profile`.

---

## 5. API Routing and Endpoints

This section defines the exposed endpoints, HTTP methods, security, and purpose.

### 5.1 Endpoint Inventory

| Path | Method | Auth | Purpose |
|---|---|---|---|
| `/api/auth/register` | POST | No | Register new user |
| `/api/auth/login` | POST | No | Authenticate and receive JWT |
| `/api/auth/logout` | POST | Yes | Revoke current JWT |
| `/api/auth/verifyemail/:token` | GET | No | Confirm user email |
| `/api/auth/forgotpassword` | POST | No | Request password reset |
| `/api/auth/resetpassword/:token` | PUT | No | Reset password |
| `/api/profile` | GET | No | Get all profiles |
| `/api/profile` | POST | Yes | Create or update current profile |
| `/api/profile/me` | GET | Yes | Get profile for current user |
| `/api/profile/user/:user_id` | GET | No | Get profile by user ID |
| `/api/profile/upload-image` | POST | Yes | Upload profile image |
| `/api/bid` | POST | Yes | Place a new bid |
| `/api/bid` | PUT | Yes | Increase or update existing bid |
| `/api/bid/status` | GET | Yes | Get today's bid status |
| `/api/featured-alumni` | GET | No | Retrieve featured alumni profile |
| `/api/stats` | GET | Yes | Retrieve API usage statistics |
| `/api-docs` | GET | No | Swagger documentation UI |

### 5.2 Request Routing Diagram

```mermaid
flowchart LR
  A[Client] -->|POST /api/auth/login| B[Auth Route]
  A -->|POST /api/auth/register| C[Auth Route]
  A -->|GET /api/profile| D[Profile Route]
  A -->|POST /api/profile| D
  A -->|POST /api/bid| E[Bid Route]
  A -->|GET /api/bid/status| E
  A -->|GET /api/featured-alumni| F[Featured Alumni Route]
  A -->|GET /api/stats| G[Stats Route]

  B --> H[Auth Controller]
  C --> H
  D --> I[Profile Controller]
  E --> J[Bid Controller]
  F --> K[Featured Alumni Controller]
  G --> L[Stats Controller]
```

### 5.3 API Behavior Notes

- Authentication uses JWT signed with `process.env.JWT_SECRET` and expiration from `JWT_EXPIRE`.
- The `/api/profile` POST endpoint is protected and upserts user profile data.
- All protected routes log usage via `ApiUsage` for auditing.
- `featured-alumni` only returns the latest won bid profile, making it a read-only public endpoint.

---

## 6. Load Balancing and Deployment Architecture

The app is currently structured for a single-instance Express server, but it can be scaled using standard load balancing patterns.

### 6.1 Load Balancing Diagram

```mermaid
flowchart TB
  ClientA[Client A] -->|HTTPS| LB[Load Balancer]
  ClientB[Client B] -->|HTTPS| LB
  LB --> S1[Express Instance 1]
  LB --> S2[Express Instance 2]
  LB --> S3[Express Instance 3]
  S1 --> DB[MongoDB Cluster]
  S2 --> DB
  S3 --> DB
  S1 --> U[Shared Upload Storage / CDN]
  S2 --> U
  S3 --> U
```

### 6.2 Notes for Scaling

- Use a load balancer or reverse proxy (e.g., NGINX, Azure App Service, AWS ELB).
- Multiple Express instances can share a MongoDB Atlas cluster.
- Shared upload storage should be externalized when scaled beyond one host. For production, use:
  - Azure Blob Storage, AWS S3, or another object store
  - CDN for static image delivery
- Persistent cron jobs should be executed from a single scheduler instance to avoid duplicate winner calculation.

### 6.3 Production Readiness

- Move uploads from local disk to remote object storage.
- Configure environment variables securely.
- Enable HTTPS, strong CORS rules, and stricter rate limiting.
- Use a managed MongoDB cluster and configure retries.

---

## 7. CW2 Extension Design (Same Report)

This section extends the same report for CW2 by describing how the application architecture evolves without splitting into a separate document.

### 7.1 CW2 Objectives

For CW2, the application can be extended to support:
- richer alumni event and bidding dashboards
- more advanced analytics and stats
- improved user profile completion workflows
- additional role-based authorization
- better multi-instance deployability

### 7.2 CW2 Extension Architecture

The existing architecture remains the foundation. CW2 adds new modules and optionally a service layer for business logic.

```mermaid
flowchart LR
  A[Client] --> B[Express API]
  B --> C[Routes]
  C --> D[Controllers]
  D --> E[Service Layer (Optional for CW2)]
  E --> F[Models / DB]
  F --> G[MongoDB]
  D --> H[External Services]
  H --> I[Email / Analytics / Notifications]
```

### 7.3 New CW2 Components

Potential CW2 additions:
- `controllers/events.js` for alumni event management
- `controllers/analytics.js` for bid and user statistics
- `routes/events.js`, `routes/analytics.js`
- `models/Event.js` and `models/Notification.js`
- `services/` directory to hold specialized logic for bidding and rewards
- `middleware/authorize.js` for fine-grained role access

### 7.4 CW2 Database Schema Additions

Possible CW2 schema extensions:

- `Event` model for event metadata
- `Notification` model for user alerts
- `AuditTrail` model for more granular history tracking

```mermaid
erDiagram
  USER ||--o{ EVENT : owns
  USER ||--o{ NOTIFICATION : receives
  EVENT ||--o{ BID : contains

  EVENT {
    ObjectId _id PK
    String title
    Date startDate
    Date endDate
    String description
    Boolean isActive
  }
  NOTIFICATION {
    ObjectId _id PK
    ObjectId user FK
    String type
    String message
    Boolean read
    Date createdAt
  }
```

### 7.5 CW2 Routing and Features

New CW2 endpoints may include:
- `/api/events` to list, create, and update alumni events
- `/api/analytics` to return daily/monthly bid and usage statistics
- `/api/notifications` to manage user alerts
- `/api/admin/*` for administrator-only operations

The API design remains consistent with the existing route/controller pattern.

---

## 8. Authentication and Security Flow

### 8.1 Authentication Sequence

```mermaid
sequenceDiagram
  participant Client
  participant API
  participant DB

  Client->>API: POST /api/auth/login
  API->>DB: findOne(User by email)
  DB-->>API: user record
  API->>API: verify password, create JWT
  API-->>Client: return JWT
  Client->>API: GET /api/profile/me (Bearer token)
  API->>API: verify JWT
  API->>DB: ensure token not blacklisted
  API->>DB: find user and profile
  API-->>Client: profile data
```

### 8.2 Token Revocation

- Logout is implemented by storing the current token in `TokenBlacklist`.
- Protected routes verify the token is not present in the blacklist.
- Blacklisted tokens expire automatically after 30 days.

### 8.3 Data Protection

- Passwords are hashed with `bcrypt`.
- Sensitive fields are excluded from default queries: `User.password` is `select: false`.
- Email verification and password reset use cryptographically generated tokens.

---

## 9. Detailed Endpoint Mapping and Behavior

This section explains the major endpoint groups and how they work.

### 9.1 Authentication Endpoints

- `POST /api/auth/register`
  - Validates name, email, and password
  - Requires a university email ending `@westminster.ac.uk`
  - Creates a user and sends verification instructions

- `POST /api/auth/login`
  - Accepts email and password
  - Returns an access token on success

- `POST /api/auth/logout`
  - Revokes current JWT
  - Stores token in `TokenBlacklist`

- `GET /api/auth/verifyemail/:token`
  - Activates the user if the token matches

- `POST /api/auth/forgotpassword`
  - Generates a reset token and sends email

- `PUT /api/auth/resetpassword/:token`
  - Resets the password if token is valid

### 9.2 Profile Endpoints

- `GET /api/profile`
  - Lists all profiles publicly

- `POST /api/profile`
  - Creates or updates the current user’s profile
  - Protected by JWT

- `GET /api/profile/me`
  - Returns the current user's profile

- `GET /api/profile/user/:user_id`
  - Returns any user profile by ID

- `POST /api/profile/upload-image`
  - Protected upload endpoint
  - Saves profile image to `/uploads`

### 9.3 Bidding Endpoints

- `POST /api/bid`
  - Alumni-only endpoint to place a bid
  - Prevents invalid amounts and enforces diversity-based winning limits

- `PUT /api/bid`
  - Allows an alumni user to increase an active bid amount
  - Updates winning/outbid status as needed

- `GET /api/bid/status`
  - Returns today's latest bid status for the user

### 9.4 Featured Alumni and Stats

- `GET /api/featured-alumni`
  - Public endpoint returning the current Alumni of the Day

- `GET /api/stats`
  - Authenticated endpoint returning API usage logs

---

## 10. CW2 Integration Notes and Single-Report Strategy

This report is intentionally written as one document for both CW1 and CW2. The CW2 extension is described as an evolution of the existing architecture, not as a second separate report.

### 10.1 Benefits of a Combined Report

- Evaluator sees the full system and its roadmap together
- Reuse of existing architecture diagrams with CW2 enhancement layers
- Clear traceability from CW1 implementation to CW2 extension

### 10.2 Future CW2 Improvements

Recommended future improvements for CW2:
- external object storage for uploaded assets
- a shared cache or Redis for session and rate-limiting state
- event-driven winner selection for better scaling
- admin dashboards, analytics, and read-only reporting APIs
- stronger RBAC and multi-tenant support if the system scales beyond one university

---

## 11. Summary for the Evaluator

This document gives a concise but complete view of how the Alumni Influencers API is built.

Key takeaways:
- Modern Node.js / Express architecture with separated route, controller, and model layers
- MongoDB schema design captures user, profile, bidding, and usage tracking data
- JWT auth plus token blacklisting provides logout security
- Daily cron rules ensure the Alumni of the Day is selected consistently
- The system is ready to scale using load balancing and external storage
- CW2 extension is mapped within the same report, preserving continuity

> The architecture makes it easy to follow how requests travel from client to database, how business rules are enforced, and how future CW2 features can be added cleanly.

### A. Dynamic Analytics Dashboard
- **Real-time KPI Cards**: Implemented dynamic counters for Total Alumni, Employment Rates, and Industry Distribution using live MongoDB aggregations.
- **Data Visualization**: Integrated Chart.js to provide visual insights into graduation trends and skill gaps across the alumni network.

### B. Advanced Alumni Directory
- **Server-Side Filtering**: Developed a robust filtering system allowing users to search by Programme, Graduation Year, and Industry Sector.
- **Responsive UI**: A mobile-first table design that ensures accessibility across all device sizes.

### C. Comprehensive Profile Management
- **Image Upload System**: Integrated a secure profile picture upload flow using Multer and static file serving.
- **Dynamic Portfolios**: Built a dynamic form system allowing alumni to manage arrays of Degrees, Employment History, and Skills without page reloads.

### D. Blind Bidding System
- **"Alumni of the Day" Auction**: A complete gamified system where alumni bid to be featured on the portal.
- **Blind Logic**: Implemented "Winning vs Outbid" feedback without exposing competitor bid amounts.
- **Diversity Constraints**: Coded server-side limits (3-4 wins per month) to ensure platform fairness and diversity.
