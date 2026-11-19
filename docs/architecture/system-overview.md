# System Architecture Overview

## 1. Architecture Style

The AI Code Review Assistant follows a **Feature-Based Modular Monolithic Architecture**.

The backend is organized around business features, while shared technical capabilities are maintained separately.

The application will initially be deployed as a single backend application rather than multiple microservices.

## 2. High-Level Components

The system consists of:

1. Frontend Application (React PWA).
2. Backend API (Node.js and Express).
3. AI Engineering Module.
4. PostgreSQL Database.
5. Docker-based deployment environment.

## 3. Backend Architecture

The backend follows a feature-based organization.

### 3.1 Feature Modules

Located inside `modules/`.

Each feature owns its related functionality:

- Auth: registration, login, authentication.
- Users: user management.
- Reviews: code submission, review management, and review history.

Each feature can contain:

- Routes.
- Controllers.
- Services.
- Repositories.
- Validation schemas.
- Types.

### 3.2 AI Module

The AI module handles AI-related functionality independently of individual business features.

It contains:

- Provider adapters.
- AI gateway.
- Provider registry.
- Retry and fallback mechanisms.
- Model interfaces and types.
- AI response schemas.
- Code analysis service.

Initial providers:

- OpenAI.
- Google Gemini.
- Mock Provider.

### 3.3 Infrastructure

Contains shared technical resources:

- Database connection management.
- Logging.
- Monitoring.

### 3.4 Middleware

Handles cross-cutting HTTP request processing:

- Authentication.
- Error handling.
- Rate limiting.

### 3.5 Configuration

Manages environment variables and application configuration.

### 3.6 Common

Contains shared application errors, types, and constants.

## 4. Validation Strategy

Validation is organized according to the boundary being validated.

**HTTP Input Validation**

Each feature owns its request validation schemas.

Examples:

- Authentication request validation.
- User request validation.
- Code review submission validation.

Zod will be used to validate incoming request data.

**AI Output Validation**

AI-generated responses will be validated using predefined schemas inside the AI module.

Invalid AI responses will not be accepted as completed review reports.

## 5. Database Architecture

PostgreSQL will be used for persistent storage.

Prisma ORM will manage database access.

Each feature will own its database operations through its repository.

The shared database infrastructure will manage the Prisma client and connection configuration.

## 6. Request Flow

1. Developer submits code through the frontend.
2. Backend receives the HTTP request.
3. Middleware and feature validation check the request.
4. Review controller receives the validated request.
5. Review service coordinates the review workflow.
6. Code Analysis Service prepares the AI analysis.
7. AI Gateway selects a configured provider.
8. Provider adapter communicates with the AI provider.
9. AI response is validated against the expected schema.
10. Review service processes the findings.
11. Review repository saves the results.
12. Frontend displays the review report.

## 7. Frontend Architecture

The frontend will use React and TypeScript.

It will provide:

- Authentication interfaces.
- Developer dashboard.
- Code submission interface.
- Review results.
- Review history.

Progressive Web App functionality will support installation and selected offline capabilities.

## 8. Deployment Architecture

Docker and Docker Compose will manage the application services.

Planned containers:

- Frontend.
- Backend.
- PostgreSQL.

## 9. Architectural Principles

- Feature-based organization.
- Separation of concerns.
- Provider independence.
- Explicit validation boundaries.
- Secure handling of untrusted input.
- Modular and testable components.
- Maintainability and scalability.
- Production readiness.
