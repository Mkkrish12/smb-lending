This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Lemuria Recovery

- Copy `.env.example` to `.env.local` and fill in keys.
- **Demo mode (no Supabase):** the dashboard uses seeded data from `src/lib/seed.ts`. `/simulation` and API persistence require Supabase.
- **Live mode:** run `supabase/schema.sql` in the Supabase SQL editor, then set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The dashboard and `/simulation` read/write via API routes.
- **Recovery agent:** set `OPENAI_API_KEY` (optional). Without it, the API returns a deterministic template message.

### Vapi (outbound voice + eligibility tool)

Configure these in `.env.local` (see `.env.example`):

- `VAPI_API_KEY` — server-side only; used to create outbound calls via `POST https://api.vapi.ai/call`.
- `VAPI_ASSISTANT_ID`, `VAPI_PHONE_NUMBER_ID` — from the Vapi dashboard (assistant + purchased number).
- `VAPI_WEBHOOK_SECRET` (and optionally `VAPI_TOOL_SECRET`) — sent as `Authorization: Bearer <secret>` or header `X-Vapi-Secret` from Vapi’s custom credential. If unset, tool and webhook routes accept requests without auth (local demo only).

**App routes:**

- `POST /api/vapi/call` — body `{ "applicant_id": "<uuid>" }`; uses `decline_details.contact_phone` (E.164) unless you pass `to_e164`.
- `POST /api/tools/eligibility` — function-tool URL; body with lending fields or `applicant_id` to load from Supabase; returns readiness / eligible JSON.
- `POST /api/webhooks/vapi` — server URL for call events; logs to `contact_events` when `applicant_id` appears in payload metadata.

Point your assistant’s tool server and server webhook at your deployed base URL (or ngrok in dev). Store each lead’s phone under **contact phone** on the applicant detail page or in **simulation** (`contact_phone` → `decline_details`).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
