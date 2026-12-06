# OAuth Atlas

OAuth setup guides for developers building AI agents. Look up an app and get a clear, sourced guide to creating its OAuth app and getting it approved: difficulty, expected time, approval wait, requirements, gotchas, and what an agent can do vs where a human takes over. Or submit any app name/website and watch an agent investigate it and generate a shareable guide live.

**Live demo:** https://saarthi2019kumar-code.github.io/oauth-atlas/

Built as a take-home assignment (APM, Integrations). Budget: 6–8 hours.

## What it does

- **Seed library** — 10 researched guides spanning the difficulty range:
  - Easy: GitHub, Notion, Atlassian, Discord
  - Medium: Microsoft Entra, HubSpot, Slack, Salesforce
  - Hard: Google, LinkedIn
- **Live generation** — enter any app name or website. An in-browser agent resolves the product (Wikidata), finds its developer portal, reads the real OAuth/review documentation, extracts signals (registration console, OAuth endpoints, review/verification/approval/payment language), classifies difficulty, and composes a sourced guide in under a minute.
- **Shareable guides** — every guide compresses into the URL hash (`#/g/...`), so a generated guide is a link anyone can open. No database, no backend.

## Key product decisions

1. **Focused scope: "how hard is this OAuth app, and what blocks approval?"** The developer's real problem is not OAuth mechanics (every provider documents those) — it is uncertainty about review gates, timelines and surprise requirements. Guides lead with the difficulty call and its reasons, then steps.
2. **Agent vs human split on every guide.** A developer planning their week needs to know what can be delegated (research, drafting, monitoring) and what cannot (accounts, legal verification, demo videos).
3. **No-backend architecture.** Static site + in-browser agent. Reasons: zero cost, nothing to keep alive, share links carry the guide itself, and the whole thing is auditable in one repo. Trade-off: live fetches go through a reader proxy and depend on what providers publish in fetchable form.
4. **Honesty as a feature.** Every guide carries a verification note saying exactly what was confirmed from primary sources and what is marked unverified. Live generation reports failures (login-walled portals) instead of guessing.
5. **Optional bring-your-own-key LLM write-up.** The default composition is deterministic (evidence quotes → template), which keeps it free and reproducible. If a reviewer configures an OpenAI-compatible endpoint in the settings, the collected evidence is sent to that model for the narrative instead — the evidence pipeline is identical either way.

## How it works (live agent pipeline)

1. **Resolve** — input is a URL, a domain, or a name resolved via Wikidata (`wbsearchentities` → official website claim).
2. **Discover** — fetches the homepage and candidate paths (`/developers`, `/docs`, `developers.` subdomain, …) through a reader proxy that returns Markdown, and follows the most OAuth-relevant links found.
3. **Extract** — signal detection over the fetched text: OAuth endpoints, console URLs, and language about app review, verification, sensitive/restricted scopes, business verification, admin consent, documented waits, payment gates, and security assessments.
4. **Compose** — difficulty classification (easy/medium/hard with stated reasons), time estimates, steps, requirements (with evidence quotes), agent/human split, verification note, sources.
5. **Share** — the guide JSON is deflate-compressed into the URL hash via `CompressionStream`.

## Verification and what was tested

- Seed guides were researched by an agent reading primary provider documentation on 6 Dec 2026. Each guide's Verification section states what was confirmed and from where; inferences are flagged `[unverified]`.
- Research corrected several assumptions along the way, and those corrections are in the guides:
  - **Salesforce**: new connected apps are restricted as of Spring '26 — external client apps are now the recommended path.
  - **Slack**: unlisted distribution needs no review at all; the long review (up to 10 business days + 10 weeks) is only for Marketplace listing.
  - **Google**: review times are tiered by scope category (brand 2–3 days, sensitive 10 days, restricted 6 weeks + annual CASA security assessment), not one uniform process.
  - **Discord**: OAuth itself is ungated; verification (with Stripe identity checks) starts at 100 servers.
- The live generator was tested end-to-end in a browser against apps both inside and outside the seed library.
- Not tested: no provider accounts were created and no approval flows were submitted (out of scope per the brief).

## Limitations

- Live fetches run through a public reader proxy (r.jina.ai): rate-limited, and it cannot read login-walled or JavaScript-only portals. When it fails, the agent says so instead of guessing.
- The deterministic writer is conservative: it quotes evidence rather than synthesizing deeply. The optional BYO-key mode produces richer prose from the same evidence.
- Difficulty classification is heuristic (weighted signals). It errs toward labeling things "hard" when review language appears.
- The seed library is a 10-app sample of the 100-app goal, chosen to span the difficulty range; the pipeline generalizes, the curation does not pretend to.
- Share links encode the whole guide in the URL; they are long.

## Running locally

Any static file server works; there is no build step.

```bash
cd <this repo>
python3 -m http.server 8080   # or: npx serve .
# open http://localhost:8080
```

Files: `index.html`, `styles.css`, `app.js` (app + live agent), `guides.js` (seed library data).

No credentials are needed for the default flow, and none are stored in this repo.
