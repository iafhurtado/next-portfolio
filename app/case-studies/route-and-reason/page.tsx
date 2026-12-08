import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow, PageShell } from "@/components/PageShell";
import { HarnessFlow } from "@/components/route-reason/HarnessFlow";
import { ModelScorecard } from "@/components/route-reason/ModelScorecard";
import { findings, nextSteps, reportDate, roleLog, stack, stats, timeline } from "@/lib/route-reason";

export const metadata: Metadata = {
  title: "Lab report: an email-to-quote harness on-prem | Ivan Flores Hurtado",
  description:
    "Route & Reason turns free-text freight requests into priced quotes inside a logistics carrier's own network: open-weight models on its GPUs, its pricing API, and a person who sends every quote.",
  openGraph: {
    title: "Route & Reason: an email-to-quote harness, on-prem",
    description:
      "Free-text freight requests in, priced quotes out. No cloud model, an eval gate on every change, and a person who sends every quote.",
    type: "article",
  },
};

function H2({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2
      className="flex items-baseline gap-4 text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl"
      style={{ fontFamily: "var(--font-syne)" }}
    >
      <span className="font-mono text-sm font-medium text-[var(--accent)]">§{n}</span>
      {children}
    </h2>
  );
}

function Prose({ children }: { children: React.ReactNode }) {
  return <p className="max-w-3xl text-[17px] leading-relaxed text-[var(--muted)]">{children}</p>;
}

const rules = [
  {
    title: "Contract before code",
    body: "The first meeting started from an API contract draft and a runnable mock of the client's pricing API. Field names were theirs; idempotency, error codes and explicit units were mine to argue for.",
  },
  {
    title: "Facts in, prices out",
    body: "The agent sends shipment facts. Tariffs, discounts, diesel surcharge and pallet places are computed by the client's own tool. Pricing knowledge never moves into a prompt.",
  },
  {
    title: "A wrong READY is worse than a loud failure",
    body: "A loop or a crash is seen. A confidently invented date is priced and sent. Every model is judged first on whether it knows when not to price.",
  },
  {
    title: "Code first, model last",
    body: "Whatever can be checked exactly is checked in code. The model reads language and fills a schema, with a quote from the mail for every field.",
  },
  {
    title: "Numbers decide",
    body: "One suite, one temperature, one scorecard row per model. No prompt, code or model change ships unless the whole suite is green.",
  },
  {
    title: "Nothing leaves the network",
    body: "Mail server, harness, models and pricing all run on the client's premises. The one analysis exception was asked for in writing, masked and time-limited.",
  },
];

export default function RouteReasonCaseStudy() {
  return (
    <PageShell wide>
      <article className="space-y-20">
        {/* Header */}
        <header>
          <Link href="/" className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]">
            ← Home
          </Link>
          <div className="mt-8">
            <Eyebrow>Lab report · AI agents · on-prem</Eyebrow>
          </div>
          <h1
            className="mt-4 max-w-4xl text-4xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-5xl"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Route &amp; Reason: from a freight email to a priced quote, without leaving the building
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-[var(--muted)]">
            A European logistics carrier gets freight requests as free-text email. I built the harness
            that reads them, asks when something is missing, and hands clean facts to the carrier&apos;s own pricing
            tool, on open-weight models running on its own GPUs.
          </p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-sm">
            <div>
              <dt className="text-[var(--muted)]">Role</dt>
              <dd className="mt-1 font-medium text-[var(--foreground)]">Product manager and developer</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Period</dt>
              <dd className="mt-1 font-medium text-[var(--foreground)]">July 2026 to present</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Client</dt>
              <dd className="mt-1 font-medium text-[var(--foreground)]">European logistics carrier, Germany</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Status</dt>
              <dd className="mt-1 inline-flex items-center gap-2 font-medium text-[var(--foreground)]">
                <span className="h-2 w-2 rounded-full bg-emerald-500 rr-blink" aria-hidden />
                In production, pilot mailbox
              </dd>
            </div>
          </dl>
        </header>

        {/* Numbers */}
        <section aria-label="Numbers">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] lg:grid-cols-5">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-[var(--muted-bg)] p-5 last:col-span-2 lg:last:col-span-1">
                <p className="text-3xl font-bold text-[var(--foreground)]" style={{ fontFamily: "var(--font-syne)" }}>
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--accent)]">{stat.label}</p>
                <p className="mt-1 text-xs leading-snug text-[var(--muted)]">{stat.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">From the project&apos;s test runs and scorecard, {reportDate}.</p>
        </section>

        {/* Abstract */}
        <section className="space-y-5">
          <H2 n="0">Abstract</H2>
          <div className="max-w-3xl rounded-2xl border-l-2 border-[var(--accent)] bg-[var(--muted-bg)] p-6">
            <p className="text-[17px] leading-relaxed text-[var(--foreground)]">
              Hypothesis: a small open-weight model, on hardware the carrier already owns, can turn messy freight
              emails into inputs its pricing tool accepts, as long as code does everything exact and the model is
              judged on knowing when <em>not</em> to price. Result so far: a production model certified at 112 of 112 on a
              suite that has since grown to 135 mails, a serving-stack rebuild that halved latency, and a pricing API that answers our
              requests in about two seconds. The open problem is not the model. It is getting the pricing
              team&apos;s corrections back into the system.
            </p>
          </div>
        </section>

        {/* Problem */}
        <section className="space-y-5">
          <H2 n="1">Problem</H2>
          <Prose>
            Requests arrive as forwards, one-liners and tables pasted into mail. Weight per piece or in total, German
            number formats, a pickup date that is &ldquo;next week&rdquo; or missing. Someone retypes each one into the
            pricing tool, and asks the customer for what is missing by hand.
          </Prose>
          <Prose>
            Two constraints shaped everything after: customer mail must not leave the carrier&apos;s network, and the
            pricing logic must stay in the tool that already owns it.
          </Prose>
        </section>

        {/* Setup */}
        <section className="space-y-6">
          <H2 n="2">Setup: the client&apos;s environment</H2>
          <Prose>
            The harness sits between the carrier&apos;s mailbox and its pricing API, with the inference router beside
            it. Pick a scenario to send a request through, or select any box.
          </Prose>
          <HarnessFlow />
        </section>

        {/* Method */}
        <section className="space-y-6">
          <H2 n="3">Method: six rules</H2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rules.map((rule, i) => (
              <li
                key={rule.title}
                className="group rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] p-5 transition-colors hover:border-[var(--accent)]"
              >
                <p className="font-mono text-xs text-[var(--accent)]">R{i + 1}</p>
                <h3 className="mt-2 font-semibold text-[var(--foreground)]">{rule.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{rule.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Experiment */}
        <section className="space-y-6">
          <H2 n="4">Experiment: which model, on which box</H2>
          <Prose>
            Every candidate ran the same suite of realistic request mails with expected outcomes, at the same
            temperature, with traps built in: an invalid postcode, a missing date, an ambiguous service type. A model
            had to pass before speed counted at all. Select a dot to read its result.
          </Prose>
          <ModelScorecard />
          <div className="grid gap-4 sm:grid-cols-2">
            {findings.map((finding, i) => (
              <div key={finding.title} className="rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] p-5">
                <p className="font-mono text-xs text-[var(--accent)]">Finding {i + 1}</p>
                <h3 className="mt-2 font-semibold text-[var(--foreground)]">{finding.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{finding.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Observations */}
        <section className="space-y-6">
          <H2 n="5">Observations over time</H2>
          <ol className="relative grid gap-6 border-l border-[var(--border)] pl-6 lg:grid-cols-7 lg:gap-3 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-6">
            {timeline.map((item) => (
              <li key={item.title} className="relative">
                <span
                  className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--background)] lg:-top-[29px] lg:left-0"
                  aria-hidden
                />
                <p className="font-mono text-xs text-[var(--accent)]">{item.date}</p>
                <h3 className="mt-1 text-sm font-semibold text-[var(--foreground)]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Role log */}
        <section className="space-y-6">
          <H2 n="6">Lab notebook: two hats</H2>
          <Prose>
            On a project this size the product manager and the developer are the same person. The work still splits
            cleanly, and both halves were needed to get this far.
          </Prose>
          <div className="grid gap-4 lg:grid-cols-2">
            {(
              [
                ["Product manager", "Decisions, contracts, the client relationship", roleLog.pm, "#f59e0b"],
                ["Developer", "The harness, its tests and its failure modes", roleLog.dev, "#c084fc"],
              ] as const
            ).map(([title, sub, items, color]) => (
              <div key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)] p-6">
                <div className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} aria-hidden />
                  <h3 className="text-lg font-semibold text-[var(--foreground)]">{title}</h3>
                </div>
                <p className="mt-1 text-sm text-[var(--muted)]">{sub}</p>
                <ul className="mt-5 space-y-3">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-[var(--foreground)]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Next */}
        <section className="space-y-6">
          <H2 n="7">Conclusion and next runs</H2>
          <Prose>
            The model question is answered well enough for production; the harness keeps working when parts of the
            client&apos;s stack do not. The next gains are in the loop between people and the system.
          </Prose>
          <ul className="grid gap-4 sm:grid-cols-3">
            {nextSteps.map((step, i) => (
              <li key={step} className="rounded-xl border border-dashed border-[var(--border)] p-5">
                <p className="font-mono text-xs text-[var(--accent)]">Next {i + 1}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">{step}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Stack */}
        <section className="space-y-5">
          <H2 n="8">Materials</H2>
          <ul className="flex flex-wrap gap-2">
            {stack.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-1.5 text-sm text-[var(--foreground)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Close */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)] p-8">
          <h2 className="text-xl font-semibold text-[var(--foreground)]" style={{ fontFamily: "var(--font-syne)" }}>
            Have requests piling up in an inbox?
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[var(--muted)]">
            I am happy to walk through the harness, the scorecard and what I would do differently for your stack.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href="mailto:iafhurtado@gmail.com"
              className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--background)] transition-transform hover:scale-105"
            >
              iafhurtado@gmail.com
            </a>
            <Link
              href="/case-studies/n8n-business-development"
              className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-muted)]"
            >
              See the n8n case study
            </Link>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
