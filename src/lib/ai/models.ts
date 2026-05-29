import OpenAI from "openai";

const modelMap = {
  scoring: ["deepseek/deepseek-r1:free", "mistralai/mistral-7b-instruct:free"],
  personalize: ["meta-llama/llama-3.3-70b-instruct:free", "qwen/qwen3-32b:free"],
  inbox: ["qwen/qwen3-32b:free", "meta-llama/llama-3.3-70b-instruct:free"],
  enrich: ["mistralai/mistral-7b-instruct:free", "qwen/qwen3-32b:free"],
} as const;

export async function callAI(
  task: keyof typeof modelMap,
  messages: { role: "system" | "user" | "assistant"; content: string }[],
) {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }
  const client = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
  });

  let lastError: unknown;

  for (const model of modelMap[task]) {
    try {
      const result = await client.chat.completions.create({
        model,
        messages,
      });
      return result.choices[0]?.message?.content ?? "";
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error("No free model available");
}
