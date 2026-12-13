import test from "node:test";
import assert from "node:assert/strict";
import { parseDataset } from "../services/datasetParser.js";
test("parses CSV and calculates missing values", () => {
  const out = parseDataset(Buffer.from("item,amount\\na,10\\nb,\\n"), "sample.csv");
  assert.equal(out.rowCount, 2);
  assert.equal(out.quality.missing.amount, 1);
});
