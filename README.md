# Austin Animal Center Outcomes API

REST API for Austin Animal Center animal outcome data (1000+ rows) with authentication, pagination, caching, and Swagger docs.

## Specification Check

| Requirement | Status | Notes |
|---|---|---|
| Topic + 1k+ rows | OK | `data/animals.csv` contains large dataset |
| API backend | OK | Express.js backend |
| Authentication to administer data | OK | `/auth/register`, `/auth/login`, Bearer token required for write routes |
| User token (OAuth) | OK | Google OAuth login flow and JWT token response implemented |
| CRUD on topic | OK | `/animals` supports GET/POST/PUT/DELETE |
| GET public | OK | GET endpoints do not require auth |
| Pagination max 20 | OK | `limit` is capped to 20 in controller |
| Cache (Redis) | OK | Redis via `REDIS_URL`, in-memory fallback if unavailable |
| Swagger docs | OK | Available at `/docs` |
| Postman documentation link in README | TODO | Add your public Postman doc URL below |

## Live URL

- Vercel: `YOUR_VERCEL_URL_HERE`

## Postman Documentation

- Public Postman Docs URL: `YOUR_POSTMAN_LINK_HERE`

## Tech Stack

- Node.js, Express.js
- MongoDB Atlas + Mongoose
- JWT (`jsonwebtoken`) + `bcryptjs`
- Redis cache (`REDIS_URL`) with in-memory fallback
- Swagger UI (`/docs`)

## Environment Variables

Create `.env` from `.env.example`:

```bash
PORT=3000
JWT_SECRET=your-secret
JWT_EXPIRES_IN=7d
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
# Optional:
# REDIS_URL=redis://default:password@host:6379
```

## Run Locally

```bash
npm install
npm run dev
```

Swagger docs:

- `http://localhost:3000/docs`

## Import CSV Data

```bash
node src/utils/importCSV.js data/animals.csv
```

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/google`
- `GET /auth/google/callback`
- `GET /animals` (public, paginated, max 20)
- `GET /animals/:id` (public)
- `POST /animals` (auth required)
- `PUT /animals/:id` (auth required)
- `DELETE /animals/:id` (auth required)
