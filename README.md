# B2B Enterprise User Management Frontend

Production-ready, highly accessible, and modular React 19 + TypeScript frontend application built on Vite and Tailwind CSS.

---

## Technical Stack
- **Framework**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS (with CSS custom variables supporting dynamic light/dark/system themes)
- **Routing**: React Router v7 (with AuthGuard and PermissionGuard wrappers)
- **State Management**: Redux Toolkit & RTK Query
- **Form Validation**: React Hook Form with Zod schema verification
- **API Client**: Axios Client (configured with custom interceptors for automatic JWT Refresh Token rotations and request retries)
- **Charts**: Recharts
- **Toast Manager**: Sonner

---

## Getting Started

### Prerequisites
Make sure you have Node.js (v18+) and npm installed.

### Setup and Installation
1. Install all dependencies:
   ```bash
   npm install
   ```
2. Setup local configurations:
   Create a `.env` in the root folder if custom API endpoints are required (defaults to `http://localhost:8080/api/v1`).
3. Boot development server:
   ```bash
   npm run dev
   ```
   The portal will start at `http://localhost:5173`.

---

## Project Structure & Architecture
The layout follows a **Feature-Based Architecture**:
- `src/app`: Central Redux store, providers, and routing mappings.
- `src/components`: UI shared layout containers (Sidebar, TopNav, Form inputs, and Skeletons).
- `src/features`: Isolated, self-contained business domains:
  - `auth/`: Login, registration, recovery, and email verification.
  - `dashboard/`: Analytics metrics grid, line and bar activity charts.
  - `users/`: Searchable, sortable user directory with CRUD dialogs and CSV exporter.
  - `roles/`: Permissions assignment grid and role creators.
  - `permissions/`: Visual Role-Permission matrix.
  - `auditlogs/`: Detailed audit events browser and details drawers.
  - `profile/` & `settings/`: User profile editing (name, phone number, location), password resets, and alert controls.
- `src/services`: Central Axios API client with automatic token refreshing interceptors.

---

## Routing Configurations

### Public Routes (Anonymous)
- `/login` - Credential entrance.
- `/register` - Administrative account creation.
- `/forgot-password` - Trigger recovery token email.
- `/reset-password` - Form to input new password.
- `/verify-email` - Auto-triggered verification call on page load.

### Protected Routes (Requires Auth + RBAC Guard)
- `/dashboard` - Metrical overview.
- `/users` - Paginated user directory (requires `READ_USER` or admin roles).
- `/roles` - Customize security groups (requires `MANAGE_ROLES`).
- `/permissions` - Authorization matrix layout (requires `MANAGE_PERMISSIONS`).
- `/audit-logs` - System transaction log feed (requires `VIEW_AUDIT_LOGS`).
- `/profile` - Edit personal info (name, phone number, password) and location details (accessible by all users).
- `/settings` - Toggle theme colors, notification alerts, and mock MFA settings.

---

## Production Deployment

### Docker Build
1. Build the production Nginx container:
   ```bash
   docker build -t b2b-frontend:latest .
   ```
2. Run the container:
   ```bash
   docker run -d -p 80:80 b2b-frontend:latest
   ```
   The server will compile the Vite assets and serve them statically via Nginx on port `80` with SPA redirection support.
