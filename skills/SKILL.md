# Project development skill

Maintain strict separation between authentication, persistence, AI planning and deterministic analytics.
Never execute model-generated code. Add every new operation to the plan schema, validator, analytics executor and tests together. Ensure all user-owned resources are queried with both `_id` and `owner`. Keep credentials server-side. Add regression tests for every security-relevant change.
