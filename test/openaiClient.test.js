import assert from "node:assert/strict";
import { test } from "node:test";
import { buildLaunchBrief, extractOutputText, getOpenAIKey, validateIdea } from "../src/openaiClient.js";

test("reads either OpenAI API key environment variable", () => {
  assert.equal(getOpenAIKey({ OPENAI_API_KEY: "upper" }), "upper");
  assert.equal(getOpenAIKey({ openai_api_key: "lower" }), "lower");
});

test("validates idea length", () => {
  assert.throws(() => validateIdea("short"), /at least 12/);
  assert.equal(validateIdea("  build a useful planning tool  "), "build a useful planning tool");
});

test("extracts Responses API output_text", () => {
  assert.equal(extractOutputText({ output_text: "{\"ok\":true}" }), "{\"ok\":true}");
  assert.equal(
    extractOutputText({ output: [{ content: [{ type: "output_text", text: "{\"ok\":true}" }] }] }),
    "{\"ok\":true}"
  );
});

test("buildLaunchBrief sends structured response request", async () => {
  const expected = {
    name: "Focus Window",
    tagline: "Turn calendar gaps into finished work.",
    audience: "Busy makers",
    problem: "Open calendar time gets wasted.",
    solution: "Convert gaps into ready-to-run work sprints.",
    features: ["Calendar scan", "Sprint picker", "Progress recap"],
    launch_plan: ["Prototype", "Invite users", "Measure completion", "Ship beta"],
    risks: ["Calendar permissions", "Notification fatigue"],
    next_actions: ["Sketch flow", "Build mock", "Test copy"]
  };

  let captured;
  const brief = await buildLaunchBrief("Turn empty calendar space into focused sprints.", {
    env: { openai_api_key: "test-key", OPENAI_MODEL: "gpt-5.5" },
    fetchImpl: async (_url, request) => {
      captured = JSON.parse(request.body);
      return {
        ok: true,
        json: async () => ({ output_text: JSON.stringify(expected) })
      };
    }
  });

  assert.equal(captured.model, "gpt-5.5");
  assert.equal(captured.text.format.type, "json_schema");
  assert.equal(captured.text.format.strict, true);
  assert.deepEqual(brief, expected);
});
