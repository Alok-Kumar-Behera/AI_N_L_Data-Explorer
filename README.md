# AI Natural-Language Data Explorer

A multi-service MERN + Python application for uploading CSV/XLSX datasets, asking natural-language analytical questions, running a validated analytics plan, visualizing results, and saving analysis history. Farewell is a separate event/memory module.

## Architecture

- `frontend/`: React + Vite + Tailwind + React Router + Recharts.
- `backend/`: Express API, JWT auth, bcrypt, Mongoose, Atlas persistence, upload handling and ownership checks.
- `ai-service/`: FastAPI + Pandas/NumPy. Gemini or optional Groq translates a question into a constrained JSON plan. Python executes only allowlisted operations; model-generated code is never executed.
- MongoDB Atlas is the only database target. There is no local MongoDB fallback.

## Requirements

- Node.js 20+
- Python 3.10+
- MongoDB Atlas M0 cluster and database user
- Gemini API key (or optional Groq API key)

## Local setup

1. Create an Atlas M0 cluster, database user, and network access rule. For development, allow your current IP; avoid `0.0.0.0/0` for production unless you understand the exposure.
2. Copy `.env.example` to `backend/.env` and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `AI_SERVICE_URL`, and AI provider credentials. Never commit `.env`.
3. Start the AI service:
   ```bash
   cd ai-service
   python -m venv .venv
   # Windows: .venv\\Scripts\\activate
   # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```
4. Start the backend in another terminal:
   ```bash
   cd backend
   npm install
   cp ../.env.example .env
   # Edit .env and set secrets
   npm run dev
   ```
5. Start the frontend:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
6. Open the Vite URL, register, upload a CSV/XLSX file, and submit an analytical question.

## Environment configuration

Backend environment variables are documented in root `.env.example`. The frontend only uses `VITE_API_URL`; do not prefix secrets with `VITE_`. The AI service reads the provider keys from its own process environment. For deployment, configure each service's environment variables in the hosting dashboard rather than uploading `.env`.

## Cloud deployment

### MongoDB Atlas
- Use an Atlas M0 cluster.
- Create a least-privilege database user.
- Configure network access for the backend hosting provider's outbound IP ranges where available.
- Copy the SRV connection string into `MONGODB_URI`.

### AI service on Render
- Create a Python web service with root directory `ai-service`.
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Set `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_PROVIDER`, optional `GROQ_API_KEY`, and `AI_TIMEOUT_SECONDS`.
- Restrict CORS at the API gateway/network layer in production; the service is intended to be called by the backend.

### Backend on Render
- Create a Node web service with root directory `backend`.
- Build command: `npm install`
- Start command: `npm start`
- Set Atlas URI, JWT secret, allowed `CLIENT_ORIGIN`, AI service URL, upload limit and AI provider environment as appropriate.
- Set `NODE_ENV=production`, use HTTPS, and persist uploads using object storage before scaling beyond a single ephemeral instance. This starter stores file bytes in MongoDB, not on Render's ephemeral disk.

### Frontend on Vercel
- Import the repository and set root directory `frontend`.
- Build command: `npm run build`; output directory: `dist`.
- Set `VITE_API_URL` to the deployed backend URL, e.g. `https://your-api.onrender.com/api`.
- Add SPA rewrites if required by your Vercel project settings.

## AI provider notes

Default is `gemini-2.5-flash`, configured on the server. Model availability, quotas, rate limits and free access vary by account, region and date. Check Google's current [Gemini API pricing and limits](https://ai.google.dev/gemini-api/docs/pricing) and [model documentation](https://ai.google.dev/gemini-api/docs/models) before deployment. Free-tier requests are limited and may be subject to data-use terms; do not upload confidential datasets to a free-tier provider without reviewing those terms.

Optional Groq uses the OpenAI-compatible API endpoint and a configurable model ID. Verify currently available models and rate limits in the [Groq docs](https://console.groq.com/docs) and [structured output documentation](https://console.groq.com/docs/structured-outputs). The app validates provider JSON itself even when provider-side structured output is unavailable.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/datasets`, `POST /api/datasets` (multipart field `file`), `GET /api/datasets/:id`, `DELETE /api/datasets/:id`
- `POST /api/analysis/:datasetId/query`
- `GET /api/history`, `GET /api/history/:id`, `DELETE /api/history/:id`, `DELETE /api/history`
- `GET /api/farewell`, `POST /api/farewell/messages`

All dataset/history routes require a bearer JWT and query documents by both record ID and authenticated owner.

## Testing and verification

- Backend unit tests: `cd backend && npm test`
- AI analytics tests: `cd ai-service && pytest`
- Frontend build: `cd frontend && npm run build`
- Dependency audit: `npm audit --omit=dev` in backend and frontend; Python dependency scanning is not bundled.
- The included tests cover safe-plan execution, anomaly calculation, and selected API utility behavior. External integration checks require your own Atlas URI and provider credentials.

## Security notes and limitations

- Passwords use bcrypt; JWTs are signed; Helmet, CORS allowlisting, request rate limits, input validation, upload limits, and owner-scoped queries are included.
- Uploaded CSV/XLSX contents are parsed as data only. The AI returns a JSON plan; the allowlisted engine performs operations. Arbitrary generated code is never executed.
- Uploaded dataset rows are persisted as JSON documents inside MongoDB. Atlas M0 has storage and performance limits; this approach is intended for modest datasets and capped uploads, not very large files or high concurrency.
- File upload is memory-buffered and bounded by `MAX_UPLOAD_MB`. For larger production deployments, use malware scanning, object storage, background jobs, retention controls and streaming ingestion.
- JWT is stored in browser localStorage in this educational starter; use secure same-site httpOnly cookies plus CSRF protections for a hardened production deployment.
- The included farewell feature provides event settings, schedule, photo URL gallery, and messages. Admin content management is intentionally restricted to authenticated admin users, but an admin bootstrap workflow must be provisioned securely before use.
- No claim of zero vulnerabilities or full production certification is made. Run dependency audits, penetration tests, threat modeling, and live integration tests in your own deployment before handling sensitive data.
