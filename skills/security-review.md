# Security review checklist

- [ ] Strong random JWT secret; rotate on exposure.
- [ ] Atlas least-privilege user and restricted network access.
- [ ] HTTPS for all deployed services.
- [ ] Exact CORS allowlist; no wildcard credentialed origins.
- [ ] Rate limits on auth and AI endpoints.
- [ ] bcrypt password hashing and generic login errors.
- [ ] Schema validation and safe error responses.
- [ ] Upload MIME/extension/size validation and parser limits.
- [ ] Owner-scoped dataset/history access and deletion.
- [ ] AI output validated against enums, column allowlist and bounds.
- [ ] No dynamic eval/exec, SQL, shell or model-generated Python.
- [ ] No API keys in frontend bundle, logs, repository or ZIP.
- [ ] Dependency audits and Python vulnerability scan.
- [ ] Retention/deletion policy and backup policy reviewed.
- [ ] Penetration test and authorization tests completed before production.
