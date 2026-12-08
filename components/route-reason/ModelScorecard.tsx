"use client";

import { useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { modelPoints, outBeforeTiming, type Verdict } from "@/lib/route-reason";

const W = 1000;
const H = 360;
const LEFT = 150;
const RIGHT = 40;
const MAX_S = 130;

const rows: { verdict: Verdict; label: string; color: string }[] = [
  { verdict: "production", label: "Production", color: "#22c55e" },
  { verdict: "candidate", label: "Candidate", color: "#f59e0b" },
  { verdict: "bench", label: "Bench", color: "#38bdf8" },
  { verdict: "out", label: "Out", color: "#f43f5e" },
];

const ROW_H = 72;
const TOP = 40;

const xOf = (s: number) => LEFT + (s / MAX_S) * (W - LEFT - RIGHT);
const yOf = (v: Verdict) => TOP + rows.findIndex((r) => r.verdict === v) * ROW_H + ROW_H / 2;

export function ModelScorecard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const [picked, setPicked] = useState(modelPoints.findIndex((m) => m.name.includes("rebuilt")));
  const shown = modelPoints[picked];
  const visible = inView || reduceMotion;

  const before = modelPoints.find((m) => m.name.includes("old build"))!;
  const after = modelPoints.find((m) => m.name.includes("rebuilt"))!;

  // Alternate labels above and below within a row so neighbours do not collide.
  const seen: Record<string, number> = {};

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0f0f11]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] px-4 py-3 sm:px-5">
        <p className="text-sm font-medium text-[var(--foreground)]">Fig. 2 · Seconds per mail against the verdict</p>
        <p className="text-xs text-[var(--muted)]">p50 per mail · hardware changed between campaigns</p>
      </div>
      <p className="px-4 pt-3 text-xs text-[var(--muted)] lg:hidden">Swipe sideways to see every model.</p>
      <div className="overflow-x-auto overscroll-x-contain">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[720px]" role="img" aria-label="Dot plot of models by seconds per mail and verdict">
          {/* Grid */}
          {[0, 20, 40, 60, 80, 100, 120].map((s) => (
            <g key={s}>
              <line x1={xOf(s)} x2={xOf(s)} y1={TOP - 6} y2={TOP + rows.length * ROW_H} stroke="#27272a" />
              <text x={xOf(s)} y={TOP + rows.length * ROW_H + 18} textAnchor="middle" fontSize="11" fill="#71717a">
                {s}s
              </text>
            </g>
          ))}
          {/* Target line */}
          <line x1={xOf(60)} x2={xOf(60)} y1={TOP - 14} y2={TOP + rows.length * ROW_H} stroke="#f59e0b" strokeDasharray="3 4" strokeOpacity="0.7" />
          <text x={xOf(60) + 6} y={TOP - 18} fontSize="10.5" fill="#fbbf24">
            target: p95 under 60 s per mail
          </text>

          {rows.map((row, i) => (
            <g key={row.verdict}>
              <rect x="0" y={TOP + i * ROW_H} width={W} height={ROW_H} fill={i % 2 ? "transparent" : "rgba(255,255,255,0.015)"} />
              <circle cx="22" cy={TOP + i * ROW_H + ROW_H / 2} r="5" fill={row.color} />
              <text x="36" y={TOP + i * ROW_H + ROW_H / 2 + 4} fontSize="12.5" fontWeight="600" fill="#fafafa">
                {row.label}
              </text>
            </g>
          ))}

          {/* Rebuild arrow */}
          <g opacity={visible ? 1 : 0} style={{ transition: "opacity 600ms 900ms" }}>
            <path
              d={`M${xOf(before.seconds) - 6} ${yOf("production") + 12} Q${(xOf(before.seconds) + xOf(after.seconds)) / 2} ${yOf("production") + 36} ${xOf(after.seconds) + 8} ${yOf("production") + 12}`}
              fill="none"
              stroke="#22c55e"
              strokeWidth="1.6"
              strokeDasharray="400"
              strokeDashoffset={visible ? 0 : 400}
              style={{ transition: "stroke-dashoffset 1200ms 900ms ease-out" }}
              markerEnd="url(#ms-arrow)"
            />
            <text x={(xOf(before.seconds) + xOf(after.seconds)) / 2} y={yOf("production") + 46} textAnchor="middle" fontSize="10.5" fill="#86efac">
              same model, same GPU, llama.cpp rebuilt: −54%
            </text>
          </g>
          <defs>
            <marker id="ms-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0L10 5L0 10z" fill="#22c55e" />
            </marker>
          </defs>

          {modelPoints.map((m, i) => {
            const row = rows.find((r) => r.verdict === m.verdict)!;
            const n = (seen[m.verdict] = (seen[m.verdict] ?? -1) + 1);
            const below = m.verdict === "production" ? false : n % 2 === 1;
            const cx = xOf(m.seconds);
            const cy = yOf(m.verdict);
            const isPicked = i === picked;
            return (
              <g
                key={m.name}
                role="button"
                tabIndex={0}
                aria-label={`${m.name}, ${m.seconds} seconds per mail, ${row.label}`}
                onClick={() => setPicked(i)}
                onMouseEnter={() => setPicked(i)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setPicked(i);
                  }
                }}
                className="cursor-pointer outline-none"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "none" : "translateY(8px)",
                  transition: `opacity 500ms ${150 + i * 90}ms, transform 500ms ${150 + i * 90}ms`,
                }}
              >
                {isPicked && <circle cx={cx} cy={cy} r="16" fill={row.color} opacity="0.18" />}
                <circle cx={cx} cy={cy} r={isPicked ? 8 : 6.5} fill={row.color} stroke="#0f0f11" strokeWidth="2" />
                <text x={cx} y={below ? cy + 24 : cy - 14} textAnchor="middle" fontSize="11" fill={isPicked ? "#fafafa" : "#a1a1aa"}>
                  {m.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="grid gap-4 border-t border-[var(--border)] px-4 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:px-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            {shown.name} · {shown.seconds}s
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">{shown.note}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--muted)]">Out before timing mattered</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {outBeforeTiming.map((m) => (
              <li key={m.name} className="rounded-full border border-rose-500/30 bg-rose-500/5 px-3 py-1 text-xs text-[var(--foreground)]">
                {m.name} <span className="text-[var(--muted)]">· {m.why}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
