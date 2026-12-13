import test from "node:test";
import assert from "node:assert/strict";
import { registerSchema } from "../validators/auth.js";
test("rejects weak passwords", () => {
  assert.equal(registerSchema.safeParse({name:"Sam",email:"s@example.com",password:"123"}).success, false);
});
