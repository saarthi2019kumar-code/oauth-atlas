/* OAuth Atlas — front-end + live research agent. No build step, no backend. */
(function () {
  "use strict";

  /* ---------- utilities ---------- */

  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const DIFF_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" };

  function diffBadge(level) {
    return `<span class="badge ${esc(level)}">${esc(DIFF_LABEL[level] || level)}</span>`;
  }

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch (e) { return iso; }
  }

  /* ---------- share links: guide JSON -> deflate -> base64url in #/g/<data> ---------- */

  function b64urlEncode(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlDecode(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  async function encodeGuide(guide) {
    const data = new TextEncoder().encode(JSON.stringify(guide));
    const cs = new CompressionStream("deflate-raw");
    const stream = new Blob([data]).stream().pipeThrough(cs);
    const buf = await new Response(stream).arrayBuffer();
    return b64urlEncode(new Uint8Array(buf));
  }
  async function decodeGuide(encoded) {
    const bytes = b64urlDecode(encoded);
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const buf = await new Response(stream).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(buf));
  }

  /* ---------- router ---------- */

  const views = ["library", "generate", "method", "guide"];
  function show(name) {
    views.forEach((v) => { $("#view-" + v).hidden = v !== name; });
    window.scrollTo(0, 0);
  }

  async function route() {
    const hash = location.hash || "#/";
    if (hash.startsWith("#/generate")) { show("generate"); return; }
    if (hash.startsWith("#/method")) { show("method"); return; }
    if (hash.startsWith("#/app/")) {
      const id = decodeURIComponent(hash.slice("#/app/".length));
      const g = (window.SEED_GUIDES || []).find((x) => x.id === id);
      show("guide");
      renderGuideDetail(g, $("#guide-detail"), { seed: true });
      return;
    }
    if (hash.startsWith("#/g/")) {
      show("guide");
      const target = $("#guide-detail");
      target.innerHTML = "<p>Decoding shared guide…</p>";
      try {
        const g = await decodeGuide(hash.slice("#/g/".length));
        renderGuideDetail(g, target, { shared: true });
      } catch (e) {
        target.innerHTML = `<div class="error-box">This share link could not be decoded. It may be truncated.</div>`;
      }
      return;
    }
    show("library");
    renderLibrary();
  }

  /* ---------- library ---------- */

  let activeDiff = "";
  function renderLibrary() {
    const q = ($("#library-search").value || "").trim().toLowerCase();
    const grid = $("#guide-grid");
    const guides = (window.SEED_GUIDES || []).filter((g) => {
      if (activeDiff && g.difficulty.level !== activeDiff) return false;
      if (q && !(g.app + " " + g.domain + " " + (g.summary || "")).toLowerCase().includes(q)) return false;
      return true;
    });
    grid.innerHTML = guides.map((g) => `
      <a class="card" href="#/app/${encodeURIComponent(g.id)}">
        <h3>${esc(g.app)}</h3>
        <div class="domain">${esc(g.domain)}</div>
        <div class="summary">${esc(g.summary)}</div>
        <div class="badges">
          ${diffBadge(g.difficulty.level)}
          <span class="badge meta">${esc(g.time_estimate.setup)}</span>
          <span class="badge meta">Approval: ${esc(g.time_estimate.approval)}</span>
        </div>
      </a>`).join("") || `<p>No guides match.</p>`;
  }

  /* ---------- guide rendering ---------- */

  function renderGuideDetail(g, target, opts) {
    opts = opts || {};
    if (!g) {
      target.innerHTML = `<div class="error-box">Guide not found.</div><p><a class="back-link" href="#/">← Back to library</a></p>`;
      return;
    }
    const d = g.difficulty, t = g.time_estimate;
    target.innerHTML = `
      <p><a class="back-link" href="#/">← Library</a></p>
      <article class="guide-doc">
        <h1>${esc(g.app)}</h1>
        <div class="domain">${esc(g.domain)}</div>
        <div class="badges" style="margin:12px 0;">
          ${diffBadge(d.level)}
          <span class="badge meta">Setup: ${esc(t.setup)}</span>
          <span class="badge meta">Approval wait: ${esc(t.approval)}</span>
        </div>
        <p>${esc(g.summary)}</p>

        <h2>How hard is it, and why</h2>
        <ul>${d.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>

        <h2>Steps</h2>
        <ol class="steps-list">
          ${g.steps.map((s) => `
            <li>
              <span class="step-title">${esc(s.title)}.</span>
              ${esc(s.detail)}
              ${s.url ? `<br><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>` : ""}
            </li>`).join("")}
        </ol>

        <h2>Requirements and gotchas</h2>
        <ul>${g.requirements.map((r) => `<li>${r.unverified ? `<span class="unverified">[unverified] </span>` : ""}${esc(r.text || r)}</li>`).join("")}</ul>

        <h2>What an agent can do vs where you take over</h2>
        <p><strong>Agent:</strong> ${esc(g.agent_can_do)}</p>
        <p><strong>You:</strong> ${esc(g.human_needed)}</p>

        ${g.verification && g.verification.notes ? `
        <h2>Verification</h2>
        <div class="verification-note">${esc(g.verification.notes)}</div>` : ""}

        <h2>Sources</h2>
        <ul class="sources">
          ${(g.sources || []).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>${s.accessed ? ` — accessed ${esc(fmtDate(s.accessed))}` : ""}</li>`).join("")}
        </ul>

        <div class="guide-actions">
          <button class="btn" id="copy-share">Copy share link</button>
          ${opts.shared ? `<a class="btn" href="#/generate">Generate your own</a>` : ""}
        </div>
        <p class="confidence">Generated ${esc(fmtDate(g.generated_at))}${g.generation ? " · " + esc(g.generation) : ""}. Guides are research aids; confirm against the linked primary sources.</p>
      </article>`;
    $("#copy-share").addEventListener("click", async (ev) => {
      const btn = ev.target;
      try {
        const link = await shareLink(g);
        await navigator.clipboard.writeText(link);
        btn.textContent = "Copied!";
      } catch (e) {
        btn.textContent = "Copy failed";
      }
      setTimeout(() => { btn.textContent = "Copy share link"; }, 1800);
    });
  }

  async function shareLink(g) {
    const encoded = await encodeGuide(g);
    return location.origin + location.pathname + "#/g/" + encoded;
  }

  /* ---------- live research agent ---------- */

  const JINA = "https://r.jina.ai/";
  const FETCH_TIMEOUT_MS = 25000;

  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  async function fetchText(url, retries) {
    retries = retries == null ? 1 : retries;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
        const res = await fetch(JINA + url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (res.status === 429 && attempt < retries) { await sleep(3500); continue; }
        if (!res.ok) return { ok: false, status: res.status, url };
        const text = await res.text();
        if (!text || text.length < 120) return { ok: false, status: res.status, url, text };
        return { ok: true, url, text };
      } catch (e) {
        if (attempt < retries) { await sleep(2000); continue; }
        return { ok: false, error: String(e), url };
      }
    }
    return { ok: false, url };
  }

  function looksLikeDomain(s) {
    return /^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(s.trim());
  }

  async function resolveDomain(input, say) {
    const raw = input.trim();
    let m = raw.match(/^https?:\/\/([^/\s]+)/i);
    if (m) return { domain: m[1].replace(/^www\./, ""), via: "url" };
    if (looksLikeDomain(raw)) return { domain: raw.replace(/^www\./, "").split("/")[0], via: "domain" };

    say(`Resolving "${raw}" to its official website (Wikidata)`);
    try {
      const search = await fetch(
        "https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&limit=3&search=" +
        encodeURIComponent(raw)
      ).then((r) => r.json());
      const hit = (search.search || [])[0];
      if (hit) {
        const ent = await fetch(
          `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&ids=${hit.id}&props=claims&languages=en`
        ).then((r) => r.json());
        const claims = ent.entities && ent.entities[hit.id] && ent.entities[hit.id].claims;
        const p856 = claims && claims.P856;
        if (p856 && p856[0]) {
          const url = p856[0].mainsnak.datavalue.value;
          const dm = url.match(/^https?:\/\/([^/\s]+)/i);
          if (dm) return { domain: dm[1].replace(/^www\./, ""), via: `Wikidata (${hit.label || hit.id})` };
        }
      }
    } catch (e) { /* fall through */ }
    return null;
  }

  function extractLinks(markdown, domain) {
    const links = new Set();
    const re = /\]\((https?:\/\/[^\s)]+)\)/g;
    let m;
    while ((m = re.exec(markdown)) !== null) {
      try {
        const u = new URL(m[1]);
        if (u.hostname.endsWith(domain) || domain.endsWith(u.hostname)) links.add(u.href.split("#")[0]);
      } catch (e) { /* ignore */ }
    }
    return [...links];
  }

  const DEV_PATHS = ["/developers", "/developer", "/dev", "/docs", "/api", "/platform", "/integrations"];
  const DOCS_HINT = /developer|devportal|docs|api|platform|integrat/i;
  const OAUTH_HINT = /oauth|authorization|authentication|create.{0,30}app|register.{0,30}app|credentials|consent/i;

  function scoreForOAuth(url) {
    let s = 0;
    if (/oauth/i.test(url)) s += 5;
    if (/authoriz|authenticat/i.test(url)) s += 3;
    if (/app-review|review|verification|verified/i.test(url)) s += 3;
    if (/getting-started|quickstart|create.{0,20}app|register/i.test(url)) s += 2;
    if (/blog|pricing|changelog|status/i.test(url)) s -= 4;
    return s;
  }

  const SIGNALS = [
    { re: /\bapp review\b/gi, kind: "review", weight: 2, label: "an app review process" },
    { re: /oauth (app )?verification|app verification|verify your app|verified app/gi, kind: "verification", weight: 3, label: "OAuth app verification" },
    { re: /sensitive scopes?|restricted scopes?/gi, kind: "scopes", weight: 2, label: "sensitive/restricted scope gating" },
    { re: /business verification|verify your (business|company|organization)/gi, kind: "bizverify", weight: 2, label: "business verification" },
    { re: /admin consent|administrator consent|admin approval|it admin/gi, kind: "admin", weight: 1, label: "tenant admin consent" },
    { re: /approval (can|may|might) take|review (can|may|might) take|within \d+ (business )?days|weeks? to (review|approve)|review takes/gi, kind: "wait", weight: 3, label: "a documented approval wait" },
    { re: /paid (plan|tier|subscription)|requires? a? ?paid|pricing|purchase a (plan|subscription)/gi, kind: "paid", weight: 2, label: "a payment gate" },
    { re: /request access|apply for access|application (form|process)|waitlist|approval required before/gi, kind: "gated", weight: 2, label: "an application or access request" },
    { re: /security assessment|security review|penetration test|cas?a tier/gi, kind: "security", weight: 3, label: "a security assessment" },
    { re: /no approval|without (approval|review)|immediately available|instant|no review required/gi, kind: "easy", weight: -2, label: "self-serve with no approval" },
  ];

  function extractSignals(text) {
    const found = [];
    for (const sig of SIGNALS) {
      const re = new RegExp(sig.re.source, sig.re.flags);
      let m;
      let count = 0;
      while ((m = re.exec(text)) !== null && count < 2) {
        const start = Math.max(0, m.index - 90);
        const end = Math.min(text.length, m.index + m[0].length + 90);
        let snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
        // Skip matches inside navigation/link markup — e.g. a "Pricing" nav link is not a payment gate.
        if (snippet.includes("](") || snippet.includes("http")) continue;
        found.push({ kind: sig.kind, weight: sig.weight, label: sig.label, snippet });
        count++;
      }
    }
    return found;
  }

  function extractEndpoints(text) {
    const out = { authorize: null, token: null, console: null };
    const urlRe = /https?:\/\/[^\s)"'<>\]]+/g;
    let m;
    while ((m = urlRe.exec(text)) !== null) {
      const u = m[0];
      if (!out.authorize && /oauth.*(authorize|auth)|authorize.*oauth/i.test(u)) out.authorize = u;
      if (!out.token && /oauth.*token|token.*oauth/i.test(u)) out.token = u;
      if (!out.console && /(console|dashboard|developer|apps|portal)[^/]*\//i.test(u) && /(new|create|apps|register|credentials)/i.test(u)) out.console = u;
    }
    return out;
  }

  function classify(signals) {
    let score = 0;
    const seen = new Set();
    const reasons = [];
    for (const s of signals) {
      if (seen.has(s.kind)) continue;
      seen.add(s.kind);
      score += s.weight;
      reasons.push(`Docs mention ${s.label}.`);
    }
    let level = "easy";
    if (score >= 3 && score < 7) level = "medium";
    if (score >= 7) level = "hard";
    if (!reasons.length) reasons.push("No review, verification or payment gates found in the pages the agent could read; setup appears self-serve.");
    return { level, score, reasons };
  }

  function timeEstimate(level, signals) {
    const kinds = new Set(signals.map((s) => s.kind));
    if (level === "easy") return { setup: "Under 1 hour", approval: "None — no approval step found" };
    if (level === "medium") {
      return {
        setup: "1–3 hours",
        approval: kinds.has("wait") ? "Days (documented wait in the docs)" : "Possibly days — review language present, no wait documented",
      };
    }
    return {
      setup: "Hours of setup plus review preparation",
      approval: kinds.has("security") ? "Weeks (verification/security assessment)" : "Weeks — plan for a documented review cycle",
    };
  }

  function sentences(signals, kinds) {
    const out = [];
    const seen = new Set();
    for (const s of signals) {
      if (!kinds.has(s.kind) || seen.has(s.kind)) continue;
      seen.add(s.kind);
      out.push(`“${s.snippet}”`);
    }
    return out;
  }

  function composeGuide(query, domain, via, pages, signals, endpoints) {
    const diff = classify(signals);
    const time = timeEstimate(diff.level, signals);
    const kinds = new Set(signals.map((s) => s.kind));

    const consoleGuess = endpoints.console ||
      (pages.find((p) => /console|dashboard|apps|portal/i.test(p.url)) || {}).url || null;

    const steps = [];
    steps.push({
      title: "Find the developer platform",
      detail: `The developer entry point the agent found for ${domain} is linked below. Create a developer account if you do not have one.`,
      url: pages[0] ? pages[0].url : "https://" + domain,
    });
    steps.push({
      title: "Create / register the OAuth app",
      detail: consoleGuess
        ? "Register a new OAuth app (client) in the provider console; you will get a client ID and client secret."
        : "Register a new OAuth app (client) in the provider console to get a client ID and client secret. The exact console URL could not be confirmed from the pages read — verify it in the docs linked below.",
      url: consoleGuess || undefined,
    });
    steps.push({
      title: "Configure redirect URIs and scopes",
      detail: "Add the redirect/callback URL your integration will use and select the scopes your agent needs. Prefer the minimum scopes required — several providers gate broad scopes behind extra review.",
    });
    if (kinds.has("verification") || kinds.has("review") || kinds.has("bizverify") || kinds.has("security")) {
      steps.push({
        title: "Prepare for review before you launch",
        detail: "The docs reference a review or verification step. Prepare the materials it asks for (privacy policy URL, app description, sometimes a demo video or business documents) before you need production traffic.",
      });
    }
    steps.push({
      title: "Test the consent flow end to end",
      detail: "Run one full authorization-code flow with a test user. Confirm token exchange, refresh behaviour and scope errors before pointing real users at it.",
    });

    const requirements = [];
    const reqSeen = new Set();
    for (const s of signals) {
      if (reqSeen.has(s.kind)) continue;
      reqSeen.add(s.kind);
      requirements.push({ text: `${s.label.charAt(0).toUpperCase() + s.label.slice(1)} — evidence: ${s.snippet}` });
    }
    if (!requirements.length) {
      requirements.push({ text: "No special requirements surfaced in the pages read; standard OAuth app fields (name, redirect URI, scopes) apply.", unverified: false });
    }

    const sources = pages.slice(0, 6).map((p) => ({
      title: p.title || p.url,
      url: p.url,
      accessed: new Date().toISOString().slice(0, 10),
    }));

    return {
      id: "gen-" + Date.now().toString(36),
      app: query.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0],
      domain,
      generated_at: new Date().toISOString(),
      generation: "live agent (deterministic pipeline over fetched primary docs)",
      summary: `Live-generated guide for ${domain}, composed from ${pages.length} page(s) the agent read on ${domain}. ${diff.level === "easy" ? "Setup looks self-serve." : diff.level === "medium" ? "Some review or verification language found — read the gotchas." : "Significant review/verification gates found — plan for a wait."}`,
      difficulty: diff,
      time_estimate: time,
      steps,
      requirements,
      agent_can_do: "Resolve the product's developer portal, read and cross-check the OAuth and review documentation, extract the exact requirements and console URLs, draft the app registration fields, and monitor a submitted review for status changes.",
      human_needed: "Creating the developer account, accepting provider terms, any business/legal verification, recording a demo video if asked, and the final judgment call on scopes your product actually needs.",
      verification: {
        status: "generated",
        notes: `Composed live from ${pages.length} fetched page(s) on ${domain} (resolved via ${via}). Facts above are quoted from those pages; anything the agent could not read (login-walled consoles, JavaScript-heavy portals) is marked or omitted rather than guessed. Confirm against the linked sources before relying on this guide.`,
      },
      sources,
    };
  }

  async function runAgent(query, progressEl, resultEl) {
    const steps = [];
    function say(text) {
      steps.push(text);
      progressEl.hidden = false;
      progressEl.innerHTML = steps
        .map((s, i) => `<div class="step ${i === steps.length - 1 ? "active" : "done"}">${i === steps.length - 1 ? "" : '<span class="tick">✓</span>'}${esc(s)}</div>`)
        .join("");
    }
    function finishSteps() {
      progressEl.querySelectorAll(".step.active").forEach((el) => {
        el.classList.remove("active"); el.classList.add("done");
        el.insertAdjacentHTML("afterbegin", '<span class="tick">✓</span>');
      });
    }

    resultEl.innerHTML = "";

    const resolved = await resolveDomain(query, say);
    if (!resolved) {
      say("Could not resolve the app to a website");
      resultEl.innerHTML = `<div class="error-box">I could not resolve “${esc(query)}” to an official website. Try entering the site's domain directly (e.g. cal.com).</div>`;
      return;
    }
    const domain = resolved.domain;
    say(`Resolved to ${domain} (${resolved.via})`);

    say(`Fetching ${domain} and looking for its developer portal`);
    const home = await fetchText("https://" + domain);
    const candidateUrls = new Set();
    if (home.ok) {
      const links = extractLinks(home.text, domain);
      links
        .filter((l) => DOCS_HINT.test(l))
        .filter((l) => !/\.(png|jpe?g|svg|gif|webp|ico|css|js|woff2?)(\?|$)/i.test(l) && !l.includes("/_next/"))
        .slice(0, 8)
        .forEach((l) => candidateUrls.add(l));
    }
    DEV_PATHS.forEach((p) => candidateUrls.add("https://" + domain + p));
    [`https://developers.${domain}`, `https://docs.${domain}`, `https://api.${domain}`].forEach((u) => candidateUrls.add(u));

    say(`Reading candidate documentation pages (${candidateUrls.size} candidates)`);
    const pages = [];
    const tried = [...candidateUrls].slice(0, 10);
    for (const u of tried) {
      const r = await fetchText(u, 0);
      if (r.ok) {
        const titleMatch = r.text.match(/^Title:\s*(.+)$/m);
        pages.push({ url: u, title: titleMatch ? titleMatch[1].trim() : u, text: r.text });
      }
      if (pages.length >= 4) break;
      await sleep(250);
    }

    if (!pages.length) {
      say("No readable documentation found");
      resultEl.innerHTML = `<div class="error-box">The agent resolved <strong>${esc(domain)}</strong> but could not read any developer documentation from it — the portal may be login-walled or JavaScript-only. This is a known limit of the current fetch layer; it is reported rather than guessed around.</div>`;
      return;
    }

    // Chase the most OAuth-looking links from the pages we already have.
    say(`Following the most OAuth-relevant links`);
    const follow = new Set();
    for (const p of pages) {
      extractLinks(p.text, domain)
        .map((u) => ({ u, s: scoreForOAuth(u) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .forEach((x) => follow.add(x.u));
    }
    for (const u of [...follow].slice(0, 4)) {
      const r = await fetchText(u, 0);
      if (r.ok) {
        const titleMatch = r.text.match(/^Title:\s*(.+)$/m);
        pages.push({ url: u, title: titleMatch ? titleMatch[1].trim() : u, text: r.text });
      }
      await sleep(250);
    }

    say(`Extracting OAuth signals from ${pages.length} page(s)`);
    let signals = [];
    let endpoints = { authorize: null, token: null, console: null };
    for (const p of pages) {
      signals = signals.concat(extractSignals(p.text));
      const e = extractEndpoints(p.text);
      endpoints.authorize = endpoints.authorize || e.authorize;
      endpoints.token = endpoints.token || e.token;
      endpoints.console = endpoints.console || e.console;
    }

    const llm = getLLMConfig();
    let guide;
    if (llm) {
      say(`Composing guide with your configured model (${llm.model})`);
      guide = await composeWithLLM(query, domain, resolved.via, pages, signals, endpoints, llm, say);
    }
    if (!guide) {
      say(`Composing the guide from extracted evidence`);
      guide = composeGuide(query, domain, resolved.via, pages, signals, endpoints);
    }

    finishSteps();
    renderGuideDetail(guide, resultEl, { generated: true });
    const link = await shareLink(guide);
    resultEl.insertAdjacentHTML(
      "beforeend",
      `<p class="confidence" style="word-break:break-all;">Shareable link: <a href="${esc(link)}">${esc(link.slice(0, 90))}…</a></p>`
    );
  }

  /* ---------- optional BYO-key LLM composition ---------- */

  function getLLMConfig() {
    try {
      const raw = localStorage.getItem("oauth-atlas-llm");
      if (!raw) return null;
      const cfg = JSON.parse(raw);
      if (cfg && cfg.endpoint && cfg.key && cfg.model) return cfg;
    } catch (e) { /* ignore */ }
    return null;
  }

  async function composeWithLLM(query, domain, via, pages, signals, endpoints, cfg, say) {
    const evidence = pages.slice(0, 6).map((p) => {
      return `### Source: ${p.title} (${p.url})\n` + p.text.replace(/[#*>\[\]()]/g, " ").replace(/\s+/g, " ").slice(0, 3500);
    }).join("\n\n");
    const prompt = `You are building an OAuth setup guide for the app "${query}" (${domain}), for a developer who needs to create and approve an OAuth app with this provider so their users can connect it to an AI agent.

Using ONLY the evidence below (quoted from fetched pages on ${domain}), return a JSON object with exactly these keys:
- summary: 2 sentences on how hard this is overall
- difficulty: { level: "easy"|"medium"|"hard", reasons: string[] } (each reason grounded in the evidence)
- time_estimate: { setup: string, approval: string }
- steps: [{ title, detail, url? }] (4-6 concrete steps: find portal, register app, configure redirect/scopes, review prep if any, test)
- requirements: [{ text, unverified?: boolean }] (requirements/gotchas; mark anything not directly evidenced as unverified)
- agent_can_do: string
- human_needed: string
Rules: never invent facts not in the evidence; keep provider names and URLs exact; plain JSON only, no markdown fences.

EVIDENCE:
${evidence}`;

    try {
      const res = await fetch(cfg.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg.key },
        body: JSON.stringify({
          model: cfg.model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
      });
      if (!res.ok) { say(`Model call failed (${res.status}); falling back to deterministic composition`); return null; }
      const data = await res.json();
      const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      return {
        id: "gen-" + Date.now().toString(36),
        app: query.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0],
        domain,
        generated_at: new Date().toISOString(),
        generation: `live agent (evidence pipeline + ${cfg.model} write-up)`,
        summary: parsed.summary,
        difficulty: { level: parsed.difficulty.level, reasons: parsed.difficulty.reasons },
        time_estimate: parsed.time_estimate,
        steps: parsed.steps,
        requirements: parsed.requirements,
        agent_can_do: parsed.agent_can_do,
        human_needed: parsed.human_needed,
        verification: {
          status: "generated",
          notes: `Evidence collected from ${pages.length} fetched page(s) on ${domain} (resolved via ${via}); write-up by ${cfg.model} constrained to that evidence. Confirm against the linked sources before relying on this guide.`,
        },
        sources: pages.slice(0, 6).map((p) => ({ title: p.title, url: p.url, accessed: new Date().toISOString().slice(0, 10) })),
      };
    } catch (e) {
      say(`Model composition failed (${String(e).slice(0, 80)}); falling back to deterministic composition`);
      return null;
    }
  }

  /* ---------- wire up ---------- */

  document.addEventListener("DOMContentLoaded", () => {
    $("#library-search").addEventListener("input", renderLibrary);
    $("#diff-filters").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-diff]");
      if (!btn) return;
      activeDiff = btn.dataset.diff;
      $("#diff-filters").querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
      renderLibrary();
    });

    $("#generate-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = $("#generate-input").value.trim();
      if (!q) return;
      const btn = $("#generate-form button[type=submit]");
      btn.disabled = true; btn.textContent = "Investigating…";
      $("#agent-progress").innerHTML = ""; $("#generate-result").innerHTML = "";
      try {
        await runAgent(q, $("#agent-progress"), $("#generate-result"));
      } catch (err) {
        $("#generate-result").innerHTML = `<div class="error-box">The agent hit an unexpected error: ${esc(String(err)).slice(0, 200)}</div>`;
      }
      btn.disabled = false; btn.textContent = "Investigate";
    });

    // BYO-key settings
    const cfg = getLLMConfig();
    if (cfg) {
      $("#llm-endpoint").value = cfg.endpoint;
      $("#llm-model").value = cfg.model;
      $("#llm-key").value = cfg.key;
      $("#llm-status").textContent = "Using " + cfg.model;
    }
    $("#llm-save").addEventListener("click", () => {
      const v = { endpoint: $("#llm-endpoint").value.trim(), model: $("#llm-model").value.trim(), key: $("#llm-key").value.trim() };
      if (!v.endpoint || !v.model || !v.key) { $("#llm-status").textContent = "Fill all three fields."; return; }
      localStorage.setItem("oauth-atlas-llm", JSON.stringify(v));
      $("#llm-status").textContent = "Saved. Using " + v.model;
    });
    $("#llm-clear").addEventListener("click", () => {
      localStorage.removeItem("oauth-atlas-llm");
      $("#llm-endpoint").value = ""; $("#llm-model").value = ""; $("#llm-key").value = "";
      $("#llm-status").textContent = "Cleared. Deterministic composition active.";
    });

    window.addEventListener("hashchange", route);
    route();
  });
})();
