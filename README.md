# Krishanth Christopher — Portfolio

An animated Next.js portfolio for an AI engineer and full-stack developer. Content is maintained in `src/data/portfolio.ts`; the visual design is adapted from the original portfolio sample.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. Development uses Turbopack and compiles routes as needed. For the fastest browsing experience, run `npm run build` and then `npm start`. Production serves the completed build; rebuild and restart after editing the site.

## Performance

- Public pages are pre-rendered with the site's supported English locale. Editing portfolio data requires a new production build.
- Project and gallery images use `src/lib/portfolio-images.ts` and `src/data/portfolio.ts` directly, avoiding browser-to-server image-list requests.
- Below-the-fold homepage sections and the Spline runtime load separately. GitHub profile data loads near its section, fetches upstream resources concurrently, and caches them for 15 minutes.
- The homepage intro now holds for 800 ms, followed by a short exit animation. Route transitions are shorter, and return links restore their section after lazy content mounts.
- Keep `.next/cache` between builds and restore it in CI. The default Turbopack cache and lazy development imports reduce repeated compilation work.

Local checks used Node 22.19 and TypeScript 7 with full type checking enabled. The warm production build took 36.9 seconds (previous webpack build: 71.6 seconds); a cold Turbopack build took 79.1 seconds. Initial homepage JavaScript decreased from 2.24 MB to 1.20 MB, and Skills from 3.18 MB to 1.14 MB, measured from script files referenced by the initial HTML. These are local measurements; network speed, hosting, graphics hardware, and third-party scenes still affect visitors.

Run `npm test` for all 51 chat and performance checks. Run `npx tsc --noEmit` and `npm run build` for type and production checks.

## Content and assets

- Personal details, projects, experience, education, certifications, and skills: `src/data/portfolio.ts`
- Portrait, project screenshots, and certificate PDFs: `public/krishanth/`
- Downloadable CV: `public/resume.pdf`
- English UI copy: `messages/en.json`

The site intentionally omits LeetCode until a profile URL is provided. The writing page is a neutral coming-soon page; it does not publish sample articles as Krishanth's work. Smart Campus technology badges are omitted until verified from that repository.

## Contact form

The email CTA works without configuration. To enable the SMTP-backed contact form, set `EMAIL_USER` and `EMAIL_APP_PASSWORD` in `.env.local` using a Gmail account and app password. The message is delivered to `EMAIL_USER`. Without these variables, the API returns a clear configuration error and visitors can use the direct email link.

## Portfolio assistant

Copy `.env.example` to `.env.local` and set `GROQ_API_KEY` for AI answers. `GEMINI_API_KEY` is an optional backup. Use credentials from non-billed/free-tier accounts: an API key alone cannot tell the application whether billing is enabled. Do not enable paid billing or automatic top-ups. Put the same server-only variables in your deployment host's secret settings and restart/redeploy after changing them. Never put keys in `NEXT_PUBLIC_` variables or commit `.env.local`.

The defaults are `GROQ_MODEL=openai/gpt-oss-20b` and `GEMINI_MODEL=gemini-3.5-flash-lite`. Overrides are server-side only; check provider model availability and free-tier access before changing them. Groq is tried once, followed by Gemini if configured, with an eight-second limit per provider. Quota limits, missing credentials, or provider errors produce a labeled **Basic portfolio answer**, using the existing portfolio data without an AI request. Basic mode recognizes common portfolio topics and project names; it cannot reliably interpret conversational follow-ups or unrelated questions.

`GET /api/chat` reports `mode: "ai-configured"` or `"basic"` and configuration booleans. This checks whether keys exist, not whether they are valid. No credentials or upstream error bodies are returned to visitors. Conversations stay in the visitor's session storage, and API requests send the recent conversation to the configured provider; do not enter sensitive information.

Run `npm run test:chat` for the provider, validation, conversation, link-safety, and basic-answer tests. No database or AI SDK is required. The hosting platform's request limits and provider free-tier quotas bound public usage; this version does not add a distributed abuse limiter.
