"use client";

import { memo } from "react";
import type { LotLayout, ParkingSpace } from "@/lib/types";
import { SPACE_STATUS_LABEL } from "@/lib/labels";

export type ViewStatus = ParkingSpace["status"] | "selected" | "mine";

const FILL: Record<ViewStatus, { fill: string; opacity: number; stroke: string }> = {
  available: { fill: "#16A34A", opacity: 0.28, stroke: "#4ADE80" },
  reserved: { fill: "#F59E0B", opacity: 0.38, stroke: "#FCD34D" },
  occupied: { fill: "#DC2626", opacity: 0.22, stroke: "#F87171" },
  inactive: { fill: "#64748B", opacity: 0.25, stroke: "#64748B" },
  selected: { fill: "#2563EB", opacity: 0.95, stroke: "#93C5FD" },
  mine: { fill: "#2563EB", opacity: 0.7, stroke: "#BFDBFE" },
};

const CAR_COLORS = ["#E2E8F0", "#94A3B8", "#1E3A5F", "#F8FAFC", "#7F1D1D", "#475569", "#0F172A", "#CBD5E1"];

function carColor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return CAR_COLORS[h % CAR_COLORS.length];
}

function Car({ s }: { s: ParkingSpace }) {
  const cw = s.w - 14;
  const ch = s.h - 18;
  const cx = s.x + (s.w - cw) / 2;
  const cy = s.y + (s.h - ch) / 2;
  const color = carColor(s.id);
  // Nose points toward the lane
  const front = s.facing === "down" ? cy + ch - 16 : cy + 6;
  const rear = s.facing === "down" ? cy + 6 : cy + ch - 13;
  return (
    <g aria-hidden pointerEvents="none">
      <rect x={cx + 1} y={cy + 2} width={cw} height={ch} rx={7} fill="#000" opacity={0.35} />
      <rect x={cx} y={cy} width={cw} height={ch} rx={7} fill={color} stroke="#0F172A" strokeOpacity={0.35} />
      <rect x={cx + 4} y={front} width={cw - 8} height={10} rx={3} fill="#0F172A" opacity={0.75} />
      <rect x={cx + 5} y={rear} width={cw - 10} height={7} rx={2} fill="#0F172A" opacity={0.55} />
      <rect x={cx + 4} y={cy + ch / 2 - 7} width={cw - 8} height={14} rx={2} fill="#0F172A" opacity={0.12} />
    </g>
  );
}

function Arrow({ x, y, dir }: { x: number; y: number; dir: "left" | "right" | "up" | "down" }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <path
      d="M-9 -3 H3 V-8 L11 0 L3 8 V3 H-9 Z"
      transform={`translate(${x} ${y}) rotate(${rot})`}
      fill="#F8FAFC"
      opacity={0.35}
    />
  );
}

interface Props {
  layout: LotLayout;
  spaces: ParkingSpace[];
  viewStatus: (s: ParkingSpace) => ViewStatus;
  onSelect: (s: ParkingSpace) => void;
  onlyAvailable: boolean;
}

function LotSvgImpl({ layout, spaces, viewStatus, onSelect, onlyAvailable }: Props) {
  const { width, height } = layout;
  const pad = 26;

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      className="block h-auto w-full select-none"
      role="group"
      aria-label="Raspored parking mesta"
    >
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#64748B" strokeWidth="2" />
        </pattern>
      </defs>

      {/* Curb & asphalt */}
      <rect x={-pad} y={-pad} width={width + pad * 2} height={height + pad * 2} rx={10} fill="#0B1222" />
      <rect x={0} y={0} width={width} height={height} rx={4} fill="#1E293B" />

      {/* Landscaping islands between blocks */}
      {layout.lanes
        .filter((l) => l.flow === "right")
        .slice(1)
        .map((l, i) => (
          <rect key={`island-${i}`} x={l.x + 8} y={l.y - 72 - 18} width={l.w - 16} height={14} rx={7} fill="#1F3A2E" />
        ))}

      {/* Driving lanes */}
      {layout.lanes.map((l, i) => {
        const horizontal = l.w > l.h;
        const arrows: { x: number; y: number }[] = [];
        if (horizontal) for (let ax = l.x + 60; ax < l.x + l.w - 30; ax += 130) arrows.push({ x: ax, y: l.y + l.h / 2 });
        else for (let ay = l.y + 70; ay < l.y + l.h - 40; ay += 140) arrows.push({ x: l.x + l.w / 2, y: ay });
        return (
          <g key={`lane-${i}`} aria-hidden>
            <rect x={l.x} y={l.y} width={l.w} height={l.h} fill="#273449" />
            {horizontal ? (
              <line x1={l.x + 8} x2={l.x + l.w - 8} y1={l.y + l.h / 2} y2={l.y + l.h / 2} stroke="#F8FAFC" strokeOpacity={0.18} strokeWidth={2} strokeDasharray="14 12" />
            ) : (
              <line x1={l.x + l.w / 2} x2={l.x + l.w / 2} y1={l.y + 30} y2={l.y + l.h - 30} stroke="#F8FAFC" strokeOpacity={0.18} strokeWidth={2} strokeDasharray="14 12" />
            )}
            {arrows.map((a, j) => (
              <Arrow key={j} x={a.x} y={a.y} dir={l.flow} />
            ))}
          </g>
        );
      })}

      {/* Entrance / exit */}
      <g aria-label="Ulaz">
        <rect x={layout.entrance.x - 26} y={-pad + 2} width={52} height={pad - 4} rx={3} fill="#16A34A" />
        <text x={layout.entrance.x} y={-pad / 2 + 1} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="11" fontWeight={700} fontFamily="var(--font-mono)">
          ULAZ ↓
        </text>
        <line x1={4} x2={60} y1={1} y2={1} stroke="#4ADE80" strokeWidth={3} strokeDasharray="6 4" />
      </g>
      <g aria-label="Izlaz">
        <rect x={layout.exit.x - 26} y={height + 2} width={52} height={pad - 4} rx={3} fill="#DC2626" />
        <text x={layout.exit.x} y={height + pad / 2 + 1} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="11" fontWeight={700} fontFamily="var(--font-mono)">
          IZLAZ ↓
        </text>
        <line x1={width - 60} x2={width - 4} y1={height - 1} y2={height - 1} stroke="#F87171" strokeWidth={3} strokeDasharray="6 4" />
      </g>

      {/* Row labels */}
      {layout.rowLabels.map((r) => (
        <text key={r.label} x={r.x} y={r.y} textAnchor="middle" dominantBaseline="middle" fill="#F8FAFC" fillOpacity={0.5} fontSize="18" fontWeight={700} fontFamily="var(--font-mono)" aria-hidden>
          {r.label}
        </text>
      ))}

      {/* Spaces */}
      {spaces.map((s) => {
        const vs = viewStatus(s);
        const f = FILL[vs];
        const selectable = vs === "available" || vs === "selected" || vs === "mine";
        const textY = s.facing === "down" ? s.y + s.h - 9 : s.y + 13;
        const strong = vs === "selected" || vs === "mine";
        const dim = onlyAvailable && vs !== "available" && !strong;
        const statusLabel =
          vs === "selected" ? "izabrano" : vs === "mine" ? "vaša rezervacija" : SPACE_STATUS_LABEL[s.status].toLowerCase();
        return (
          <g
            key={s.id}
            className={`sp-space${dim ? " sp-dim" : ""}`}
            data-selectable={selectable}
            role="button"
            tabIndex={selectable ? 0 : -1}
            aria-disabled={!selectable}
            aria-pressed={vs === "selected"}
            aria-label={`Mesto ${s.number}, ${statusLabel}`}
            onClick={() => selectable && onSelect(s)}
            onKeyDown={(e) => {
              if (selectable && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect(s);
              }
            }}
          >
            {/* Painted bay lines: open toward the lane */}
            <path
              d={
                s.facing === "down"
                  ? `M${s.x} ${s.y + s.h} V${s.y} H${s.x + s.w} V${s.y + s.h}`
                  : `M${s.x} ${s.y} V${s.y + s.h} H${s.x + s.w} V${s.y}`
              }
              fill="none"
              stroke="#E2E8F0"
              strokeOpacity={0.75}
              strokeWidth={2}
            />
            <rect
              className="sp-fill sp-hit"
              x={s.x + 3}
              y={s.y + 3}
              width={s.w - 6}
              height={s.h - 6}
              rx={3}
              fill={vs === "inactive" ? "url(#hatch)" : f.fill}
              fillOpacity={vs === "inactive" ? 1 : f.opacity}
              stroke={f.stroke}
              strokeOpacity={strong ? 1 : 0.55}
              strokeWidth={strong ? 2 : 1}
            />
            {s.status === "occupied" && <Car s={s} />}
            {vs === "reserved" && (
              <g aria-hidden pointerEvents="none" transform={`translate(${s.x + s.w / 2} ${s.y + s.h / 2})`}>
                <circle r={9} fill="#F59E0B" />
                <path d="M0 -4.5 V0 L3 2" stroke="#0F172A" strokeWidth={1.8} fill="none" strokeLinecap="round" />
              </g>
            )}
            {vs === "mine" && (
              <g aria-hidden pointerEvents="none" transform={`translate(${s.x + s.w / 2} ${s.y + s.h / 2})`}>
                <circle r={10} fill="#fff" />
                <path d="M-4.5 0 L-1.2 3.4 L4.8 -3.4" stroke="#2563EB" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {s.tags?.includes("accessible") && s.status !== "occupied" && vs !== "selected" && (
              <g aria-hidden pointerEvents="none">
                <rect x={s.x + s.w / 2 - 12} y={s.y + s.h / 2 - 7} width={24} height={14} rx={2} fill="#1D4ED8" />
                <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 0.5} textAnchor="middle" dominantBaseline="middle" fontSize="8" fontWeight={700} fontFamily="var(--font-mono)" fill="#fff">OSI</text>
              </g>
            )}
            {s.tags?.includes("ev") && s.status !== "occupied" && vs !== "selected" && vs !== "reserved" && (
              <path aria-hidden pointerEvents="none" d={`M${s.x + s.w / 2 + 2} ${s.y + s.h / 2 - 9} l-7 10 h5 l-2 8 l7 -10 h-5 z`} fill="#86EFAC" />
            )}
            <text
              x={s.x + s.w / 2}
              y={textY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight={600}
              fontFamily="var(--font-mono)"
              fill={strong ? "#fff" : "#E2E8F0"}
              fillOpacity={strong ? 1 : 0.85}
              pointerEvents="none"
            >
              {s.number}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const LotSvg = memo(LotSvgImpl);
