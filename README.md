# IP Resolver

A Dockerized full-stack web application that displays the current host's public and internal IP addresses, resolves domain names to IP addresses, and maintains a visible history of resolved domains.

## 🏗️ Architecture

### High-Level Overview

```
┌─────────────┐         HTTP/REST API         ┌─────────────┐
│   Frontend  │ ────────────────────────────> │   Backend   │
│  (React +   │                               │ (Express +  │
│ TypeScript) │ <──────────────────────────── │  Node.js)   │
│             │                               │             │
│ Port: 3000  │                               │ Port: 4000  │
└─────────────┘                               └─────────────┘
       │                                              │
       │                                              │
       └──────────────────────────────────────────────┘
                    Docker Network
```

### Communication Flow

1. **Frontend → Backend**: The frontend makes REST API calls to the backend
2. **API Proxy**: In Docker, nginx (frontend container) proxies `/api/*` requests to the backend service
3. **Backend Services**: 
   - Fetches public IP from external service (ipify.org)
   - Resolves internal IP from system network interfaces
   - Performs DNS resolution using Node.js `dns` module

### Technology Stack

- **Frontend**: React 18 + TypeScript + Vite + SCSS
- **Backend**: Node.js 20 + Express + TypeScript
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx (for serving frontend and proxying API requests)
- **Package Manager**: npm

## 📡 API Endpoints

### GET `/api/ip`

Returns the current host's public and internal IP addresses.

**Response:**
```json
{
  "publicIp": "x.x.x.x",
  "internalIp": "x.x.x.x"
}
```

**Implementation Notes:**
- Public IP is fetched from `https://api.ipify.org`
- Internal IP is resolved from system network interfaces (first non-loopback IPv4)

### POST `/api/resolve`

Resolves a domain name to an IP address.

**Request Body:**
```json
{
  "domain": "example.com"
}
```

**Response:**
```json
{
  "domain": "example.com",
  "ip": "x.x.x.x"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid or missing domain
- `500 Internal Server Error`: DNS resolution failed

**Implementation Notes:**
- Validates domain format (basic regex check)
- Uses Node.js `dns.lookup()` for resolution
- Returns IPv4 addresses only

### GET `/health`

Health check endpoint for Docker health checks.

**Response:**
```json
{
  "status": "ok"
}
```

## 🚀 Installation & Usage

### Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (for local development)

### Running with Docker Compose (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd ip-resolver
```

2. Build and start all services:
```bash
docker compose up --build
```

3. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

4. Stop the services:
```bash
docker compose down
```

### Local Development

#### Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run dev
```

The backend will run on http://localhost:4000

#### Frontend

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run dev
```

The frontend will run on http://localhost:3000 (Vite dev server proxies `/api` to backend)

## 🧪 Testing & Building

### Backend

```bash
cd backend

# Type check
npm run typecheck

# Build
npm run build

# Run production build
npm start
```

### Frontend

```bash
cd frontend

# Type check
npm run typecheck

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔄 CI/CD Pipeline

### GitHub Actions

The CI pipeline (`.github/workflows/ci.yml`) runs on every push and pull request:

1. **Backend Job**:
   - Installs dependencies
   - Runs TypeScript type checking
   - (Optional) Runs tests if present

2. **Frontend Job**:
   - Installs dependencies
   - Runs TypeScript type checking
   - Builds production assets

3. **Docker Build Job**:
   - Builds backend Docker image
   - Builds frontend Docker image
   - Validates `docker-compose.yml` syntax

**Why these checks?**
- Type checking catches errors before runtime
- Building validates that code compiles correctly
- Docker builds ensure containers can be created successfully

### GitLab CI

Equivalent pipeline (`.gitlab-ci.yml`) with stages:
- `install`: Install dependencies
- `test`: Type checking
- `build`: Build frontend assets
- `docker-build`: Build Docker images

## 🎨 Design Decisions

### Frontend

1. **State Management**: Using React hooks (`useState`, `useEffect`) - simple and sufficient for this application. No need for Redux or Context API.

2. **History Duplicates**: Duplicate domains are allowed in history. Each resolution creates a new entry with a timestamp. This allows tracking if a domain's IP changes over time.

3. **Loading States**: Separate loading states for IP fetch and domain resolution provide better UX feedback.

4. **Error Handling**: User-friendly error messages displayed inline with clear styling, via a reusable `ErrorMessage` component.

5. **Styling**: Custom SCSS (no heavy UI frameworks) with shared variables, component-scoped styles, and a responsive, mobile-friendly layout.

6. **Componentization**: UI split into focused components (`Header`, `IpAddresses`, `DomainResolver`, `HistoryList`, `HistoryItem`, `Spinner`, `ErrorMessage`) to keep concerns separated and the `App` component thin.

### Backend

1. **Public IP Service**: Using `ipify.org` - simple, reliable, no authentication required. Alternative services could be used (ip-api.com, icanhazip.com).

2. **Internal IP Resolution**: Uses Node.js `os.networkInterfaces()` to find the first non-loopback IPv4 address. This typically returns the primary network interface's IP.

3. **DNS Resolution**: Using Node.js `dns.lookup()` which respects system DNS configuration and `/etc/hosts` file.

4. **Error Handling**: Clear error messages with appropriate HTTP status codes (400 for client errors, 500 for server errors).

5. **CORS**: Enabled for all origins (suitable for development). In production, restrict to specific domains.

### Docker

1. **Multi-stage Builds**: Both frontend and backend use multi-stage Dockerfiles to minimize image size.

2. **Nginx Proxy**: Frontend nginx configuration proxies `/api` requests to backend service. This allows the frontend to make relative API calls (no hard-coded API base URL in the built assets).

3. **Health Checks**: Backend includes a health check endpoint for Docker health monitoring.

4. **Network Isolation**: Both services run on the same Docker network for secure inter-container communication.

5. **Port Mapping**: 
   - Frontend: 3000 (host) → 80 (container)
   - Backend: 4000 (host) → 4000 (container)

### Tradeoffs

1. **Vite Environment Variables**: Vite bundles environment variables at build time, not runtime. This means the API URL is baked into the build. In production, we use nginx to proxy requests, so relative URLs work. Alternative: Use runtime configuration or a separate config endpoint.

2. **No Database**: History is stored in frontend state only. On page refresh, history is lost. For persistence, you'd need a database (PostgreSQL, MongoDB, etc.) and additional API endpoints.

3. **No Authentication**: The API is open. In production, you'd want authentication/authorization.

4. **Simple Domain Validation**: Basic regex validation. For production, use a more robust domain validation library.

## 📁 Project Structure

```
ip-resolver/
├── backend/
│   ├── src/
│   │   └── server.ts              # Express server and API endpoints
│   ├── Dockerfile                 # Backend Docker image
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Main React component (composition only)
│   │   ├── App.scss               # App-level styles
│   │   ├── main.tsx               # React entry point
│   │   ├── styles/
│   │   │   ├── index.scss         # Global styles
│   │   │   └── variables.scss     # Shared SCSS variables (colors, etc.)
│   │   ├── components/
│   │   │   ├── Header/            # Header component + styles
│   │   │   ├── IpAddresses/       # IP addresses section + styles
│   │   │   ├── DomainResolver/    # Resolve-domain form + styles
│   │   │   ├── HistoryList/       # History list container + styles
│   │   │   ├── HistoryItem/       # Single history item + styles
│   │   │   ├── Spinner/           # Reusable loading spinner + styles
│   │   │   └── ErrorMessage/      # Reusable error message + styles
│   │   ├── services/
│   │   │   └── api.ts             # Frontend API client (fetch/resolve)
│   │   ├── types/
│   │   │   └── index.ts           # Shared TypeScript interfaces
│   │   └── vite-env.d.ts          # Vite TypeScript helpers
│   ├── public/
│   │   ├── index.html
│   │   └── vite.svg
│   ├── Dockerfile                 # Frontend Docker image (Vite build + nginx)
│   ├── nginx.conf                 # Nginx configuration (serves app + /api proxy)
│   ├── vite.config.ts
│   ├── package.json
│   └── tsconfig.json
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI
├── .gitlab-ci.yml                 # GitLab CI
├── docker-compose.yml             # Docker Compose configuration
├── .gitignore
└── README.md
```

## 🔧 Environment Variables

### Backend

- `PORT`: Server port (default: 4000)
- `NODE_ENV`: Environment (development/production)

### Frontend

- `VITE_API_URL`: API base URL (default: empty, uses relative paths)

## 📝 Future Enhancements

- Add database persistence for resolution history
- Implement authentication/authorization
- Add rate limiting for API endpoints
- Support IPv6 resolution
- Add bulk domain resolution
- Export history as CSV/JSON
- Add unit and integration tests
- Implement caching for frequently resolved domains

## 📄 License

ISC
