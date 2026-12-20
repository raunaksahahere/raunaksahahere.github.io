"use client";

import { useId, useRef, useState, useEffect } from "react";

type Day = { date: string; count: number };

const W = 1000, H = 300, L = 60, R = 30, T = 60, B = 50;
const YELLOW = "#FFD400";
const mono = "ui-monospace,Menlo,Consolas,monospace";
const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });

/**
 * The profile README's contribution graph (dark card, yellow smooth area, dots,
 * dashed grid), drawn from the live public-events data. React re-renders it
 * only when the series actually changes; a changed point glides to its new
 * height and the line redraws, the way the old bar chart updated.
 */
export function EventAreaChart({ days }: { days: Day[] }) {
  const gid = useId().replace(/:/g, "");
  const prev = useRef<string>("");
  const [pulse, setPulse] = useState(0);
  const sig = days.map((d) => d.count).join(",");

  useEffect(() => {
    if (prev.current && prev.current !== sig) setPulse((n) => n + 1);
    prev.current = sig;
  }, [sig]);

  const total = days.reduce((s, d) => s + d.count, 0);
  const mx = Math.ceil(Math.max(...days.map((d) => d.count), 4) / 4) * 4;
  const X = (i: number) => L + ((W - L - R) * i) / Math.max(days.length - 1, 1);
  const Y = (c: number) => T + (H - T - B) * (1 - c / mx);
  const pts = days.map((d, i) => [X(i), Y(d.count)] as const);

  let line = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    line += ` C${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  const last = pts[pts.length - 1], first = pts[0];
  const area = `${line} L${last[0].toFixed(1)},${H - B} L${first[0].toFixed(1)},${H - B} Z`;
  const glide = { transition: "d .7s cubic-bezier(.2,.7,.2,1), cy .7s cubic-bezier(.2,.7,.2,1)" } as const;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={`Public GitHub events per day, last ${days.length} days, ${total} in total`}
    >
      <defs>
        <linearGradient id={`${gid}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={YELLOW} stopOpacity=".5" />
          <stop offset="1" stopColor={YELLOW} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="4" fill="#0D1117" stroke={YELLOW} strokeWidth="2" />
      <text x={W / 2} y="34" fill="#fff" fontSize="16" fontWeight="700" fontFamily={mono} textAnchor="middle">
        {`Public events · last ${days.length} days · ${total} total`}
      </text>
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (mx * k) / 4, y = Y(v);
        return (
          <g key={k}>
            <line x1={L} x2={W - R} y1={y} y2={y} stroke={YELLOW} strokeOpacity=".18" strokeDasharray="3 5" />
            <text x={L - 12} y={y + 4} fill="#fff" fontSize="12" fontFamily={mono} textAnchor="end">{Math.round(v)}</text>
          </g>
        );
      })}
      {days.map((d, i) =>
        i % 5 === 0 ? (
          <text key={d.date} x={X(i)} y={H - B + 22} fill="#fff" fontSize="12" fontFamily={mono} textAnchor="middle">
            {fmt.format(new Date(d.date))}
          </text>
        ) : null,
      )}
      <path d={area} fill={`url(#${gid}a)`} style={glide} />
      <path
        key={pulse}
        d={line}
        fill="none"
        stroke={YELLOW}
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        className="event-line"
        style={glide}
      />
      {pts.map(([x, y], i) => (
        <circle key={days[i].date} cx={x} cy={y} r="3.5" fill="#fff" style={glide}>
          <title>{`${days[i].count} public event${days[i].count === 1 ? "" : "s"} on ${days[i].date}`}</title>
        </circle>
      ))}
    </svg>
  );
}
