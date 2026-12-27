import assert from "node:assert/strict";
import test from "node:test";
import { qualitySteps, qualityStepCount } from "../../src/lib/quality-steps";

test("五十轮质量步骤全部可加载且版本唯一", () => {
  assert.equal(qualityStepCount, 50);
  assert.equal(new Set(qualitySteps.map((step) => step.version)).size, 50);
  assert.ok(qualitySteps.every((step) => step.title.length > 0 && step.validate !== undefined));
});
