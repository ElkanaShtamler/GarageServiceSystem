# Garage Service Management System

.NET 8 Web API with SQLite, and a React 18 (Vite, TypeScript) frontend in Hebrew.

## Run locally

Requires the .NET SDK 8 or later (with the .NET 8 runtime) and Node.js 22.12 or later.

Terminal 1, the API:

```powershell
cd backend
dotnet run        # http://localhost:5142, Swagger at /swagger
```

Terminal 2, the frontend:

```powershell
cd frontend
npm install
npm run dev       # http://localhost:5173
```

Open http://localhost:5173 and log in with one of the test users below. Vite forwards `/api` to the API, so both must run.

## Test users

| Username | Password | Role | Can delete records |
| --- | --- | --- | --- |
| `admin` | `Garage@2026!` | Manager | Yes |
| `tech` | `Tech@2026!` | Technician | No |

The database `backend/garage.db` is committed with these users and four fictional service records.
On startup the API applies migrations, seeds `admin` and the records if there are no users, and adds `tech` if it is missing.

## Configuration

| Setting | Environment variable | Where the local value is |
| --- | --- | --- |
| JWT signing key (at least 32 bytes) | `Jwt__Key` | `appsettings.Development.json` |
| Password of the seeded `admin` user | `Seed__AdminPassword` | `appsettings.Development.json` |
| Password of the seeded `tech` user (optional, not created without it) | `Seed__TechnicianPassword` | `appsettings.Development.json` |
| Allowed frontend origin | `Cors__FrontendOrigin` | `appsettings.json` |
| Ministry of Transport registry (data.gov.il, no key needed) | `VehicleRegistry__SearchUrl`, `VehicleRegistry__ResourceId`, `VehicleRegistry__TimeoutSeconds` | `appsettings.json` |
| SQLite connection string | `ConnectionStrings__Default` | `appsettings.json` |

The key and passwords in `appsettings.Development.json` are for local development only and are public in this repo.
Outside development, set your own values as environment variables; the API does not start without a signing key.
The committed database already contains the test users, so do not use it in production.

## API

All endpoints except login and logout require authentication.

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Checks credentials and sets the HttpOnly auth cookie. Limited to 10 attempts per minute per IP (429) |
| POST | `/api/auth/logout` | Clears the auth cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/services` | List, newest first. Optional filters: `licensePlate`, `manufacturer`, `fault` |
| GET | `/api/services/{id}` | One record, including the signature |
| POST | `/api/services` | Create a record |
| DELETE | `/api/services/{id}` | Soft delete. Managers only (403 for others) |
| GET | `/api/vehicles/{licensePlate}` | Vehicle details from the Ministry of Transport registry |

### Soft delete

Deleting a record only sets `IsDeleted`, `DeletedAt` and `DeletedByUserId`. The row stays in the database for audit,
and an EF Core global query filter hides it from every query. The UI hides the delete button from technicians,
but the permission itself is enforced by the API.

### Login rate limit

Attempts are counted in memory by the IP address that connects to the API, including successful logins.
Behind a proxy (such as the Vite dev server) that is the proxy's address, so all its users share one limit.
In production, configure forwarded headers for the trusted proxy.

### Unverified vehicles

Vehicle details come from the registry. The UI allows typing them in only when the registry is unavailable (502 or 504),
and not when the plate is not found (404). Such records are saved with `isManuallyEntered: true` and marked in the UI.

## Database migrations

```powershell
dotnet tool restore
cd backend
dotnet ef migrations add <Name> -o Data/Migrations
```
