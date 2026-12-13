# Deployment checklist

1. Provision Atlas M0, least-privilege DB user and network access.
2. Deploy FastAPI to Render; configure AI credentials and health check `/health`.
3. Deploy Express to Render; configure Atlas URI, strong JWT secret, exact frontend origin and AI service URL.
4. Deploy Vite frontend to Vercel; configure `VITE_API_URL`.
5. Confirm HTTPS, CORS, upload cap, rate limits and logs contain no secrets or dataset content.
6. Run registration/login/upload/query/history/farewell smoke tests against deployed services.
7. Run npm audits and Python vulnerability scanning; remediate findings before production use.
