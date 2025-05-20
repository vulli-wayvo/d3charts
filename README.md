# Wayvo Template

This is a comprehensive [Next.js](https://nextjs.org) application template designed for building enterprise-grade business applications. Bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app), Wayvo provides a robust foundation with:

- **Modern Tech Stack**: Next.js 15.2, React 19, TypeScript, and PostgreSQL
- **Security**: Role-based access control system with NextAuth authentication
- **Architecture**: Module-based design with organized sections for admin, user profiles, and business domains
- **UI/UX**: TailwindCSS styling with accessible Radix/Shadcn UI components
- **Developer Experience**: Docker-based development environment for consistent setup
- **Data Management**: PostgreSQL database with migration system

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.0 or later
- [Docker](https://www.docker.com/get-started/) and Docker Compose
- [pnpm](https://pnpm.io/installation) (recommended) or npm/yarn

### Initial Setup

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/wayvo-template.git
cd wayvo-template
```

2. **Set up environment variables**

Create a `.env.local` file in the root directory:

```
# Authentication (Generate a random secret: `openssl rand -base64 32`)
AUTH_SECRET=your_generated_secret_here

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost/app?sslmode=disable"

# Application
AUTH_TRUST_HOST=http://localhost:3000
REACT_EDITOR=code  # code, cursor, vim, etc.
```

⚠️ **Security Note**: Always use a unique AUTH_SECRET in production environments.

3. **Start the PostgreSQL database**

```bash
cd docker
./start.sh
```

This will start a PostgreSQL instance with the configured database.

4. **Install dependencies**

```bash
pnpm install
```

5. **Run database migrations**

```bash
pnpm migrate
```

### Development Workflow

1. **Start the development server**

```bash
pnpm dev
```

2. **Access the application**

Open [http://localhost:3000](http://localhost:3000) in your browser.  
Login with the default credentials:

- Username: `admin`
- Password: `wayvo123!`

3. **Build for production**

```bash
pnpm build
```

4. **Run production build locally**

```bash
pnpm start
```

<!-- ### Testing

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run linting
pnpm lint

# Check TypeScript types
pnpm typecheck -->

```

5. Run E2E tests

```bash
pnpm exec playwright test --ui
```

## Project Structure

```

/
├── src/ # Application source code
│ ├── app/ # Next.js App Router routes
│ ├── components/ # Reusable UI components
│ ├── lib/ # Core libraries and utilities
│ │ ├── client/ # Client-side code
│ │ ├── common/ # Shared code
│ │ └── server/ # Server-side code
│ └── middleware.ts # Next.js middleware
├── public/ # Static assets
├── migrations/ # Database migrations
├── docker/ # Docker configuration
├── config/ # Application configuration
└── dist/ # Build output

````

## Component Documentation

### UI Components

The application uses a customized version of Radix UI components with Tailwind CSS. Key components include:

#### Basic Controls
- `Button`: Primary action component with variants (primary, secondary, destructive, etc.)
- `Input`: Text input field with validation support
- `Select`: Dropdown selection component
- `Checkbox` and `RadioGroup`: Selection controls
- `Switch`: Toggle control for boolean values

#### Layout Components
- `Card`: Container for grouping related information
- `Dialog`: Modal dialog for focused interactions
- `Tabs`: Tabbed interface for switching between views
- `Accordion`: Collapsible content sections
- `Sidebar`: Application navigation component

#### Data Display
- `Table`: Data table with sorting and filtering
- `SimplePivotTable`: Pivot table for data analysis
- `SmartSearch`: Advanced search component with filters

#### Usage Example:

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

function MyComponent() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>User Information</Card.Title>
      </Card.Header>
      <Card.Content>
        <Input placeholder="Enter your name" />
        <Button>Submit</Button>
      </Card.Content>
    </Card>
  );
}
````

## Configuration

The application uses a multi-layered configuration system:

- `config/default.yml`: Base configuration
- `config/env.yml`: Environment-specific overrides
- `config/production.yml`: Production settings

# Deployment
```
docker build -t cswg:v1 .
docker run --env-file .env -d -p 3000:3000 cswg:v1
```

## Set the following environment variables in .env before running docker run
```
AUTH_SECRET=2323045418117aec29c8cbbad045b9fc
AUTH_TRUST_HOST=true
DATABASE_URL="postgresql://dbuser:dbpwd@dbhost:5432/db"
PG_SSL_CA=./certs/server-ca.pem
PG_SSL_CERT=./certs/client-cert.pem
PG_SSL_KEY=./certs/client-key.pem
```
