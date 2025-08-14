# Mermaid Diagrams Documentation
## Insight Advantage Consulting Platform

*COMP 8967 Final Project - University of Windsor*

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [User Flow Diagrams](#2-user-flow-diagrams)
3. [Database Schema](#3-database-schema)
4. [API Route Structure](#4-api-route-structure)
5. [Authentication & Authorization Flow](#5-authentication--authorization-flow)
6. [Project Matching Process](#6-project-matching-process)
7. [Payment & Subscription Flow](#7-payment--subscription-flow)
8. [Admin Panel Workflow](#8-admin-panel-workflow)

---

## 1. System Architecture Overview

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[React Frontend<br/>TypeScript]
        B[Admin Dashboard]
    end
    
    subgraph "API Gateway"
        D[Express.js Server<br/>Node.js Runtime]
    end
    
    subgraph "Business Logic"
        E[Authentication Service]
        F[Profile Management]
        G[Request Matching]
        H[Messaging System]
        I[Payment Processing]
        J[Analytics Service]
    end
    
    subgraph "Data Layer"
        K[(PostgreSQL Database<br/>Sequelize ORM)]
        L[File Storage<br/>Upload Service]
        M[Email Service<br/>SendGrid/SMTP]
    end
    
    subgraph "External Services"
        N[Payment Gateway]
        O[Email Provider]
        P[Cloud Storage]
    end

    A --> D
    B --> D
    C --> D
    D --> E
    D --> F
    D --> G
    D --> H
    D --> I
    D --> J
    E --> K
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K
    I --> N
    M --> O
    L --> P
```

### Technology Stack

```mermaid
graph LR
    subgraph "Frontend"
        A[React 18]
        B[TypeScript]
        C[Tailwind CSS]
        D[React Router]
        E[React Query]
    end
    
    subgraph "Backend"
        F[Node.js]
        G[Express.js]
        H[Sequelize ORM]
        I[JWT Auth]
        J[Multer Upload]
    end
    
    subgraph "Database"
        K[PostgreSQL]
        L[Redis Cache]
    end
    
    subgraph "Services"
        M[SendGrid Email]
        N[AWS S3 Storage]
        O[Stripe Payments]
    end

    A --> F
    B --> G
    C --> H
    D --> I
    E --> J
    F --> K
    G --> L
    H --> M
    I --> N
    J --> O
```

---

## 2. User Flow Diagrams

### Organization Onboarding Flow

```mermaid
flowchart TD
    A[Organization Registration] --> B[Email Verification]
    B --> C[Basic Company Info]
    C --> D[Company Details & Industry]
    D --> E[Upload Company Documents]
    E --> F[Job/Project Description]
    F --> G[Project Scope & Timeline]
    G --> H[Budget & Requirements]
    H --> I[Contact Preferences]
    I --> J[Review & Submit]
    J --> K[Admin Approval]
    K --> L{Approved?}
    L -->|Yes| M[Account Activated]
    L -->|No| N[Request Modifications]
    N --> F
    M --> O[Dashboard Access]
```

### Consultant Onboarding Flow

```mermaid
flowchart TD
    A[Consultant Registration] --> B[Email Verification]
    B --> C[Professional Profile]
    C --> D[Credentials & Certifications]
    D --> E[Upload Portfolio/Documents]
    E --> F[Service Areas & Expertise]
    F --> G[Availability & Rates]
    G --> H[Background Check]
    H --> I[Skills Assessment]
    I --> J[Review & Submit]
    J --> K[Admin Verification]
    K --> L{Approved?}
    L -->|Yes| M[Profile Published]
    L -->|No| N[Request Additional Info]
    N --> D
    M --> O[Browse Projects]
```

### Project Request & Matching Flow

```mermaid
flowchart TD
    A[Organization Posts Request] --> B[Define Project Requirements]
    B --> C[Set Budget & Timeline]
    C --> D[Request Published]
    D --> E[System Matches Consultants]
    E --> F[Notify Relevant Consultants]
    F --> G[Consultants Review & Apply]
    G --> H[Organization Reviews Applications]
    H --> I{Select Consultant?}
    I -->|Yes| J[Send Interview Invitation]
    I -->|No| K[Request More Applications]
    K --> F
    J --> L[Conduct Interview]
    L --> M{Hire Consultant?}
    M -->|Yes| N[Create Contract]
    M -->|No| O[Continue Review Process]
    O --> H
    N --> P[Project Begins]
    P --> Q[Progress Tracking]
    Q --> R[Project Completion]
    R --> S[Payment & Review]
```

---

## 3. Database Schema

### Core Tables Relationship

```mermaid
erDiagram
    USERS {
        int id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        enum user_type "consultant, organization, admin"
        boolean is_verified
        timestamp created_at
        timestamp updated_at
    }
    
    CONSULTANT_PROFILES {
        int id PK
        int user_id FK
        text bio
        string phone
        string linkedin
        string website
        json skills
        json certifications
        decimal hourly_rate
        enum status "pending, approved, rejected"
        timestamp created_at
        timestamp updated_at
    }
    
    ORGANIZATION_PROFILES {
        int id PK
        int user_id FK
        string company_name
        text company_description
        string industry
        string company_size
        string phone
        string website
        enum status "pending, approved, rejected"
        timestamp created_at
        timestamp updated_at
    }
    
    CONSULTING_REQUESTS {
        int id PK
        int organization_id FK
        string title
        text description
        json requirements
        decimal budget_min
        decimal budget_max
        date start_date
        date end_date
        enum status "draft, published, in_progress, completed, cancelled"
        timestamp created_at
        timestamp updated_at
    }
    
    APPLICATIONS {
        int id PK
        int consulting_request_id FK
        int consultant_id FK
        text proposal
        decimal proposed_rate
        int estimated_hours
        enum status "pending, accepted, rejected, withdrawn"
        timestamp created_at
        timestamp updated_at
    }
    
    CONTRACTS {
        int id PK
        int consulting_request_id FK
        int consultant_id FK
        int organization_id FK
        decimal agreed_rate
        json terms
        date start_date
        date end_date
        enum status "active, completed, terminated"
        timestamp created_at
        timestamp updated_at
    }
    
    MESSAGES {
        int id PK
        int sender_id FK
        int recipient_id FK
        int consulting_request_id FK
        text message
        json attachments
        boolean is_read
        timestamp created_at
    }
    
    PAYMENTS {
        int id PK
        int contract_id FK
        int payer_id FK
        int payee_id FK
        decimal amount
        string currency
        enum status "pending, completed, failed, refunded"
        string stripe_payment_intent_id
        timestamp created_at
        timestamp updated_at
    }
    
    REVIEWS {
        int id PK
        int contract_id FK
        int reviewer_id FK
        int reviewee_id FK
        int rating
        text comment
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ CONSULTANT_PROFILES : "has"
    USERS ||--o{ ORGANIZATION_PROFILES : "has"
    ORGANIZATION_PROFILES ||--o{ CONSULTING_REQUESTS : "creates"
    CONSULTING_REQUESTS ||--o{ APPLICATIONS : "receives"
    CONSULTANT_PROFILES ||--o{ APPLICATIONS : "submits"
    APPLICATIONS ||--o| CONTRACTS : "becomes"
    CONTRACTS ||--o{ PAYMENTS : "generates"
    CONTRACTS ||--o{ REVIEWS : "receives"
    USERS ||--o{ MESSAGES : "sends"
    USERS ||--o{ MESSAGES : "receives"
```

---

## 4. API Route Structure

### Backend API Routes

```mermaid
graph TD
    A[API Root] --> B[Auth Routes]
    A --> C[User Routes]
    A --> D[Onboarding Routes]
    A --> E[Consultant Profiles]
    A --> F[Organization Profiles]
    A --> G[Consulting Requests]
    A --> H[Portfolio Routes]
    A --> I[Upload Routes]
    A --> J[Message Routes]
    A --> K[Payment Routes]
    A --> L[Analytics Routes]
    A --> M[Admin Routes]

    B --> B1[POST login]
    B --> B2[POST register]
    B --> B3[POST logout]
    B --> B4[POST forgot-password]
    B --> B5[POST reset-password]
    B --> B6[POST verify-email]

    C --> C1[GET profile]
    C --> C2[PUT profile]
    C --> C3[DELETE account]
    C --> C4[GET preferences]
    C --> C5[PUT preferences]

    D --> D1[POST consultant]
    D --> D2[POST organization]
    D --> D3[GET status]
    D --> D4[PUT step]

    E --> E1[GET all]
    E --> E2[GET by id]
    E --> E3[PUT update]
    E --> E4[POST approve]
    E --> E5[GET availability]

    F --> F1[GET all]
    F --> F2[GET by id]
    F --> F3[PUT update]
    F --> F4[POST approve]

    G --> G1[GET all requests]
    G --> G2[POST new request]
    G --> G3[GET request by id]
    G --> G4[PUT update request]
    G --> G5[DELETE request]
    G --> G6[POST apply]
    G --> G7[GET applications]

    H --> H1[GET portfolio]
    H --> H2[POST add item]
    H --> H3[PUT update item]
    H --> H4[DELETE item]

    I --> I1[POST avatar]
    I --> I2[POST documents]
    I --> I3[POST portfolio]
    I --> I4[GET file]

    L --> L1[GET dashboard]
    L --> L2[GET revenue]
    L --> L3[GET users]
    L --> L4[GET projects]

    M --> M1[GET users]
    M --> M2[POST suspend user]
    M --> M3[GET analytics]
    M --> M4[POST approve]
```

---

## 5. Authentication & Authorization Flow

### JWT Authentication Process

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as Database
    participant J as JWT Service

    C->>S: POST /api/auth/login (email, password)
    S->>DB: Query user by email
    DB-->>S: User data
    S->>S: Verify password hash
    S->>J: Generate JWT token
    J-->>S: Access token + Refresh token
    S-->>C: { accessToken, refreshToken, user }
    
    Note over C: Store tokens in memory/storage
    
    C->>S: GET /api/protected-route (Authorization: Bearer token)
    S->>J: Verify token
    J-->>S: Token valid + user data
    S->>DB: Execute authorized request
    DB-->>S: Response data
    S-->>C: Protected data

    Note over C,S: Token Refresh Flow
    C->>S: POST /api/auth/refresh (refreshToken)
    S->>J: Verify refresh token
    J-->>S: Valid refresh token
    S->>J: Generate new access token
    J-->>S: New access token
    S-->>C: { accessToken }
```

### Role-Based Access Control

```mermaid
flowchart TD
    A[User Request] --> B{Authenticated?}
    B -->|No| C[Return 401 Unauthorized]
    B -->|Yes| D[Extract User Role]
    D --> E{Check Role Permissions}
    E -->|Admin| F[Full Access]
    E -->|Organization| G{Organization Routes?}
    E -->|Consultant| H{Consultant Routes?}
    E -->|User| I{Public Routes?}
    
    G -->|Yes| J[Allow Access]
    G -->|No| K[Return 403 Forbidden]
    
    H -->|Yes| L[Allow Access]
    H -->|No| M[Return 403 Forbidden]
    
    I -->|Yes| N[Allow Access]
    I -->|No| O[Return 403 Forbidden]
    
    F --> P[Execute Request]
    J --> P
    L --> P
    N --> P
    
    C --> Q[Login Required]
    K --> R[Access Denied]
    M --> R
    O --> R
```

---

## 6. Project Matching Process

### Consultant Matching Algorithm

```mermaid
flowchart TD
    A[New Consulting Request Published] --> B[Extract Requirements]
    B --> C[Query Available Consultants]
    C --> D[Apply Initial Filters]
    
    D --> E{Skills Match?}
    E -->|No| F[Exclude Consultant]
    E -->|Yes| G{Availability Match?}
    
    G -->|No| F
    G -->|Yes| H{Budget Range Match?}
    
    H -->|No| F
    H -->|Yes| I{Location/Remote Preference?}
    
    I -->|No| F
    I -->|Yes| J[Calculate Match Score]
    
    J --> K[Add to Potential Matches]
    K --> L{More Consultants?}
    L -->|Yes| C
    L -->|No| M[Rank by Match Score]
    
    M --> N[Send Notifications to Top Matches]
    N --> O[Track Response Rates]
    O --> P[Update Matching Algorithm]
```

### Match Scoring System

```mermaid
graph TD
    A[Consultant Profile] --> B[Calculate Match Score]
    C[Request Requirements] --> B
    
    B --> D[Skills Compatibility: 40%]
    B --> E[Experience Level: 25%]
    B --> F[Availability: 20%]
    B --> G[Budget Alignment: 10%]
    B --> H[Past Performance: 5%]
    
    D --> I{Exact Match?}
    I -->|Yes| J[Score: 100]
    I -->|Partial| K[Score: 60-80]
    I -->|No| L[Score: 0]
    
    E --> M{Experience Level}
    M -->|Senior| N[Score: 90-100]
    M -->|Mid-Level| O[Score: 70-90]
    M -->|Junior| P[Score: 50-70]
    
    F --> Q{Available?}
    Q -->|Immediately| R[Score: 100]
    Q -->|Within Week| S[Score: 80]
    Q -->|Within Month| T[Score: 60]
    
    J --> U[Final Weighted Score]
    K --> U
    L --> U
    N --> U
    O --> U
    P --> U
    R --> U
    S --> U
    T --> U
    
    U --> V{Score > 70?}
    V -->|Yes| W[Include in Recommendations]
    V -->|No| X[Exclude from Recommendations]
```

---

## 7. Payment & Subscription Flow

### Payment Processing Flow

```mermaid
sequenceDiagram
    participant O as Organization
    participant P as Platform
    participant S as Stripe
    participant C as Consultant
    participant DB as Database

    O->>P: Initiate Payment for Project
    P->>DB: Create Payment Record (pending)
    P->>S: Create Payment Intent
    S-->>P: Payment Intent ID
    P-->>O: Client Secret
    
    O->>S: Confirm Payment (client-side)
    S->>P: Webhook: Payment Succeeded
    P->>DB: Update Payment Status (completed)
    P->>DB: Calculate Platform Fee
    P->>DB: Calculate Consultant Payout
    
    P->>C: Notify Payment Received
    P->>O: Confirm Payment Success
    
    Note over P: Hold funds for dispute period
    
    P->>S: Create Transfer to Consultant
    S-->>P: Transfer Confirmation
    P->>DB: Update Transfer Status
    P->>C: Notify Funds Transferred
```

### Subscription Management

```mermaid
stateDiagram-v2
    [*] --> Free: New User Registration
    Free --> BasicPlan: Upgrade to Basic
    Free --> PremiumPlan: Upgrade to Premium
    BasicPlan --> PremiumPlan: Plan Upgrade
    PremiumPlan --> BasicPlan: Plan Downgrade
    BasicPlan --> Free: Cancel Subscription
    PremiumPlan --> Free: Cancel Subscription
    
    BasicPlan --> Suspended: Payment Failed
    PremiumPlan --> Suspended: Payment Failed
    Suspended --> BasicPlan: Payment Resolved
    Suspended --> PremiumPlan: Payment Resolved
    Suspended --> Free: Grace Period Expired
    
    Free: Free Tier
    Free: Limited Features
    
    BasicPlan: Basic Plan ($29/month)
    BasicPlan: Standard Features
    
    PremiumPlan: Premium Plan ($99/month)
    PremiumPlan: All Features
    
    Suspended: Payment Issues
    Suspended: Limited Access
```

---

## 8. Admin Panel Workflow

### Admin Dashboard Components

```mermaid
graph TD
    A[Admin Dashboard] --> B[User Management]
    A --> C[Content Moderation]
    A --> D[Analytics & Reports]
    A --> E[System Settings]
    A --> F[Financial Management]

    B --> B1[View All Users]
    B --> B2[Approve/Reject Profiles]
    B --> B3[Suspend/Ban Users]
    B --> B4[User Activity Logs]

    C --> C1[Review Pending Content]
    C --> C2[Moderate Reported Content]
    C --> C3[Manage Platform Policies]
    C --> C4[Content Guidelines]

    D --> D1[Platform Metrics]
    D --> D2[User Analytics]
    D --> D3[Revenue Reports]
    D --> D4[Performance Monitoring]

    E --> E1[Platform Configuration]
    E --> E2[Feature Flags]
    E --> E3[Email Templates]
    E --> E4[Security Settings]

    F --> F1[Transaction Overview]
    F --> F2[Commission Tracking]
    F --> F3[Payout Management]
    F --> F4[Dispute Resolution]
```

### Content Moderation Workflow

```mermaid
flowchart TD
    A[Content Submitted] --> B[Automated Screening]
    B --> C{Flagged Content?}
    C -->|No| D[Auto-Approve]
    C -->|Yes| E[Queue for Manual Review]
    
    E --> F[Admin Reviews Content]
    F --> G{Approve Content?}
    G -->|Yes| H[Publish Content]
    G -->|No| I[Reject Content]
    
    I --> J[Notify User of Rejection]
    J --> K[Provide Feedback]
    K --> L[User Can Resubmit]
    L --> A
    
    H --> M[Content Live]
    D --> M
    
    M --> N{User Reports?}
    N -->|Yes| O[Review Reported Content]
    N -->|No| P[Content Remains Live]
    
    O --> Q{Violates Policy?}
    Q -->|Yes| R[Remove Content]
    Q -->|No| S[Keep Content Live]
    
    R --> T[Warn/Suspend User]
    S --> P
```

---

## Implementation Notes

### Diagram Usage Guidelines

1. **System Architecture**: Use for technical documentation and stakeholder presentations
2. **User Flows**: Reference during UI/UX design and user testing
3. **Database Schema**: Essential for development team and database administration
4. **API Routes**: Documentation for frontend developers and API consumers
5. **Authentication**: Critical for security implementation and auditing
6. **Matching Algorithm**: Business logic documentation and optimization
7. **Payment Flow**: Compliance and financial audit requirements
8. **Admin Workflows**: Training materials for admin users

### Tools for Viewing Diagrams

- **Mermaid Live Editor**: https://mermaid.live
- **VS Code Extension**: Mermaid Preview
- **GitHub**: Native Mermaid support in markdown
- **GitLab**: Built-in diagram rendering
- **Notion**: Mermaid diagram blocks

### Maintenance

- Update diagrams when system architecture changes
- Review user flows after UI updates
- Keep database schema diagrams synchronized with migrations
- Update API documentation after route changes

---

*This document serves as the comprehensive visual documentation for the Insight Advantage consulting platform project. All diagrams are created using Mermaid syntax for easy version control and collaboration.*