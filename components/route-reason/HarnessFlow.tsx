"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import {
  flowEdges,
  flowNodes,
  scenarios,
  type FlowNode,
  type FlowZone,
} from "@/lib/route-reason";

const VIEW_W = 1200;
const VIEW_H = 630;
const STEP_MS = 1150;
const PACKET_S = 0.95;

const zoneColor: Record<FlowZone, string> = {
  outside: "#a1a1aa",
  network: "#a3e635",
  harness: "#c084fc",
  client: "#38bdf8",
};

const ownerStyle: Record<FlowNode["owner"], string> = {
  PM: "border-amber-500/40 text-amber-300",
  Dev: "border-violet-400/40 text-violet-300",
  "PM + Dev": "border-amber-500/40 text-amber-200",
  Client: "border-sky-400/40 text-sky-300",
};

const nodeById = Object.fromEntries(flowNodes.map((n) => [n.id, n]));
const edgeById = Object.fromEntries(flowEdges.map((e) => [e.id, e]));
const mainLine = ["in", "imap", "g-q", "q-x", "x-v", "v-d", "d-p", "p-s"];

function Icon({ name, color }: { name: FlowNode["icon"]; color: string }) {
  const p = {
    fill: "none",
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "mail":
      return (
        <g {...p}>
          <rect x="-11" y="-8" width="22" height="16" rx="2.5" />
          <path d="M-11 -6l11 8 11-8" />
        </g>
      );
    case "server":
      return (
        <g {...p}>
          <rect x="-11" y="-10" width="22" height="8" rx="2" />
          <rect x="-11" y="2" width="22" height="8" rx="2" />
          <path d="M-6 -6h1M-6 6h1" />
        </g>
      );
    case "shield":
      return (
        <g {...p}>
          <path d="M0 -11l9 4v6c0 6-4 9-9 11-5-2-9-5-9-11v-6z" />
          <path d="M-4 0l3 3 5-6" />
        </g>
      );
    case "queue":
      return (
        <g {...p}>
          <rect x="-11" y="-9" width="6" height="18" rx="1.5" />
          <rect x="-3" y="-9" width="6" height="18" rx="1.5" />
          <rect x="5" y="-9" width="6" height="18" rx="1.5" />
        </g>
      );
    case "brain":
      return (
        <g {...p}>
          <rect x="-10" y="-8" width="20" height="16" rx="4" />
          <path d="M0 -8v-4M-4 -1v3M4 -1v3" />
          <circle cx="0" cy="-12.5" r="1.4" />
        </g>
      );
    case "check":
      return (
        <g {...p}>
          <path d="M-8 -9h16M-8 -3h10M-8 3h7" />
          <path d="M2 6l3 3 6-7" />
        </g>
      );
    case "fork":
      return (
        <g {...p}>
          <path d="M-11 0h7M-4 0l7-8h8M-4 0l7 8h8" />
          <circle cx="-11" cy="0" r="1.6" />
        </g>
      );
    case "api":
      return (
        <g {...p}>
          <path d="M-5 -9c-4 0-4 3-4 5s0 4-3 4c3 0 3 2 3 4s0 5 4 5" />
          <path d="M5 -9c4 0 4 3 4 5s0 4 3 4c-3 0-3 2-3 4s0 5-4 5" />
          <path d="M-2 4l4-8" />
        </g>
      );
    case "people":
      return (
        <g {...p}>
          <circle cx="-5" cy="-5" r="4" />
          <circle cx="6" cy="-4" r="3.2" />
          <path d="M-13 9c0-5 4-7 8-7s8 2 8 7M5 2c4 0 7 2 7 6" />
        </g>
      );
    case "loop":
      return (
        <g {...p}>
          <path d="M-9 -2a9 9 0 0 1 16-5M9 2a9 9 0 0 1-16 5" />
          <path d="M7 -12v5h-5M-7 12v-5h5" />
        </g>
      );
    case "flask":
      return (
        <g {...p}>
          <path d="M-4 -11h8M-3 -11v7l-8 13h22L3 -4v-7" />
          <path d="M-6 4h12" />
        </g>
      );
  }
}

type Status = "idle" | "active" | "done";

export function HarnessFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduceMotion = useReducedMotion();
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoPlayed = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);

  const scenario = scenarios.find((s) => s.id === scenarioId)!;
  const total = scenario.steps.length;

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  const play = useCallback(
    (id: string) => {
      stop();
      setSelected(null);
      setScenarioId(id);
      const length = scenarios.find((s) => s.id === id)!.steps.length;
      if (reduceMotion) {
        setStep(length - 1);
        setRunning(false);
        return;
      }
      setRunning(true);
      setStep(0);
      timer.current = setInterval(() => {
        setStep((current) => {
          const next = current + 1;
          if (next >= length) {
            stop();
            setRunning(false);
            return length - 1;
          }
          return next;
        });
      }, STEP_MS);
    },
    [reduceMotion, stop],
  );

  useEffect(() => {
    if (!inView || autoPlayed.current) return;
    const start = setTimeout(() => {
      autoPlayed.current = true;
      play(scenarios[0].id);
    }, 400);
    return () => clearTimeout(start);
  }, [inView, play]);

  useEffect(() => stop, [stop]);

  // On narrow screens the diagram scrolls sideways: keep the running step in view.
  useEffect(() => {
    const box = scroller.current;
    const node = step >= 0 ? nodeById[scenarios.find((s) => s.id === scenarioId)!.steps[step].node] : null;
    if (!box || !node || box.scrollWidth <= box.clientWidth) return;
    const centre = (node.x / VIEW_W) * box.scrollWidth;
    box.scrollTo({ left: centre - box.clientWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }, [step, scenarioId, reduceMotion]);

  const current = step >= 0 ? scenario.steps[step] : null;
  const visitedNodes = new Set(step >= 0 ? scenario.steps.slice(0, step + 1).map((s) => s.node) : []);
  const visitedEdges = new Set(
    step >= 0 ? scenario.steps.slice(0, step + 1).flatMap((s) => (s.edge ? [s.edge] : [])) : [],
  );

  const statusOf = (id: string): Status => {
    if (current?.node === id && running) return "active";
    if (visitedNodes.has(id)) return "done";
    return "idle";
  };

  const shown = nodeById[selected ?? current?.node ?? "extract"];
  const finished = step === total - 1 && !running;
  const ambient = !running && !reduceMotion;

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0f0f11]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--foreground)]">
            Route &amp; Reason
            <span className="ml-2 rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-normal text-[var(--muted)]">
              inside the client&apos;s network
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]" aria-live="polite">
            {current
              ? `${scenario.name} · step ${step + 1} of ${total}${finished ? " · done" : ""}`
              : "Pick a scenario to send a request through the system."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Scenarios">
          {scenarios.map((s) => {
            const active = s.id === scenarioId && step >= 0;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => play(s.id)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[var(--accent)] text-[var(--background)]"
                    : "border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent)]"
                }`}
              >
                <svg width="8" height="10" viewBox="0 0 10 12" aria-hidden>
                  <path d="M0 0l10 6-10 6z" fill="currentColor" />
                </svg>
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      <p className="px-4 pt-3 text-xs text-[var(--muted)] lg:hidden">
        The view follows the request. Swipe sideways to explore the whole system.
      </p>
      <div ref={scroller} className="overflow-x-auto overscroll-x-contain">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full min-w-[940px]"
          role="group"
          aria-label="Architecture of the Route and Reason harness inside the client's network. Select a component to read what it does."
        >
          <defs>
            <pattern id="rr-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="rgba(255,255,255,0.06)" />
            </pattern>
            <radialGradient id="rr-packet">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rr-harness-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0.02" />
            </linearGradient>
            <marker id="rr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="#52525b" />
            </marker>
          </defs>
          <rect width={VIEW_W} height={VIEW_H} fill="url(#rr-dots)" />

          {/* Zones */}
          <g>
            <rect x="34" y="150" width="152" height="170" rx="16" fill="rgba(161,161,170,0.04)" stroke="#3f3f46" strokeDasharray="4 5" />
            <text x="110" y="140" textAnchor="middle" fontSize="11" letterSpacing="1.5" fill="#a1a1aa">
              INTERNET
            </text>

            <rect x="232" y="40" width="954" height="576" rx="22" fill="rgba(163,230,53,0.025)" stroke="#a3e635" strokeOpacity="0.45" strokeDasharray="6 6" />
            <g transform="translate(252 66)">
              <rect x="-8" y="-15" width="318" height="22" rx="11" fill="#0f0f11" />
              <circle cx="2" cy="-4" r="4" fill="#a3e635" className="rr-blink" />
              <text x="14" y="0" fontSize="11.5" fontWeight="600" letterSpacing="1.2" fill="#d9f99d">
                CLIENT NETWORK · ON-PREM · NO CLOUD MODEL
              </text>
            </g>

            <rect x="414" y="146" width="572" height="178" rx="18" fill="url(#rr-harness-fill)" stroke="#c084fc" strokeOpacity="0.55" />
            <text x="430" y="166" fontSize="11" fontWeight="600" letterSpacing="1.2" fill="#e9d5ff">
              ROUTE &amp; REASON HARNESS · VM
            </text>
            <text x="974" y="316" textAnchor="end" fontSize="10.5" fill="#a78bfa">
              built and run by me
            </text>
          </g>

          {/* Edges */}
          {flowEdges.map((edge) => {
            const lit = visitedEdges.has(edge.id);
            const isActive = current?.edge === edge.id && running;
            return (
              <g key={edge.id}>
                <path
                  d={edge.d}
                  fill="none"
                  stroke={lit ? "#22c55e" : edge.dashed ? "#52525b" : "#3f3f46"}
                  strokeOpacity={lit ? 0.9 : 1}
                  strokeWidth={lit ? 2.2 : 1.8}
                  strokeDasharray={edge.dashed && !lit ? "4 5" : undefined}
                  markerEnd={edge.id === "x-llm" ? undefined : "url(#rr-arrow)"}
                />
                {ambient && mainLine.includes(edge.id) && (
                  <path d={edge.d} fill="none" stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="2" className="rr-flow" />
                )}
                {isActive && (
                  <path d={edge.d} fill="none" stroke="#f59e0b" strokeWidth="2.4" className="rr-flow-strong" />
                )}
                {edge.label && (
                  <g>
                    <rect
                      x={(edge.lx ?? 0) - edge.label.length * 3.1 - 7}
                      y={(edge.ly ?? 0) - 12}
                      width={edge.label.length * 6.2 + 14}
                      height="18"
                      rx="9"
                      fill="#0f0f11"
                      stroke={lit ? "#166534" : "#27272a"}
                    />
                    <text x={edge.lx} y={(edge.ly ?? 0) + 1} textAnchor="middle" fontSize="10.5" fill={lit ? "#86efac" : "#a1a1aa"}>
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Ambient packets on the main line when idle */}
          {ambient &&
            [0, 1.6, 3.2].map((delay) => (
              <circle key={delay} r="4" fill="url(#rr-packet)">
                <animateMotion
                  dur="4.8s"
                  begin={`${delay}s`}
                  repeatCount="indefinite"
                  path="M166 230 H1039"
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="linear"
                />
              </circle>
            ))}

          {/* Nodes */}
          {flowNodes.map((node) => {
            const status = statusOf(node.id);
            const color = zoneColor[node.zone];
            const isSelected = shown?.id === node.id;
            const x = node.x - node.w / 2;
            const y = node.y - node.h / 2;
            const stage = node.zone === "harness" && node.y < 300;
            const stroke =
              status === "active" ? "#f59e0b" : status === "done" ? "#22c55e" : isSelected ? "#e4e4e7" : `${color}88`;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}: ${node.what}`}
                aria-pressed={selected === node.id}
                onClick={() => setSelected(node.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(node.id);
                  }
                }}
                className="rr-node cursor-pointer outline-none"
              >
                {status === "active" && (
                  <rect
                    x={x - 6}
                    y={y - 6}
                    width={node.w + 12}
                    height={node.h + 12}
                    rx="18"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="5"
                    className="canvas-node-pulse"
                  />
                )}
                <rect x={x} y={y} width={node.w} height={node.h} rx="14" fill="#1a1a1e" stroke={stroke} strokeWidth={status === "idle" && !isSelected ? 1.4 : 2.2} />
                <rect x={x} y={y} width={node.w} height="3" rx="1.5" fill={color} opacity="0.75" />
                <g transform={`translate(${node.x} ${node.y - 12})`}>
                  <Icon name={node.icon} color={status === "active" ? "#fbbf24" : color} />
                </g>
                <text x={node.x} y={node.y + 18} textAnchor="middle" fontSize="12" fontWeight="600" fill="#fafafa">
                  {node.label}
                </text>
                {stage ? (
                  <g>
                    <rect
                      x={node.x - node.sub.length * 2.9 - 6}
                      y={y + node.h + 6}
                      width={node.sub.length * 5.8 + 12}
                      height="17"
                      rx="8.5"
                      fill="#141417"
                    />
                    <text x={node.x} y={y + node.h + 18} textAnchor="middle" fontSize="10.5" fill="#a1a1aa">
                      {node.sub}
                    </text>
                  </g>
                ) : (
                  <text x={node.x} y={node.y + 31} textAnchor="middle" fontSize="10" fill="#a1a1aa">
                    {node.sub}
                  </text>
                )}
                {status === "done" && (
                  <g transform={`translate(${x + node.w - 3} ${y + 3})`}>
                    <circle r="8" fill="#16a34a" stroke="#0f0f11" strokeWidth="2" />
                    <path d="M-3.5 0l2.5 2.5 4.5-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}
              </g>
            );
          })}

          {/* Moving packet for the current step */}
          {current?.edge && running && (
            <g key={`${scenarioId}-${step}`}>
              <circle r="11" fill="url(#rr-packet)">
                <animateMotion dur={`${PACKET_S}s`} fill="freeze" path={edgeById[current.edge].d} />
              </circle>
              <circle r="3.2" fill="#fffbeb">
                <animateMotion dur={`${PACKET_S}s`} fill="freeze" path={edgeById[current.edge].d} />
              </circle>
            </g>
          )}

          {/* Legend */}
          <g transform="translate(262 602)" fontSize="10.5" fill="#a1a1aa">
            {(
              [
                ["harness", "my harness"],
                ["client", "client systems"],
                ["network", "client infrastructure"],
                ["outside", "outside"],
              ] as [FlowZone, string][]
            ).map(([zone, label], i) => (
              <g key={zone} transform={`translate(${i * 150} 0)`}>
                <rect x="0" y="-8" width="10" height="10" rx="2.5" fill={zoneColor[zone]} opacity="0.85" />
                <text x="16" y="1">
                  {label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Step caption */}
      <div className="border-t border-[var(--border)] bg-[#131316] px-4 py-3 sm:px-5">
        <p className="text-sm leading-relaxed text-[var(--foreground)]">
          <span className="mr-2 font-mono text-xs text-[var(--accent)]">
            {current ? String(step + 1).padStart(2, "0") : "--"}
          </span>
          {current ? current.caption : scenario.summary}
        </p>
      </div>

      {/* Detail panel */}
      <div className="grid gap-4 border-t border-[var(--border)] px-4 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:px-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: zoneColor[shown.zone] }}>
              {shown.label} · {shown.sub}
            </p>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${ownerStyle[shown.owner]}`}>
              {shown.owner === "Client" ? "client-owned" : `my role: ${shown.owner}`}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">{shown.what}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--muted)]">Why it is built this way</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{shown.why}</p>
        </div>
      </div>
      <p className="border-t border-[var(--border)] px-4 py-3 text-xs leading-relaxed text-[var(--muted)] sm:px-5">
        Illustrative requests; the components, states and rules are the real ones. Client name, hosts and endpoints
        removed. Select any box to read what it does.
      </p>
    </div>
  );
}
