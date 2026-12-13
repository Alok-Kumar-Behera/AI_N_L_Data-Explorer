# Architecture

Browser -> Vite React SPA -> Express API -> MongoDB Atlas.
Express calls FastAPI over private service-to-service HTTPS. FastAPI calls Gemini or Groq to obtain a JSON analytical plan. Pandas executes the plan after strict validation. Result data and narrative are saved to the authenticated user's history.

Trust boundaries:
1. Browser input is untrusted.
2. Uploaded file bytes are untrusted and size/type constrained.
3. Dataset metadata and row values are treated as data, never as prompt instructions.
4. LLM output is untrusted and must pass Pydantic schema validation and column/operator allowlists.
5. All persisted resource reads/writes are owner-scoped.
