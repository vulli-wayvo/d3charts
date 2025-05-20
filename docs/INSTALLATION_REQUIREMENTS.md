# Enterprise framework Installation Requirements

## System Requirements

1. **Node.js ≥22.0.0**

   - Required runtime environment for server and build processes

2. **PostgreSQL ≥14.6**

   - Primary database for data storage
   - Can be deployed via Docker or as a standalone installation

3. **Docker (optional but recommended)**
   - Used for containerized database deployment
   - Simplifies consistent environment setup

## Development Environment

1. **Package Manager**

   - PNPM (preferred) or NPM
   - Used for dependency management and running scripts

2. **Build Tools**
   - TypeScript 5.8.2
   - ESLint 9.x
   - Prettier 3.5.3

## Frontend Dependencies

- **Next.js 15.3.x** - React framework with SSR capabilities
- **React 19.0.0** - UI component library
- **Tailwind CSS 4.x** - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible component primitives

## Backend Dependencies

- **NextAuth.js 5.0.0-beta** - Authentication framework
- **Express 4.21.2** - Web server framework
- **Winston 3.17.0** - Logging library
- **pg 8.14.0** - PostgreSQL client

## Deployment Requirements

1. **Environment Variables**

   - `DATABASE_URL` - PostgreSQL connection string
   - `AUTH_SECRET` - Secret key for authentication
   - `AUTH_TRUST_HOST` - Host for authentication
   - `NODE_ENV` - Environment setting (development/production)

2. **Server Requirements**

   - Memory: 2GB RAM minimum (4GB+ recommended)
   - Storage: 1GB for application (excluding database)
   - CPU: 2+ cores recommended

3. **Network**

   - Default port: 3000 (configurable)
   - Database port: 5432 (PostgreSQL default)

4. **Production Deployment Options**
   - Node.js server with reverse proxy (Nginx/Apache)
   - Docker containers
   - Vercel or similar Next.js-compatible hosting
   - Cloud platforms:
     - Google Cloud Run (containerized deployment)
     - AWS App Runner or ECS Fargate
     - Azure Container Apps


## Running the Application

1. **Development Mode**

   ```bash
   npm run dev
   # or
   pnpm dev
   ```

2. **Production Build**

   ```bash
   npm run build
   npm start
   # or
   pnpm build
   pnpm start
   ```

3. **Docker Environment**
   ```bash
   ./docker/start.sh  # Start PostgreSQL in Docker
   ./docker/stop.sh   # Stop PostgreSQL container
   ```
