# Garage Service Management System

Full-stack web app for managing a garage's service work. These rules are strict and apply to every change.

## Tech stack

- **Backend** (`/backend`): .NET 8 Web API, Entity Framework Core 8, SQLite.
- **Frontend** (`/frontend`): React 18, Vite, TypeScript.
- Do not upgrade to another major version of .NET, EF Core or React.

## Language and layout

- The UI is 100% Hebrew, including validation, error, empty and loading messages.
- Strict RTL: `<html lang="he" dir="rtl">`. Use CSS logical properties (`margin-inline-start`, not `margin-left`).
- Fully responsive: every screen must work on mobile and desktop.
- Code, identifiers and comments are in English.

## Security

- Authentication uses JWT in an HttpOnly cookie or secure storage. Passwords are stored only as hashes.
- Validate all input on the server. Client-side validation is for UX only.
- Database access goes through EF Core with parameterized queries only. Never concatenate SQL.
- CORS allows only the configured local frontend origin. Never use a wildcard origin.
- No hardcoded secrets in code. Use environment variables or `appsettings.Development.json`, and document every setting clearly.
- Handle errors safely: log details on the server and never return stack traces or internal details to the client.

## Code quality

- Keep the architecture clean, modular and easy to explain in a 30-minute technical interview.
- Prefer simple, conventional solutions. Add an abstraction or package only when there is a current need for it.

## Data

- The SQLite `.db` file must be committed to the repo with sample/seed data. Do not add it to `.gitignore`.
- Seed data must be fictional: no real personal information or signatures.

## Commands

| Task | Directory | Command |
| --- | --- | --- |
| Build API | `backend` | `dotnet build` |
| Run API | `backend` | `dotnet run` |
| Install frontend packages | `frontend` | `npm install` |
| Run frontend | `frontend` | `npm run dev` |
| Build frontend | `frontend` | `npm run build` |
