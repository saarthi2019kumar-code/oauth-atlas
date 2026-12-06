/* Seed guide library — researched by an agent against primary documentation, 6 Dec 2026.
   Every entry lists its sources and a verification note. */
window.SEED_GUIDES = [
  {
    id: "github",
    app: "GitHub",
    domain: "github.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "The easiest path in this library. Create an OAuth app from your account settings in about two minutes; there is no review or approval step, and you can start the consent flow immediately.",
    difficulty: {
      level: "easy",
      reasons: [
        "App creation is a self-serve form in account settings (Developer settings → OAuth Apps → New OAuth App).",
        "No review, verification, or approval process is mentioned anywhere in the creation docs.",
        "You can register up to 10 callback URLs per app and up to 100 OAuth apps per user or organization."
      ]
    },
    time_estimate: { setup: "Under 15 minutes", approval: "None" },
    steps: [
      { title: "Open Developer settings", detail: "In your GitHub account settings, open Developer settings → OAuth Apps → New OAuth App.", url: "https://github.com/settings/developers" },
      { title: "Fill the form", detail: "Provide app name, Homepage URL, and at least one Authorization callback URL (up to 10). Register the app.", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app" },
      { title: "Get credentials", detail: "Copy the Client ID from the app page and generate a client secret." },
      { title: "Run the flow", detail: "Send users to the authorize endpoint with your client_id and redirect_uri, then exchange the returned code for an access token. A device flow is available for CLI/headless tools." }
    ],
    requirements: [
      { text: "Callback URLs must be exact matches; register every environment you use." },
      { text: "Consider a GitHub App instead of an OAuth app if you need fine-grained permissions, installation flows, or Marketplace listing; OAuth apps are simpler but coarser." },
      { text: "Scope gating, review: none found in the docs. Tokens work as soon as the app exists." }
    ],
    agent_can_do: "Read the latest docs, draft the registration fields, generate the authorize URL and token-exchange code, and monitor for doc changes.",
    human_needed: "Creating the app inside your GitHub account and choosing between an OAuth app and a GitHub App.",
    verification: { status: "researched", notes: "Creation flow, callback limit (10) and app cap (100) confirmed from the GitHub Docs creation page on 6 Dec 2026. No approval step was found in any GitHub doc; absence of a review is itself sourced from the creation guide, which describes registration as the whole process." },
    sources: [
      { title: "Creating an OAuth app — GitHub Docs", url: "https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app", accessed: "2026-12-06" }
    ]
  },
  {
    id: "notion",
    app: "Notion",
    domain: "notion.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "Create an OAuth integration in the developer portal and you can start authorization immediately — Notion's docs state that Marketplace submission or review is not required to go live.",
    difficulty: {
      level: "easy",
      reasons: [
        "OAuth integrations are created self-serve in the Notion developer portal.",
        "The docs say explicitly: you can start authorization as soon as client credentials and a redirect URI are configured; Marketplace submission or review is not required.",
        "Marketplace listing is optional and managed separately through the Listings section."
      ]
    },
    time_estimate: { setup: "Under 1 hour", approval: "None for OAuth; optional Marketplace listing review if you want to be listed" },
    steps: [
      { title: "Create an OAuth integration", detail: "In the Notion developer portal, create a new OAuth integration.", url: "https://www.notion.so/profile/integrations" },
      { title: "Configure OAuth", detail: "Fill in connection details including redirect URI(s) under OAuth configuration, and choose the installation scope — Any workspace, or specific workspaces. This cannot be changed after creation.", url: "https://developers.notion.com/docs/authorization" },
      { title: "Collect credentials", detail: "Get the client credentials from the Configuration tab; keep the secret out of source control." },
      { title: "Run the flow", detail: "Send users to the authorization URL. After they pick pages to share, Notion redirects to your redirect URI with a code to exchange for a token." }
    ],
    requirements: [
      { text: "Installation scope (any workspace vs selected workspaces) is fixed at creation — choose carefully." },
      { text: "Marketplace listing details (descriptions, categories, images) are managed separately if you later want a listing." },
      { text: "For scripts acting as yourself, a personal access token or internal connection token is simpler than OAuth — pick the right auth type first." }
    ],
    agent_can_do: "Walk the docs, draft the integration form values, produce the authorize URL and token exchange, and prep Marketplace listing copy if wanted.",
    human_needed: "Creating the integration in your Notion account and deciding the installation scope.",
    verification: { status: "researched", notes: "The 'no Marketplace submission or review required' claim is a direct statement from Notion's authorization docs, read 6 Dec 2026. The newer docs distinguish personal access tokens, internal connections and OAuth integrations — the guide reflects that current structure." },
    sources: [
      { title: "Authorization — Notion API docs", url: "https://developers.notion.com/docs/authorization", accessed: "2026-12-06" }
    ]
  },
  {
    id: "atlassian",
    app: "Atlassian (Jira / Confluence)",
    domain: "atlassian.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "OAuth 2.0 (3LO) apps are created self-serve in the Atlassian developer console with no approval step. The nuances are scope configuration per product and distributing the app with a shareable authorization link.",
    difficulty: {
      level: "easy",
      reasons: [
        "3LO apps are created in the developer console (Create → OAuth 2.0 integration) with no review found in the docs.",
        "You can choose between account-level and site-level grants at creation.",
        "Atlassian's guidance is to build a single distributable 3LO app rather than asking customers to create their own."
      ]
    },
    time_estimate: { setup: "Under 1 hour", approval: "None" },
    steps: [
      { title: "Create the app", detail: "In the Atlassian developer console, choose Create → OAuth 2.0 integration.", url: "https://developer.atlassian.com/console/myapps/" },
      { title: "Set permissions and scopes", detail: "Use the Permissions section to add the product APIs you need (Jira, Confluence) and pick scopes. Keep them minimal — customers see them on the consent screen.", url: "https://developer.atlassian.com/cloud/confluence/oauth-2-3lo-apps/" },
      { title: "Configure authorization", detail: "Set your callback URL and grab the client ID and secret from Settings." },
      { title: "Distribute", detail: "Enable distribution in the console to get a shareable authorization link other Atlassian sites can install through. Marketplace listing is optional but recommended for discovery." }
    ],
    requirements: [
      { text: "Apps that collect API tokens or ask customers to create individual 3LO apps violate Atlassian's security requirements — build one distributable app." },
      { text: "Rotating refresh tokens: refresh tokens rotate on use, so your integration must store the new token each time." },
      { text: "Scopes are per-product; add Jira and Confluence permissions separately." }
    ],
    agent_can_do: "Map your feature list to the minimum scope set across products, draft the console configuration, and prepare the distribution checklist.",
    human_needed: "Creating the app in your Atlassian account and any Marketplace listing decision.",
    verification: { status: "researched", notes: "Creation flow, grant types, distribution guidance and the API-token prohibition confirmed from Atlassian's OAuth 2.0 (3LO) docs on 6 Dec 2026. No approval or review step appears in those docs." },
    sources: [
      { title: "OAuth 2.0 (3LO) apps — Atlassian Developer", url: "https://developer.atlassian.com/cloud/confluence/oauth-2-3lo-apps/", accessed: "2026-12-06" }
    ]
  },
  {
    id: "discord",
    app: "Discord",
    domain: "discord.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "Creating the OAuth app is instant in the developer portal. The gates arrive at scale: verification is required past 100 servers (including identity verification of the team owner via Stripe), privileged intents need approval, and some OAuth scopes require Discord's sign-off.",
    difficulty: {
      level: "easy",
      reasons: [
        "App creation and the standard OAuth2 authorization-code flow are self-serve in the developer portal.",
        "The docs warn that some OAuth2 scopes require approval from Discord before users can grant them.",
        "Verification (a checklist plus Stripe identity verification of the team owner) is required only when the app scales past 100 servers; verified bots have no guild cap."
      ]
    },
    time_estimate: { setup: "Under 1 hour", approval: "None to start; verification required past 100 servers" },
    steps: [
      { title: "Create the application", detail: "Create an app in the Discord developer portal; the client ID and secret are on the OAuth2 page.", url: "https://discord.com/developers/applications" },
      { title: "Configure OAuth2", detail: "Add redirect URIs and choose scopes. Check the scope table — some scopes require Discord approval to use.", url: "https://discord.com/developers/docs/topics/oauth2" },
      { title: "Run the flow", detail: "Standard authorization-code flow against discord.com/oauth2/authorize; PKCE is supported for public clients." },
      { title: "Plan for scale", detail: "Before you approach 100 servers, complete App Verification in the portal: a requirements checklist plus the team owner's identity verification through Stripe.", url: "https://support-dev.discord.com/hc/en-us/articles/23926564536471-How-Do-I-Get-My-App-Verified" }
    ],
    requirements: [
      { text: "Some OAuth2 scopes require Discord approval; requesting them without approval can cause errors or undocumented behavior." },
      { text: "Verification is required to scale past 100 servers and may require periodic identity re-verification via Stripe." },
      { text: "Privileged gateway intents (presence, server members, message content) have their own review process with its own thresholds — separate from OAuth app approval." }
    ],
    agent_can_do: "Read the current scope-approval table, prepare the verification checklist, and draft the application description and links the reviewers ask for.",
    human_needed: "Stripe identity verification (must be the team owner personally) and any intent-review justifications.",
    verification: { status: "researched", notes: "The 100-server verification threshold and Stripe identity verification are quoted from Discord's developer support article (updated Aug 2024, read 6 Dec 2026); the scope-approval warning is from the OAuth2 topic docs. The privileged-intent review process changed in June 2026 — details were not fully re-read, so treat intent specifics as needing a fresh check." },
    sources: [
      { title: "OAuth2 — Discord Developer Docs", url: "https://discord.com/developers/docs/topics/oauth2", accessed: "2026-12-06" },
      { title: "How Do I Get My App Verified? — Discord Developer Support", url: "https://support-dev.discord.com/hc/en-us/articles/23926564536471-How-Do-I-Get-My-App-Verified", accessed: "2026-12-06" }
    ]
  },
  {
    id: "microsoft",
    app: "Microsoft (Entra ID / Graph)",
    domain: "microsoft.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "Registering the app in Microsoft Entra takes minutes and there is no Microsoft review to start. The real complexity is tenant strategy: single vs multi-tenant, admin consent for external tenants and higher-privilege scopes, and publisher verification to remove the 'unverified publisher' prompt.",
    difficulty: {
      level: "medium",
      reasons: [
        "Registration itself is a quick portal form (name, supported account types, redirect URI) — no approval.",
        "The supported-account-types choice (single tenant, multi-tenant, personal accounts) shapes who can consent and is baked in early.",
        "For external tenants, customer users cannot consent themselves — an admin must grant consent for the tenant.",
        "Apps from unverified publishers show a warning on the consent screen; publisher verification (Partner Center) removes it."
      ]
    },
    time_estimate: { setup: "1–3 hours", approval: "None from Microsoft to start; customer-side admin consent per tenant; optional publisher verification (days)" },
    steps: [
      { title: "Register the application", detail: "In the Entra portal → App registrations → New registration: name, supported account types, redirect URI.", url: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app" },
      { title: "Choose tenant strategy", detail: "Single tenant for internal tools; multi-tenant for SaaS across organizations; add personal Microsoft accounts only if you need them. Changing later means re-consent." },
      { title: "Configure credentials and permissions", detail: "Add a client secret or certificate, then add Microsoft Graph (or other) API permissions. Note which permissions require admin consent." },
      { title: "Handle consent", detail: "For external tenants, a customer admin must grant admin consent — build the admin-consent URL into your onboarding." },
      { title: "Verify the publisher (recommended)", detail: "Complete publisher verification so the consent screen does not flag your app as from an unverified publisher." }
    ],
    requirements: [
      { text: "Admin consent is required in external tenants; users cannot consent on their own." },
      { text: "Client secrets expire; prefer certificates for production." },
      { text: "Unverified-publisher warning on the consent screen until publisher verification is done." },
      { text: "Conditional access policies in customer tenants can block your consent flow in ways you cannot see — plan support time for enterprise rollouts." , unverified: true }
    ],
    agent_can_do: "Map features to Graph permissions and flag which need admin consent, draft the registration answers, and produce the admin-consent URL pattern for onboarding.",
    human_needed: "Portal access with sufficient Entra role, publisher verification in Partner Center, and coordinating consent with each customer's IT admin.",
    verification: { status: "researched", notes: "Registration flow and external-tenant admin consent confirmed from the Microsoft Learn quickstart on 6 Dec 2026. Publisher-verification behavior is well documented by Microsoft but was not re-read line by line for this guide; the conditional-access gotcha is marked unverified." },
    sources: [
      { title: "Register an app in Microsoft Entra ID — Microsoft Learn", url: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app", accessed: "2026-12-06" }
    ]
  },
  {
    id: "hubspot",
    app: "HubSpot",
    domain: "hubspot.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "You need a developer account and a public app to use OAuth at all — private apps are token-only. Creating the app is self-serve; the friction is scope design across HubSpot account tiers and a Marketplace review if you want to be listed.",
    difficulty: {
      level: "medium",
      reasons: [
        "OAuth is only available for public apps (any app installed by multiple HubSpot accounts or listed on the Marketplace must use OAuth); private apps use static tokens.",
        "Creating the public app in a developer account is self-serve with no approval to start the install flow.",
        "Scope design is tier-sensitive: scopes checked in Auth settings are required, and accounts without the matching HubSpot tier fail at install unless you use optional scopes.",
        "Marketplace listing goes through HubSpot's review; unlisted public apps can be installed via the authorization URL without it."
      ]
    },
    time_estimate: { setup: "1–3 hours", approval: "None for unlisted installs; Marketplace listing review if you list" },
    steps: [
      { title: "Create a developer account and app", detail: "HubSpot requires a (free) developer account; create a public app inside it. OAuth credentials live on the app's Auth page.", url: "https://developers.hubspot.com/docs/api/working-with-oauth" },
      { title: "Configure Auth settings", detail: "Set redirect URL(s) and choose scopes. Anything checked here is required at install — use optional_scope for tier-dependent features." },
      { title: "Build the install URL", detail: "Send installing users to https://app.hubspot.com/oauth/authorize with client_id, scope and redirect_uri. You can target a specific account by inserting its account ID in the path." },
      { title: "Exchange and refresh", detail: "Exchange the code for an access token and refresh token; store and refresh on schedule." },
      { title: "Optional: list on the Marketplace", detail: "Submit the listing for review when you want Marketplace distribution." }
    ],
    requirements: [
      { text: "Installing users must be Super Admins or have Marketplace Access permissions in their HubSpot account." },
      { text: "Required scopes that exceed an account's tier make the authorization page error out — use optional_scope and check the granted token." },
      { text: "Access tokens reflect the app's scopes, not the installing user's own permissions — a token can exceed what the installing user could do in the UI." },
      { text: "HubSpot has a newer developer platform; the legacy public-app OAuth guide carries a migration notice, so confirm which platform generation you are building on." }
    ],
    agent_can_do: "Design the scope set (required vs optional) from your feature list, generate the install URL, and draft the Marketplace listing.",
    human_needed: "Creating the developer account and app, and the Marketplace submission click.",
    verification: { status: "researched", notes: "Public-app OAuth requirement, install-permission requirement, tier/optional-scope behavior and token-permissions caveat all quoted from HubSpot's OAuth docs on 6 Dec 2026. Marketplace review timelines are not published in the pages read and are not guessed here." },
    sources: [
      { title: "Working with OAuth — HubSpot Developers", url: "https://developers.hubspot.com/docs/api/working-with-oauth", accessed: "2026-12-06" }
    ]
  },
  {
    id: "slack",
    app: "Slack",
    domain: "slack.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "Two different worlds. Unlisted distribution (your OAuth install link, any workspace) needs no approval at all. A Slack Marketplace listing goes through a documented two-part review: up to 10 business days preliminary plus up to 10 weeks functional for new apps, with a required demo video.",
    difficulty: {
      level: "medium",
      reasons: [
        "Creating the app and installing it to your own workspace is self-serve; enabling unlisted distribution for other workspaces requires no Slack review.",
        "Marketplace listing is reviewed against Slack's requirements and guidelines; submissions that arrive buggy or unfinished are returned.",
        "Documented review times: preliminary feedback up to 10 business days, functional review up to 10 weeks for new submissions (6 weeks for updates to listed apps).",
        "A short review demo video is required for new submissions, covering install, OAuth flow, setup and end-to-end usage including uninstall.",
        "Customer workspaces can separately require admin approval to install apps — your scope list influences those decisions."
      ]
    },
    time_estimate: { setup: "1–3 hours to a working OAuth install", approval: "None for unlisted distribution; up to ~12 weeks total for Marketplace listing (10 business days preliminary + up to 10 weeks functional)" },
    steps: [
      { title: "Create the app", detail: "Create an app at api.slack.com/apps and add the scopes your product needs. Keep them minimal — admins see them.", url: "https://api.slack.com/apps" },
      { title: "Configure OAuth", detail: "Add Redirect URLs (HTTPS) under OAuth & Permissions. When multiple are configured, send the same redirect_uri in both authorize and access steps or you will hit bad_redirect_uri.", url: "https://api.slack.com/authentication/oauth-v2" },
      { title: "Run the flow", detail: "Send installers to slack.com/oauth/v2/authorize with client_id and scopes; exchange the code (valid 10 minutes) at oauth.v2.access with client_id and client_secret." },
      { title: "Decide distribution", detail: "Enable unlisted distribution to let any workspace install via your link — no review. Submit to the Marketplace only when the app is production-ready, with test credentials and the demo video.", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide" }
    ],
    requirements: [
      { text: "Redirect URLs must be HTTPS; multiple configured URLs require sending redirect_uri consistently in both steps." },
      { text: "Marketplace submissions need a production-ready app, test account credentials for reviewers, and a demo video (no code editors or terminal output). All feedback must be addressed before listing." },
      { text: "Slack cannot skip or accelerate review to match your launch date — submit early." },
      { text: "Changing permissions or core capabilities later forces reinstalls; Enterprise org installs may need org-level handling." }
    ],
    agent_can_do: "Design the minimal scope set, script the full OAuth round-trip test, assemble the review submission (scopes rationale, test credentials plan, video script) and track review status.",
    human_needed: "Recording the demo video, providing reviewer test accounts, and the final submit click.",
    verification: { status: "researched", notes: "Review timeline (10 business days + up to 10 weeks / 6 weeks), demo-video requirement and no-expedite policy are quoted from Slack's Marketplace review guide; distribution modes from the app lifecycle/distribution docs; OAuth specifics from the OAuth v2 guide — all read 6 Dec 2026." },
    sources: [
      { title: "Installing via OAuth authorization code flow — Slack API", url: "https://api.slack.com/authentication/oauth-v2", accessed: "2026-12-06" },
      { title: "App lifecycle & distribution — Slack docs", url: "https://api.slack.com/distribution", accessed: "2026-12-06" },
      { title: "Slack Marketplace review process — Slack docs", url: "https://docs.slack.dev/slack-marketplace/slack-marketplace-review-guide", accessed: "2026-12-06" }
    ]
  },
  {
    id: "salesforce",
    app: "Salesforce",
    domain: "salesforce.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "No approval step, but real setup complexity — and a major 2026 change: creating new connected apps is restricted as of Spring '26, and Salesforce now steers integrations to external client apps instead. You also need access to a Salesforce org's Setup, which many developers do not have.",
    difficulty: {
      level: "medium",
      reasons: [
        "OAuth itself is standard and no vendor approval is involved.",
        "As of Spring '26, creating new connected apps is restricted; Salesforce recommends external client apps, and continuing to create connected apps requires contacting Salesforce Support.",
        "Setup happens inside a Salesforce org's Setup menu — you need an org (or a free Developer Edition org) and the right admin permissions.",
        "Flow choice matters: web server flow, JWT bearer, client credentials, device flow — each fits different integration shapes, and optional DPoP adds token-binding complexity."
      ]
    },
    time_estimate: { setup: "1–3 hours with an org and admin access", approval: "None from Salesforce; customer org admins control install policies" },
    steps: [
      { title: "Get an org and access", detail: "You need a Salesforce org where you can reach Setup (a free Developer Edition org works for building). Confirm whether you should create an external client app — new connected apps are restricted as of Spring '26.", url: "https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html" },
      { title: "Create the app", detail: "In Setup, create the external client app (or legacy connected app) and enable OAuth settings: callback URL and the scopes your integration needs." },
      { title: "Pick the flow", detail: "Choose the OAuth flow that matches your integration (web server for user-consented agents, JWT bearer for server-to-server). Decide whether to require DPoP." },
      { title: "Test against a sandbox", detail: "Run the full flow against a sandbox org before production; note that each customer org's admin policies govern whether your app can be installed." }
    ],
    requirements: [
      { text: "Spring '26 restriction: new connected apps are blocked by default — use external client apps or contact Salesforce Support." },
      { text: "You need a Salesforce org with Setup access; there is no lightweight standalone developer console." },
      { text: "Customer org admins control which apps users can authorize; enterprise rollouts hit per-org policies." },
      { text: "DPoP token binding is available and changes request headers — only enable it if your client can generate proofs." }
    ],
    agent_can_do: "Track the connected-app → external-client-app migration, choose the flow for your architecture, and draft the Setup field values and scope list.",
    human_needed: "Org access with the right permissions, and packaging decisions if you plan to distribute to many customer orgs.",
    verification: { status: "researched", notes: "The Spring '26 connected-app restriction and the external-client-app recommendation are quoted from Salesforce's REST API OAuth guide, read 6 Dec 2026. help.salesforce.com setup pages timed out twice during research, so exact Setup click-paths are from the developer guide rather than the Help screenshots." },
    sources: [
      { title: "Authorization Through External Client Apps or Connected Apps and OAuth 2.0 — Salesforce Developers", url: "https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html", accessed: "2026-12-06" }
    ]
  },
  {
    id: "google",
    app: "Google (Gmail, Calendar, Drive)",
    domain: "google.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "The cautionary tale of OAuth app approval. Non-sensitive scopes can ship unverified (with a warning screen and a 100-new-user cap). Sensitive scopes trigger verification with a stated 10-business-day review. Restricted scopes add a security assessment (CASA), a stated 6-week review, and annual reassessment.",
    difficulty: {
      level: "hard",
      reasons: [
        "Scopes are tiered non-sensitive / sensitive / restricted, and the tier decides your approval burden; the Cloud Console labels scope categories automatically.",
        "Google's own stated review times: brand verification 2–3 business days, sensitive-scope verification 10 business days, restricted-scope verification 6 weeks.",
        "Unverified apps hitting sensitive/restricted scopes show an 'unverified app' warning and are capped at 100 new users; exhausting the cap disables Google sign-in for your users.",
        "Restricted scopes require a security assessment by CASA-authorized independent assessors, repeated annually; a free tier exists, otherwise you pay the assessor.",
        "Production apps need homepage, privacy policy and terms links on verified domains you own before you can even submit for verification."
      ]
    },
    time_estimate: { setup: "Hours of configuration plus review preparation", approval: "2–3 business days (brand) / 10 business days (sensitive) / 6 weeks (restricted), per Google's stated estimates" },
    steps: [
      { title: "Set up the project and consent screen", detail: "Create a Google Cloud project, configure the OAuth consent screen with homepage, privacy policy and terms URLs on a domain you have verified in Search Console.", url: "https://support.google.com/cloud/answer/10311615" },
      { title: "Create OAuth credentials", detail: "Create an OAuth client ID (web application) with your authorized redirect URIs.", url: "https://support.google.com/cloud/answer/9110914" },
      { title: "Audit your scopes", detail: "List every scope your product needs and check its category in the Cloud Console. Removing a single sensitive scope can move you from a 10-day review to no review at all." },
      { title: "Submit for verification early", detail: "Submit once production-ready. While unverified, new users see a warning screen and you are capped at 100 new users. Adding new sensitive/restricted scopes later means re-verification.", url: "https://support.google.com/cloud/answer/13463817" },
      { title: "Budget for restricted scopes", detail: "If you need restricted scopes (e.g. broad Gmail/Drive access), plan for the CASA security assessment and its annual reassessment in your launch cost and timeline." }
    ],
    requirements: [
      { text: "Verified domain ownership (Search Console) for the homepage/privacy/terms links — mandatory before submitting." },
      { text: "100-new-user cap and the unverified-app warning until verification completes; cap exhaustion disables sign-in." },
      { text: "CASA security assessment for restricted scopes, with annual reassessment; conducted (and, outside the free tier, paid for) via independent assessors, not Google." },
      { text: "Internal-only apps (restricted to your Workspace) and non-sensitive-scope apps can skip verification; brand verification is the light tier for showing your name and logo." }
    ],
    agent_can_do: "Audit your scope list against the tier table, pre-fill the consent-screen configuration, assemble the verification submission materials, and track review status and cap usage.",
    human_needed: "Domain verification in Search Console, the demo video Google may request, security-assessor coordination for restricted scopes, and policy judgments about data use.",
    verification: { status: "researched", notes: "Review-time table (2–3 days / 10 days / 6 weeks), the 100-new-user cap, the unverified-app warning, and the CASA assessment details are quoted from Google's Cloud help pages 9110914, 13463817 and 10311615, read 6 Dec 2026. These are Google's stated estimates; real-world reports vary, and third-party write-ups often claim longer waits." },
    sources: [
      { title: "OAuth App Verification Help Center — Google Cloud", url: "https://support.google.com/cloud/answer/9110914", accessed: "2026-12-06" },
      { title: "OAuth verification types and timelines — Google Cloud", url: "https://support.google.com/cloud/answer/13463817", accessed: "2026-12-06" },
      { title: "Manage OAuth app branding — Google Cloud", url: "https://support.google.com/cloud/answer/10311615", accessed: "2026-12-06" }
    ]
  },
  {
    id: "linkedin",
    app: "LinkedIn",
    domain: "linkedin.com",
    generated_at: "2026-12-06T08:30:00Z",
    generation: "agent-researched, verified against primary docs",
    summary: "Creating the developer app is instant, but almost every useful API is a gated 'product' you must apply for separately, each with its own review and tiers. Some products (like Events Management) are self-serve on request; others (Company Intelligence) are closed entirely.",
    difficulty: {
      level: "hard",
      reasons: [
        "App creation in the developer portal is self-serve, but scopes come from API products attached to the app, and most products require an application and approval.",
        "Marketing API products (Advertising, Matched Audiences, Lead Sync, Conversions, Community Management) are open to 'approved developers' via application; Advertising and Community Management have Development and Standard tiers, and the Standard tier needs a separate support-ticket request.",
        "The Development tier of Community Management requires you to complete integration and testing within twelve months of access.",
        "Company Intelligence is explicitly closed to new applications; Audience Insights and Media Planning have extra qualification criteria.",
        "The docs advise requesting the minimal permission scopes — over-asking slows approval."
      ]
    },
    time_estimate: { setup: "Under an hour for the app itself", approval: "Days to weeks per product application; tier upgrades are a separate request" },
    steps: [
      { title: "Create the developer app", detail: "Create an app in the LinkedIn developer portal; associate it with a LinkedIn company page.", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authentication" },
      { title: "Map features to products", detail: "List what your integration must do, then map it to API products (Marketing, Community Management, Events, Sign In with LinkedIn) — each product grants specific OAuth permissions.", url: "https://learn.microsoft.com/en-us/linkedin/marketing/getting-access" },
      { title: "Apply for each product", detail: "Request access per product from the developer portal; some are self-serve on request, most are reviewed, some are closed. Apply well before your launch date." },
      { title: "Plan tier upgrades", detail: "If you need production-scale Marketing API use, budget for the Standard tier application via the Developer Support Portal after building on the Development tier." },
      { title: "Implement 3-legged OAuth", detail: "Use the member authorization (3-legged) flow with only the permissions your approved products grant." }
    ],
    requirements: [
      { text: "A LinkedIn company page is needed to create the developer app." , unverified: true },
      { text: "Product approvals are per-app and per-use-case; approval for one product grants nothing for others." },
      { text: "Development tiers carry usage limits and time boxes (e.g. 12 months to complete Community Management testing)." },
      { text: "Some APIs cannot be applied for at all right now (Company Intelligence) — check the products table before promising a feature." }
    ],
    agent_can_do: "Map your feature list to the current products-and-permissions table, track which products are open vs closed, and draft the access applications and use-case descriptions.",
    human_needed: "The company-page association, the application submissions, and any partner-program conversations for restricted APIs.",
    verification: { status: "researched", notes: "Product availability, application routes, Development/Standard tier structure and the 12-month testing window are quoted from Microsoft Learn's LinkedIn 'Increasing Access' and authentication docs, read 6 Dec 2026. The company-page requirement is marked unverified because the exact onboarding page was not re-read. Approval durations are not published; 'days to weeks' is an estimate and labeled as such." },
    sources: [
      { title: "Authenticating with OAuth 2.0 Overview — LinkedIn (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authentication", accessed: "2026-12-06" },
      { title: "Increasing Access — LinkedIn Marketing APIs (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/linkedin/marketing/getting-access", accessed: "2026-12-06" }
    ]
  }
];
