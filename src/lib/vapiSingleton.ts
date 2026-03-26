"use client";

import Vapi from "@vapi-ai/web";

let instance: Vapi | null = null;

export function getVapiInstance(): Vapi | null {
  const key = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
  if (!key) return null;
  if (!instance) {
    instance = new Vapi(key);
  }
  return instance;
}
