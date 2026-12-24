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

Open http://localhost:5173 and log in with the test user below. Vite forwards `/api` to the API, so both must run.

## Test user

| Username | Password |
| --- | --- |
| `admin` | `Garage@2026!` |

The database `backend/garage.db` is committed with this user and four fictional service records.
On startup the API applies migrations, and seeds the data only if there are no users.

## Configuration

| Setting | Environment variable | Where the local value is |
| --- | --- | --- |
| JWT signing key (at least 32 bytes) | `Jwt__Key` | `appsettings.Development.json` |
| Password of the seeded `admin` user | `Seed__AdminPassword` | `appsettings.Development.json` |
| Allowed frontend origin | `Cors__FrontendOrigin` | `appsettings.json` |
| Ministry of Transport registry (data.gov.il, no key needed) | `VehicleRegistry__SearchUrl`, `VehicleRegistry__ResourceId`, `VehicleRegistry__TimeoutSeconds` | `appsettings.json` |
| SQLite connection string | `ConnectionStrings__Default` | `appsettings.json` |

The key and password in `appsettings.Development.json` are for local development only and are public in this repo.
Outside development, set your own values as environment variables; the API does not start without a signing key.
The committed database already contains the test user, so do not use it in production.

## API

All endpoints except login and logout require authentication.

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Checks credentials and sets the HttpOnly auth cookie |
| POST | `/api/auth/logout` | Clears the auth cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/services` | List, newest first. Optional filters: `licensePlate`, `manufacturer`, `fault` |
| GET | `/api/services/{id}` | One record, including the signature |
| POST | `/api/services` | Create a record |
| GET | `/api/vehicles/{licensePlate}` | Vehicle details from the Ministry of Transport registry |

## Database migrations

```powershell
dotnet tool restore
cd backend
dotnet ef migrations add <Name> -o Data/Migrations
```
