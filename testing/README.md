# Verification notes

Automated checks included:
- Backend CSV parser missing-value count.
- Registration input schema rejects weak passwords.
- AI analytics engine aggregation/ranking and invalid-column rejection.
- Insight calculation is based only on numeric result values.

Not run in this generated environment:
- `npm install`, frontend production build, npm audit, Python dependency install/pytest.
- MongoDB Atlas connectivity, live JWT registration/login, live Gemini/Groq API, browser E2E, cloud deployment and security penetration testing.
Run the commands in the root README and record real results before release.
