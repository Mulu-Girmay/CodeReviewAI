# AI Code Review Assistant

An AI-powered code review platform that helps developers identify potential bugs, security vulnerabilities, performance issues, and code quality problems.

## Overview

The AI Code Review Assistant automates initial source code analysis using Large Language Models (LLMs).

Developers can submit code snippets or upload source files and receive structured review reports containing identified issues, severity levels, explanations, affected code locations, and suggested improvements.

The system uses a provider-independent AI gateway to support multiple AI providers, retries, and fallback mechanisms.

## Key Features

- AI-powered source code analysis.
- Bug and vulnerability detection.
- Performance and code quality analysis.
- Structured review reports.
- Suggested code improvements.
- Multiple AI provider support.
- Review history.
- Progressive Web App (PWA) support.
- Docker-based deployment.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Progressive Web App (PWA)

### Backend

- Node.js
- Express.js
- TypeScript

### Database

- PostgreSQL
- Prisma ORM

### AI Engineering

- Custom AI Gateway
- OpenAI
- Google Gemini
- Mock Provider
- Zod

### Testing and Deployment

- Vitest
- Supertest
- Pino
- Docker
- Docker Compose

## Project Structure

```text
codeReviwer-AIAssistant/
├── frontend/
├── backend/
├── docs/
│   └── architecture/
├── docker/
├── .gitignore
├── README.md
└── package.json
```

## Development Status

Currently in the initial project setup and architecture design phase.

## Future Plans

- GitHub repository integration.
- Automated pull request reviews.
- Custom coding standards.
- Team collaboration.
- Advanced review analytics.
