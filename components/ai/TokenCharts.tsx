"use client";

import { useMemo, useState } from "react";
import { AI_CHART_COLORS, AI_USAGE_COPY } from "@/constants/ai";
import type { AiUsageByProvider, AiUsageByUser } from "@/types/ai";

interface TokenChartsProps {
  byUser: AiUsageByUser[];
  byProvider: AiUsageByProvider[];
}

interface DonutSlice {
  id: string;
  label: string;
  value: number;
  percentage: number;
  offset: number;
  color: string;
}

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(value);
}

export function TokenCharts({ byUser, byProvider }: TokenChartsProps) {
  const [donutMode, setDonutMode] = useState<"user" | "provider">("user");
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const [hoveredBarUserId, setHoveredBarUserId] = useState<string | null>(null);

  const donutData = useMemo(() => {
    const raw =
      donutMode === "user"
        ? byUser.map((item) => ({
            id: item.userId,
            label: item.userName || item.userEmail,
            value: item.totalTokens,
          }))
        : byProvider.map((item) => ({
            id: item.providerId,
            label: item.providerName,
            value: item.totalTokens,
          }));

    const filtered = raw.filter((item) => item.value > 0);
    const total = filtered.reduce((acc, item) => acc + item.value, 0);

    const slices: DonutSlice[] = filtered.reduce<DonutSlice[]>(
      (acc, item, idx) => {
        const percentage = total > 0 ? (item.value / total) * 100 : 0;
        const prev = acc[acc.length - 1];
        const offset = prev ? prev.offset + prev.percentage : 0;
        acc.push({
          ...item,
          percentage,
          offset,
          color: AI_CHART_COLORS[idx % AI_CHART_COLORS.length],
        });
        return acc;
      },
      []
    );

    return { total, slices };
  }, [byUser, byProvider, donutMode]);

  const activeSlice =
    donutData.slices.find((s) => s.id === hoveredSliceId) ?? null;

  const topBarUsers = useMemo(() => byUser.slice(0, 8), [byUser]);
  const maxBarTokens = useMemo(
    () =>
      Math.max(
        1,
        ...topBarUsers.map((u) => Math.max(u.promptTokens, u.completionTokens))
      ),
    [topBarUsers]
  );

  const hoveredBarUser =
    topBarUsers.find((u) => u.userId === hoveredBarUserId) ?? null;

  // SVG Donut geometry (radius = 15.915494309 => circumference = 100)
  const radius = 15.915494309;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Donut Chart */}
      <div className="rounded-2xl border border-white/10 bg-[#14141d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#f4f4f8]">
            {AI_USAGE_COPY.chartDonutTitle}
          </h4>
          <div className="inline-flex rounded-lg border border-white/10 bg-[#0b0b12] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setDonutMode("user");
                setHoveredSliceId(null);
              }}
              className={
                donutMode === "user"
                  ? "rounded-md bg-[#b8ff1f] px-2.5 py-1 font-bold text-[#0b0b12]"
                  : "rounded-md px-2.5 py-1 text-[#b4b4c4] hover:text-[#f4f4f8]"
              }
            >
              {AI_USAGE_COPY.chartByUser}
            </button>
            <button
              type="button"
              onClick={() => {
                setDonutMode("provider");
                setHoveredSliceId(null);
              }}
              className={
                donutMode === "provider"
                  ? "rounded-md bg-[#b8ff1f] px-2.5 py-1 font-bold text-[#0b0b12]"
                  : "rounded-md px-2.5 py-1 text-[#b4b4c4] hover:text-[#f4f4f8]"
              }
            >
              {AI_USAGE_COPY.chartByProvider}
            </button>
          </div>
        </div>

        {donutData.slices.length === 0 ? (
          <p className="py-12 text-center text-xs text-[#b4b4c4]">
            Sin datos de consumo para graficar.
          </p>
        ) : (
          <div className="mt-4 grid items-center gap-5 sm:grid-cols-[190px_minmax(0,1fr)]">
            <div className="relative mx-auto h-44 w-44">
              <svg
                viewBox="0 0 42 42"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label="Gráfico donut de distribución de tokens"
              >
                <circle
                  cx="21"
                  cy="21"
                  r={radius}
                  fill="transparent"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="5.2"
                />
                {donutData.slices.map((slice) => {
                  const strokeDasharray = `${slice.percentage} ${100 - slice.percentage}`;
                  const strokeDashoffset = -slice.offset;
                  const isHovered = hoveredSliceId === slice.id;

                  return (
                    <circle
                      key={slice.id}
                      cx="21"
                      cy="21"
                      r={radius}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth={isHovered ? "6.2" : "5.2"}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setHoveredSliceId(slice.id)}
                      onMouseLeave={() => setHoveredSliceId(null)}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                <span className="text-[10px] uppercase tracking-wider text-[#b4b4c4]">
                  {activeSlice ? activeSlice.label : "Total"}
                </span>
                <span className="mt-0.5 text-base font-extrabold tabular-nums text-[#f4f4f8]">
                  {formatCompactNumber(
                    activeSlice ? activeSlice.value : donutData.total
                  )}
                </span>
                {activeSlice && (
                  <span className="text-[11px] font-semibold text-[#b8ff1f]">
                    {activeSlice.percentage.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>

            <ul className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
              {donutData.slices.map((slice) => {
                const isHovered = hoveredSliceId === slice.id;
                return (
                  <li
                    key={slice.id}
                    onMouseEnter={() => setHoveredSliceId(slice.id)}
                    onMouseLeave={() => setHoveredSliceId(null)}
                    className={
                      isHovered
                        ? "flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-[#f4f4f8]"
                        : "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[#b4b4c4] transition hover:bg-white/5"
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate font-medium text-[#f4f4f8]">
                        {slice.label}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {slice.value.toLocaleString("es-AR")} (
                      {slice.percentage.toFixed(1)}%)
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Bar Chart */}
      <div className="rounded-2xl border border-white/10 bg-[#14141d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#f4f4f8]">
            {AI_USAGE_COPY.chartBarsTitle}
          </h4>
          <div className="flex items-center gap-3 text-[11px] text-[#b4b4c4]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#b8ff1f]" />
              Entrada
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#7c6eff]" />
              Salida
            </span>
          </div>
        </div>

        {topBarUsers.length === 0 ? (
          <p className="py-12 text-center text-xs text-[#b4b4c4]">
            Sin datos de ranking por usuario.
          </p>
        ) : (
          <div className="mt-4">
            <svg
              viewBox="0 0 460 215"
              className="h-52 w-full"
              role="img"
              aria-label="Gráfico de barras comparando tokens de entrada y salida por usuario"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 175 - ratio * 150;
                const val = Math.round(maxBarTokens * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1="44"
                      y1={y}
                      x2="450"
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="38"
                      y={y + 3}
                      textAnchor="end"
                      fill="#b4b4c4"
                      fontSize="9"
                    >
                      {formatCompactNumber(val)}
                    </text>
                  </g>
                );
              })}

              {topBarUsers.map((user, idx) => {
                const slotWidth = 406 / topBarUsers.length;
                const centerX = 44 + slotWidth * idx + slotWidth / 2;
                const barWidth = Math.min(18, Math.max(8, slotWidth * 0.28));
                const promptH = (user.promptTokens / maxBarTokens) * 150;
                const compH = (user.completionTokens / maxBarTokens) * 150;
                const label = (user.userName || user.userEmail).slice(0, 10);

                return (
                  <g
                    key={user.userId}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredBarUserId(user.userId)}
                    onMouseLeave={() => setHoveredBarUserId(null)}
                  >
                    <rect
                      x={centerX - barWidth - 1.5}
                      y={175 - promptH}
                      width={barWidth}
                      height={Math.max(2, promptH)}
                      rx="2"
                      fill="#b8ff1f"
                      opacity={
                        hoveredBarUserId && hoveredBarUserId !== user.userId
                          ? 0.45
                          : 1
                      }
                    />
                    <rect
                      x={centerX + 1.5}
                      y={175 - compH}
                      width={barWidth}
                      height={Math.max(2, compH)}
                      rx="2"
                      fill="#7c6eff"
                      opacity={
                        hoveredBarUserId && hoveredBarUserId !== user.userId
                          ? 0.45
                          : 1
                      }
                    />
                    <text
                      x={centerX}
                      y="194"
                      textAnchor="middle"
                      fill="#b4b4c4"
                      fontSize="9"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-1 flex min-h-[20px] items-center justify-between text-xs text-[#b4b4c4]">
              {hoveredBarUser ? (
                <span>
                  <strong className="text-[#f4f4f8]">
                    {hoveredBarUser.userName || hoveredBarUser.userEmail}
                  </strong>
                  : {hoveredBarUser.promptTokens.toLocaleString("es-AR")} entrada
                  {" · "}
                  {hoveredBarUser.completionTokens.toLocaleString("es-AR")}{" "}
                  salida
                </span>
              ) : (
                <span>Pasá el cursor sobre una barra para ver el detalle.</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
