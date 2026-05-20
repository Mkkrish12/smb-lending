import { NextResponse } from "next/server";
import { callRecoveryModelJson } from "@/lib/llm";

const BUSINESS_TYPES = [
  "a restaurant owner",
  "a retail shop owner",
  "a plumber",
  "a cleaning business",
  "a trucking company",
  "a daycare",
  "a hair salon",
  "a construction contractor",
  "a food truck",
  "a gym owner",
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const SYSTEM_PROMPT =
  'You are generating realistic fake loan application emails for a demo of an AI lending platform called Lemuria. Generate varied, realistic SMB business owners with believable financials. Vary the quality — some emails are clean and complete, some have typos or missing fields, some have vague revenue figures. Never use the same business twice. Always return valid JSON with a single "email" key containing the raw email body text.';

export async function GET() {
  const businessType = pickRandom(BUSINESS_TYPES);

  const USER_PROMPT = `Generate a realistic loan application email from an SMB business owner applying for a loan. Include: their name, business name, location, how long they have been in business, monthly revenue (stated naturally, not always as a clean number), loan amount requested, what the loan is for, any existing debt, their credit score if they mention it, and their phone number. Write it as a natural email — not a form, not bullet points. Some applicants write professionally, some write casually with typos. Make this one ${businessType} in a random US city. Return JSON: { "email": "<full email body text here>" }`;

  try {
    const raw = await callRecoveryModelJson(SYSTEM_PROMPT, USER_PROMPT);
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const email =
      typeof parsed.email === "string"
        ? parsed.email
        : typeof parsed.text === "string"
          ? parsed.text
          : typeof parsed.body === "string"
            ? parsed.body
            : raw;

    return NextResponse.json({ email });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to generate email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
