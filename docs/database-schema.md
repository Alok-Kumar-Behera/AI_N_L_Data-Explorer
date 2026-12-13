# Database schema

- User: normalized unique email, bcrypt password hash, display name, role.
- Dataset: owner ObjectId, filename, columns/types, row count, JSON rows, quality summary, timestamps.
- Analysis: owner ObjectId, dataset ObjectId, question, validated plan, result, explanation, timestamps.
- FarewellEvent: singleton-like event details, schedule, gallery URLs, editable by admin.
- FarewellMessage: event reference, author display name, message, moderation status.

Dataset rows are stored as bounded JSON in MongoDB for Atlas-only deployment. Consider GridFS or object storage and a normalized/columnar storage layer for larger workloads.
