const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

export const launchBriefSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "name",
    "tagline",
    "audience",
    "problem",
    "solution",
    "features",
    "launch_plan",
    "risks",
    "next_actions"
  ],
  properties: {
    name: { type: "string" },
    tagline: { type: "string" },
    audience: { type: "string" },
    problem: { type: "string" },
    solution: { type: "string" },
    features: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: { type: "string" }
    },
    launch_plan: {
      type: "array",
      minItems: 4,
      maxItems: 6,
      items: { type: "string" }
    },
    risks: {
      type: "array",
      minItems: 2,
      maxItems: 4,
      items: { type: "string" }
    },
    next_actions: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: { type: "string" }
    }
  }
};

export function getOpenAIKey(env = process.env) {
  return env.OPENAI_API_KEY ?? env.openai_api_key ?? "";
}

export function validateIdea(value) {
  const normalized = String(value ?? "").replace(/\s+/g, " ").trim();
  if (normalized.length < 12) {
    throw new Error("Describe the idea in at least 12 characters.");
  }
  if (normalized.length > 1200) {
    throw new Error("Keep the idea under 1200 characters.");
  }
  return normalized;
}

export function extractOutputText(responseBody) {
  if (typeof responseBody?.output_text === "string") {
    return responseBody.output_text;
  }

  const chunks = [];
  for (const item of responseBody?.output ?? []) {
    for (const content of item?.content ?? []) {
      if (typeof content?.text === "string") {
        chunks.push(content.text);
      } else if (typeof content?.output_text === "string") {
        chunks.push(content.output_text);
      }
    }
  }

  return chunks.join("\n").trim();
}

export async function buildLaunchBrief(idea, options = {}) {
  const env = options.env ?? process.env;
  const apiKey = options.apiKey ?? getOpenAIKey(env);
  if (!apiKey) {
    throw new Error("Set OPENAI_API_KEY or openai_api_key before generating a brief.");
  }

  const normalizedIdea = validateIdea(idea);
  const model = options.model ?? env.OPENAI_MODEL ?? "gpt-5.5";
  const fetchImpl = options.fetchImpl ?? fetch;

  const response = await fetchImpl(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      "authorization": `Bearer ${apiKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model,
      store: false,
      max_output_tokens: 1200,
      instructions:
        "You are a pragmatic product strategist. Return concise, launch-ready JSON for a software project idea.",
      input: [
        {
          role: "user",
          content: `Turn this rough idea into a credible first release plan: ${normalizedIdea}`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "launch_brief",
          strict: true,
          schema: launchBriefSchema
        }
      }
    })
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message ?? `OpenAI request failed with ${response.status}`;
    throw new Error(message);
  }

  const outputText = extractOutputText(body);
  if (!outputText) {
    throw new Error("OpenAI response did not include output text.");
  }

  return JSON.parse(outputText);
}
