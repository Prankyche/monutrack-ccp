# Monument Reporter

## Overview

Monument Reporter is a full-stack web application that enables users to report issues and damage to historical monuments and landmarks. The system facilitates community-driven preservation efforts by providing a platform for citizens to document problems, upload photos, and track the resolution status of reported issues. The application includes both public and administrative interfaces, with role-based access control for managing reports and monitoring system metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using modern React with TypeScript, utilizing a component-based architecture. The application uses Vite as the build tool and development server, providing fast hot module replacement and optimized production builds. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, ensuring accessibility and consistent design patterns. State management is handled through TanStack Query (React Query) for server state management and React's built-in state for local component state.

The application follows a mobile-first responsive design approach with Tailwind CSS for styling. The routing is implemented using Wouter, a lightweight client-side router. The architecture supports both authenticated and guest experiences, with conditional rendering based on authentication state.

### Backend Architecture
The backend is an Express.js server written in TypeScript, following a RESTful API design pattern. The server implements a layered architecture with clear separation between route handlers, business logic, and data access layers. Authentication is handled through Replit's OpenID Connect (OIDC) integration using Passport.js, providing secure user authentication and session management.

The API endpoints are organized by functionality (auth, reports, monuments, admin) with middleware for authentication, authorization, and request logging. File uploads are handled using Multer with disk storage for image attachments to reports.

### Database Architecture
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database schema is defined using Drizzle's schema definition syntax, ensuring type safety between the database layer and application code. The connection is managed through Neon's serverless PostgreSQL driver, providing scalable database connectivity.

Key database tables include:
- **sessions**: Stores user session data (required for Replit Auth)
- **users**: User profiles with role-based access (user/admin)
- **monuments**: Reference data for historical landmarks
- **reports**: User-submitted issues with status tracking

Database migrations are managed through Drizzle Kit, allowing for version-controlled schema changes.

### Authentication and Authorization
Authentication is implemented using Replit's OIDC provider with Passport.js strategy. The system maintains user sessions using express-session with PostgreSQL storage. Authorization is role-based, with users having either "user" or "admin" roles. Protected routes use middleware to verify authentication status and role permissions.

The authentication flow supports both authenticated users (full access) and guest users (limited to viewing monuments). Admin users have additional permissions for managing reports and accessing system metrics.

### File Upload and Storage
Image uploads are handled through a Multer configuration that stores files in a local uploads directory. The system validates file types (images only) and enforces size limits (10MB). Uploaded images are served statically through Express middleware, providing direct access to report attachments.

## External Dependencies

### Core Framework Dependencies
- **Express.js**: Web application framework for the backend API
- **React 18**: Frontend UI library with TypeScript support
- **Vite**: Frontend build tool and development server
- **TanStack Query**: Server state management and data fetching
- **Wouter**: Lightweight client-side routing

### UI and Styling Dependencies
- **shadcn/ui**: Pre-built accessible UI components
- **Radix UI**: Headless UI component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for UI elements

### Database and ORM Dependencies
- **PostgreSQL**: Primary database system
- **Drizzle ORM**: Type-safe ORM for database operations
- **Neon Database**: Serverless PostgreSQL hosting and connection pooling
- **connect-pg-simple**: PostgreSQL session store for express-session

### Authentication Dependencies
- **Passport.js**: Authentication middleware framework
- **openid-client**: OpenID Connect client library for Replit Auth
- **express-session**: Session management middleware

### Development and Build Dependencies
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server
- **Drizzle Kit**: Database migration and schema management tools

### Utility Dependencies
- **Multer**: File upload handling middleware
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation utilities
- **memoizee**: Function memoization for performance optimization