# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Online Test Tizimi — a full-stack educational platform for creating and taking online tests.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui

## Features

### Student Features
- Register/Login with email and password
- Browse subjects and topics
- Take tests (multiple choice, 4 options)
- View test results and history

### Admin Features
- Create subjects and topics
- Create questions with text, optional image upload, 4 options, correct answer
- View all students' test results
- First registered user automatically becomes admin

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   ├── src/routes/
│   │   │   ├── auth.ts     # Register, login, logout, /me
│   │   │   ├── subjects.ts # Subjects + topics CRUD
│   │   │   ├── questions.ts # Questions with image upload (multer)
│   │   │   ├── tests.ts    # Start/submit tests
│   │   │   ├── results.ts  # User results
│   │   │   └── admin.ts    # Admin: all results
│   │   └── uploads/        # Uploaded question images
│   └── online-test/        # React frontend (served at /)
│       └── src/
│           ├── pages/      # Login, Register, Home, SubjectDetail, TestSession, Results, Admin
│           ├── components/ # Layout, UI components
│           └── lib/auth.tsx # Auth context + token management
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/
│       └── src/schema/
│           ├── users.ts    # Users table
│           └── subjects.ts # Subjects, Topics, Questions, TestResults tables
├── GITHUB_COMMANDS.md      # Instructions for pushing to GitHub
└── package.json
```

## Auth

- JWT-based authentication
- Token stored in localStorage
- First registered user is automatically admin
- All API routes require Bearer token (except /auth/login and /auth/register)
- JWT_SECRET env var (defaults to hardcoded dev secret)

## Running

- API Server: `pnpm --filter @workspace/api-server run dev`
- Frontend: `pnpm --filter @workspace/online-test run dev`
- DB push: `pnpm --filter @workspace/db run push`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
