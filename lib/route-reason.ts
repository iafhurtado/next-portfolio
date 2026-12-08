// Facts and figures for the Route & Reason case study.
// Everything here comes from the project's own test runs, scorecards and
// meeting notes. The client is not named; internal hostnames, machine names
// and endpoints are deliberately left out.

export const routeReasonPath = "/case-studies/route-and-reason";

export const reportDate = "8 Dec 2026";

export const stats = [
  { value: "On-prem", label: "models, harness, mail", note: "all on the client's network; one consented, masked exception for analysis" },
  { value: "135", label: "test mails", note: "each with an expected result and assertions" },
  { value: "12+", label: "models benchmarked", note: "same suite, same rules, one scorecard" },
  { value: "94 → 43 s", label: "p50 per mail", note: "same model and GPU, after a serving-stack rebuild" },
  { value: "~2 s", label: "pricing API answer", note: "quote number returned with the price" },
];

// ---------------------------------------------------------------------------
// Architecture diagram
// ---------------------------------------------------------------------------

export type FlowZone = "outside" | "network" | "harness" | "client";

export type FlowNode = {
  id: string;
  label: string;
  sub: string;
  x: number; // centre
  y: number; // centre
  w: number;
  h: number;
  zone: FlowZone;
  icon: "mail" | "server" | "shield" | "queue" | "brain" | "check" | "fork" | "api" | "people" | "loop" | "flask";
  what: string;
  why: string;
  owner: "PM" | "Dev" | "PM + Dev" | "Client";
};

const S = { w: 82, h: 74 }; // harness stage size

export const flowNodes: FlowNode[] = [
  {
    id: "shipper",
    label: "Shippers",
    sub: "free-text mail",
    x: 110,
    y: 230,
    w: 96,
    h: 74,
    zone: "outside",
    icon: "mail",
    what: "Customers ask for a freight price by email, in their own words: forwards, missing fields, total weight or weight per piece, German number formats.",
    why: "Nobody is asked to change how they write. The harness adapts to the mail, not the other way round.",
    owner: "Client",
  },
  {
    id: "mail",
    label: "Mail server",
    sub: "IMAP · replies",
    x: 320,
    y: 230,
    w: 96,
    h: 74,
    zone: "network",
    icon: "server",
    what: "A pilot mailbox on the client's own mail server. The harness reads it over IMAP, and clarifying questions go out from the same mailbox.",
    why: "Their server, not an external mail service. Anything else would have broken the on-prem promise on day one.",
    owner: "PM + Dev",
  },
  {
    id: "guard",
    label: "Guard",
    sub: "allow + blocklist",
    x: 470,
    y: 230,
    ...S,
    zone: "harness",
    icon: "shield",
    what: "During the pilot only whitelisted senders get in. A blocklist for domains used in identity theft, tested on a copy of the database first, alerts IT by email.",
    why: "A quoting robot is an attractive target for phishing. The cheapest place to stop a bad mail is before a model reads it.",
    owner: "Dev",
  },
  {
    id: "queue",
    label: "Queue",
    sub: "durable",
    x: 585,
    y: 230,
    ...S,
    zone: "harness",
    icon: "queue",
    what: "Every request is stored before any processing. If the model box or the pricing API is down, mails wait and run later.",
    why: "When the pricing API went down for days, extraction kept running and 19 requests waited in the queue for it to come back.",
    owner: "Dev",
  },
  {
    id: "extract",
    label: "Extract",
    sub: "LLM tool call",
    x: 700,
    y: 230,
    ...S,
    zone: "harness",
    icon: "brain",
    what: "The model reads the mail and fills one tool call against a strict JSON schema: lanes, postcodes, pieces, weights, dimensions, packaging, dates, with a quote from the mail for every field.",
    why: "The tool call is the product. A field the model drops becomes a question to the customer, so schema fidelity decides which model wins.",
    owner: "Dev",
  },
  {
    id: "validate",
    label: "Validate",
    sub: "code, no model",
    x: 815,
    y: 230,
    ...S,
    zone: "harness",
    icon: "check",
    what: "Deterministic checks in code: the fields each pricing basis needs (pieces, weight, and dimensions, loading metres or a packaging type), a guard for unreadable weights, packaging codes normalised.",
    why: "Code is cheap, exact and testable. Whatever code can settle, the model is not asked.",
    owner: "Dev",
  },
  {
    id: "decide",
    label: "Decide",
    sub: "READY or KLÄRUNG",
    x: 930,
    y: 230,
    ...S,
    zone: "harness",
    icon: "fork",
    what: "Each request ends in one state: ready for pricing, or clarification (KLÄRUNG) with the exact fields that are missing.",
    why: "The rule I set: a silent wrong READY is worse than a loud failure. A wrong price goes out quietly; an extra question costs one email.",
    owner: "PM + Dev",
  },
  {
    id: "pricing",
    label: "Pricing API",
    sub: "in-house tool",
    x: 1095,
    y: 230,
    w: 96,
    h: 74,
    zone: "client",
    icon: "api",
    what: "The harness posts the shipment as JSON. The client's own tool computes the tariff, surcharges and pallet places, creates a quote and returns the price and quote number.",
    why: "Pricing stays where the pricing knowledge lives. The agent never sends a price, a discount or a surcharge: it sends facts.",
    owner: "Client",
  },
  {
    id: "llm",
    label: "Inference router",
    sub: "llama.cpp · on-prem GPUs",
    x: 700,
    y: 482,
    w: 150,
    h: 74,
    zone: "network",
    icon: "server",
    what: "Open-weight models served by llama.cpp on the client's own GPU machines, run by their IT. A production model, a tested fallback, and candidates evaluated at night.",
    why: "No customer mail goes to a cloud model. Speed came from the serving stack and hardware, not from smaller models.",
    owner: "Client",
  },
  {
    id: "eval",
    label: "Eval gate",
    sub: "135 mails",
    x: 850,
    y: 482,
    w: 90,
    h: 74,
    zone: "harness",
    icon: "flask",
    what: "A suite of realistic request mails with expected outcomes and assertions. Every prompt, code or model change must pass it before it reaches production.",
    why: "Numbers decide, not gut feeling. One scorecard row per model, same suite, same temperature.",
    owner: "PM + Dev",
  },
  {
    id: "learn",
    label: "Learning loop",
    sub: "corrections",
    x: 970,
    y: 482,
    w: 90,
    h: 74,
    zone: "harness",
    icon: "loop",
    what: "Built so the pricing side can write corrections into the harness database. Each misread becomes a new test case.",
    why: "The model is never trained on client data. It learns the way software does: through tests it must keep passing.",
    owner: "PM + Dev",
  },
  {
    id: "sales",
    label: "Pricing team",
    sub: "review + send",
    x: 1095,
    y: 482,
    w: 96,
    h: 74,
    zone: "client",
    icon: "people",
    what: "The quote lands in the client's system with the extracted facts attached. A person checks it and sends it.",
    why: "The harness removes retyping, not responsibility. People stay on the decisions only they can make.",
    owner: "Client",
  },
];

export type FlowEdge = { id: string; d: string; label?: string; lx?: number; ly?: number; dashed?: boolean };

// Paths between node borders. Coordinates match flowNodes above.
export const flowEdges: FlowEdge[] = [
  { id: "in", d: "M158 230 H272" },
  { id: "imap", d: "M368 230 H429" },
  { id: "g-q", d: "M511 230 H544" },
  { id: "q-x", d: "M626 230 H659" },
  { id: "x-llm", d: "M700 267 V445 V267", label: "tool call", lx: 712, ly: 360 },
  { id: "x-v", d: "M741 230 H774" },
  { id: "v-d", d: "M856 230 H889" },
  { id: "d-p", d: "M971 230 H1047", label: "JSON", lx: 1009, ly: 220 },
  { id: "p-s", d: "M1095 267 V445", label: "quote no.", lx: 1105, ly: 360 },
  { id: "s-out", d: "M1095 519 V574 H110 V267", label: "a person sends the quote", lx: 600, ly: 567 },
  { id: "d-ask", d: "M930 193 V96 H320 V193", label: "clarifying question", lx: 625, ly: 88 },
  { id: "ask-out", d: "M272 230 H158" },
  { id: "s-l", d: "M1047 482 H1015", dashed: true },
  { id: "l-e", d: "M925 482 H895", dashed: true },
  { id: "e-h", d: "M850 445 V324", dashed: true, label: "deploy only if green", lx: 862, ly: 392 },
];

export type FlowStep = { node: string; edge?: string; caption: string };

export type FlowScenario = { id: string; name: string; summary: string; steps: FlowStep[] };

export const scenarios: FlowScenario[] = [
  {
    id: "ready",
    name: "Complete request",
    summary: "Every field is in the mail. Extraction, checks, price, quote.",
    steps: [
      { node: "shipper", caption: "A shipper asks for a price: 4 pallets, Hamburg to Nuremberg, pickup Thursday." },
      { node: "mail", edge: "in", caption: "The mail arrives in the pilot mailbox on the client's server." },
      { node: "guard", edge: "imap", caption: "Read over IMAP. The sender is allowed and not on the blocklist." },
      { node: "queue", edge: "g-q", caption: "Stored first. From here on nothing can be lost." },
      { node: "extract", edge: "q-x", caption: "The extraction step builds the prompt and the tool schema." },
      { node: "llm", edge: "x-llm", caption: "The on-prem model answers with one structured tool call." },
      { node: "validate", edge: "x-v", caption: "Code checks postcodes, units and weights." },
      { node: "decide", edge: "v-d", caption: "All required fields present and plausible: READY." },
      { node: "pricing", edge: "d-p", caption: "Shipment facts posted as JSON. The client's tool computes the price." },
      { node: "sales", edge: "p-s", caption: "Quote created with its number. The pricing team reviews it." },
      { node: "shipper", edge: "s-out", caption: "A person sends the quote. Retyping time: zero." },
    ],
  },
  {
    id: "clarify",
    name: "Missing data",
    summary: "The pickup date is missing. The harness asks, then merges the answer.",
    steps: [
      { node: "shipper", caption: "A request without a pickup date. The model is tempted to invent one." },
      { node: "mail", edge: "in", caption: "Into the pilot mailbox." },
      { node: "guard", edge: "imap", caption: "Sender checked." },
      { node: "queue", edge: "g-q", caption: "Stored." },
      { node: "extract", edge: "q-x", caption: "Extraction runs." },
      { node: "llm", edge: "x-llm", caption: "The model must quote the mail for every field it fills. There is no quote for a date." },
      { node: "validate", edge: "x-v", caption: "The date field is empty, as it should be." },
      { node: "decide", edge: "v-d", caption: "KLÄRUNG: one field missing. No price is computed." },
      { node: "mail", edge: "d-ask", caption: "One short question listing the missing field goes out from the pilot mailbox." },
      { node: "shipper", edge: "ask-out", caption: "The shipper replies with the date." },
      { node: "mail", edge: "in", caption: "The reply comes back into the same mailbox." },
      { node: "guard", edge: "imap", caption: "Matched to the open request." },
      { node: "queue", edge: "g-q", caption: "Merged into the original request, not treated as a new one." },
      { node: "extract", edge: "q-x", caption: "Extraction runs on the merged thread. A prompt-injection test guards this step." },
      { node: "validate", edge: "x-v", caption: "Now complete." },
      { node: "decide", edge: "v-d", caption: "READY." },
      { node: "pricing", edge: "d-p", caption: "Posted once to the pricing API, with the date the shipper gave." },
      { node: "sales", edge: "p-s", caption: "On the pricing team's desk." },
    ],
  },
  {
    id: "learn",
    name: "Learning loop",
    summary: "A correction becomes a test. The test guards every future change.",
    steps: [
      { node: "sales", caption: "The pricing team corrects a field the model misread." },
      { node: "learn", edge: "s-l", caption: "The correction is written back, with the request ID." },
      { node: "eval", edge: "l-e", caption: "It becomes a test mail with the expected outcome." },
      { node: "decide", edge: "e-h", caption: "The next prompt, code or model change ships only if the whole suite is green." },
    ],
  },
];

// ---------------------------------------------------------------------------
// Model campaign
// ---------------------------------------------------------------------------

export type Verdict = "production" | "candidate" | "bench" | "out";

export type ModelPoint = {
  name: string;
  seconds: number; // p50 per mail
  verdict: Verdict;
  note: string;
};

// Timed runs only. Hardware changed between campaigns, so compare verdicts
// more than seconds.
export const modelPoints: ModelPoint[] = [
  { name: "Qwen 3.5 9B Q4", seconds: 35, verdict: "out", note: "Fast, but normalised an invalid postcode into READY in 2 of 6 tries." },
  { name: "Qwen 3.5 4B Q4", seconds: 20, verdict: "out", note: "Endless loops on ambiguous mails, false READY at higher temperature." },
  { name: "Ternary 27B", seconds: 85, verdict: "bench", note: "Perfect judgement, unstable service-type lane on ~30% of priceable mails." },
  { name: "Qwen 3.5 9B Q6 · old build", seconds: 94, verdict: "production", note: "112/112 at temperature 0.4. The champion, before the rebuild." },
  { name: "Qwen 3.5 9B Q6 · rebuilt", seconds: 43, verdict: "production", note: "Same weights, same GPU. A llama.cpp rebuild halved latency." },
  { name: "Qwen 3.8 9B Q6", seconds: 25, verdict: "candidate", note: "Three full night runs, 3 one-off slips in 405 mails." },
  { name: "Qwen 3.8 Flash Next", seconds: 102, verdict: "candidate", note: "On a new inference engine: 134/135, the one fail expected, no wrong approvals. Two more full runs before production." },
  { name: "Qwen 3.6 fallback", seconds: 120, verdict: "production", note: "Same approvals as production, half the speed. The safety net." },
];

export const outBeforeTiming = [
  { name: "GLM 4.7", why: "no usable German" },
  { name: "Gemma 4 26B", why: "broke the JSON schema in a new way every try" },
  { name: "Qwen 3.5 4B Q6", why: "invented a missing date, even at temperature 0" },
  { name: "Granite 4 small", why: "approved mails with no delivery postcode" },
];

// ---------------------------------------------------------------------------
// Report body
// ---------------------------------------------------------------------------

export const timeline = [
  { date: "Jul 2026", title: "Contract before code", body: "Agenda, API contract draft, GDPR briefing and a runnable mock of the client's pricing API, brought to the first meeting." },
  { date: "Jul 2026", title: "Interface is real", body: "Contract v0.2 agreed. Our JSON runs through their pricing API in about two seconds, with clean errors and warnings." },
  { date: "Jul 2026", title: "Model week", body: "Six candidates, one suite. Champion certified at 112/112. A serving-stack rebuild halves latency." },
  { date: "Sep 2026", title: "Real traffic", body: "Two weeks of real requests. Two thirds need clarification, and no correction reaches the tool. The learning loop starts." },
  { date: "Oct 2026", title: "Router nights", body: "Candidates tested overnight on production hardware, with automatic posting to the pricing API on." },
  { date: "Nov 2026", title: "Hardening", body: "A blocklist against identity-theft domains. The production endpoint moves behind the IT team's model router." },
  { date: "Dec 2026", title: "Resilience, tested for real", body: "The pricing API is down for days. Extraction continues and 19 requests wait in the queue. Production gets a box of its own." },
];

export const findings = [
  {
    title: "Quantisation costs judgement before it costs accuracy",
    body: "Same weights, one quant level down: the 9B Q4 passed a full run and then approved an invalid postcode in 2 of 6 targeted tries. Every lower rung was worse. Upgrading means a bigger model, not a smaller one.",
  },
  {
    title: "Temperature fixed the one failure we could not accept",
    body: "At the server default the champion passed 110 of 112. At 0.4 it passed 112 of 112, and the one overconfident answer disappeared. The tip came from the client's IT lead, by email.",
  },
  {
    title: "Speed lived in the serving stack",
    body: "A week of searching for a faster small model lost to one recompile of llama.cpp: p50 from 94 s to 43 s, same model, same card.",
  },
  {
    title: "The tool worked; the feedback did not",
    body: "Of the first 70 real requests, two thirds went to clarification, and the team made every correction outside the tool. The machine calculated; nothing learned. That is a product problem, not a model problem.",
  },
];

export const roleLog = {
  pm: [
    "Ran the first meeting from a written agenda, an API contract draft and a GDPR briefing, so each topic ended in a decision.",
    "Negotiated the contract field by field: idempotency, error codes, explicit units, and a file-exchange fallback.",
    "Set the acceptance rule: a silent wrong READY is worse than a loud failure. Every model is judged on it.",
    "Set the service level: p95 under 60 s per mail at about 75 mails a day, plus test runs.",
    "Asked for written consent before any analysis left the VM: structured fields and masked snippets only, deleted within 30 days.",
    "Read the first 70 requests as a product signal and moved the roadmap to the learning loop.",
    "Runs the weekly scrum with the client's IT and books test windows around production.",
  ],
  dev: [
    "Built the harness: IMAP intake, durable queue, extraction with a strict tool schema, validators and the status machine.",
    "Built the clarification loop: a drafted question to the shipper and the reply merged back into the request, with a prompt-injection test.",
    "Wrote and grew the eval suite: 112 mails, then 135, with 49 assertions that make a false READY fail loudly.",
    "Added an automatic retry for the rare endless generation loop. It caught one during certification.",
    "Fixed our own logging when it blamed a slow server for our timeout. Honest logs saved hours of the client's time.",
    "Built the sender blocklist and IT alert, tested on a copy of the database first.",
  ],
};

export const nextSteps = [
  "Two more full runs for the newest candidate model before it can replace the production one.",
  "Corrections captured inside the tool, so every misread becomes a test automatically.",
  "Requests that arrive as PDF attachments, the next format the pricing team asked for.",
];

export const stack = [
  "IMAP / SMTP",
  "llama.cpp",
  "Qwen (open weights)",
  "JSON Schema tool calling",
  "REST + API key",
  "Debian VM",
  "Eval suite + scorecard",
  "Claude as pair programmer",
];
