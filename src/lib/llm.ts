import OpenAI from "openai";
import { hasOpenAI } from "./env";

export async function callRecoveryModelJson(system: string, userJson: string): Promise<string> {
  if (!hasOpenAI()) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const res = await client.chat.completions.create({
    model,
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: `Applicant payload (JSON). Return only valid JSON as specified.\n${userJson}`,
      },
    ],
  });
  const text = res.choices[0]?.message?.content;
  if (!text) throw new Error("Empty LLM response");
  return text;
}
