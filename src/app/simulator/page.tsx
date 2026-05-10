"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

interface GoalItem {
  key: string;
  label: string;
  emoji: string;
  unit: string;
  color: string;
  max: number;
  step: number;
}

const goalItems: GoalItem[] = [
  { key: "tip", label: "チップ", emoji: "💰", unit: "円", color: "#FBBF24", max: 100000, step: 1000 },
  { key: "pvt", label: "プライベート", emoji: "🔒", unit: "円", color: "#A855F7", max: 80000, step: 1000 },
  { key: "fan", label: "ファンクラブ", emoji: "👑", unit: "円", color: "#34D399", max: 50000, step: 500 },
  { key: "hours", label: "配信時間", emoji: "⏱️", unit: "時間", color: "#38BDF8", max: 40, step: 1 },
  { key: "followers", label: "新規フォロワー", emoji: "✨", unit: "人", color: "#F472B6", max: 200, step: 5 },
  { key: "days", label: "配信日数", emoji: "📅", unit: "日", color: "#FB923C", max: 7, step: 1 },
];

const defaultGoals: Record<string, number> = {
  tip: 15000,
  pvt: 10000,
  fan: 5000,
  hours: 15,
  followers: 20,
  days: 4,
};

const defaultAvg: Record<string, number> = {
  tip: 10000,
  pvt: 7000,
  fan: 3000,
  hours: 12,
  followers: 12,
  days: 3,
};

function formatValue(value: number, unit: string): string {
  if (unit === "円") {
    if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
    return value.toLocaleString();
  }
  return value.toString();
}

function getDunaComment(goalTotal: number, avgTotal: number): string {
  const ratio = avgTotal > 0 ? goalTotal / avgTotal : 1;
  if (ratio <= 1.0) return "現状維持もアリだけど、少し上を目指してみない？伸びしろあるよ！";
  if (ratio <= 1.3) return "いい目標設定！今の実力＋αで十分届く範囲。意識するだけで変わる！";
  if (ratio <= 1.6) return "攻めてるね！プライベートの回数を1日1回増やすだけで届くライン。";
  if (ratio <= 2.0) return "チャレンジ目標！配信時間を少し伸ばして、ゴール企画を毎回やれば見えてくる！";
  return "かなり高い目標だけど、やり方次第で不可能じゃない。まず1項目ずつクリアしていこう！";
}

export default function SimulatorPage() {
  const [goals, setGoals] = useState<Record<string, number>>(defaultGoals);
  const [avg, setAvg] = useState<Record<string, number>>(defaultAvg);
  const [editMode, setEditMode] = useState<"goal" | "avg">("goal");

  const updateValue = (key: string, value: number) => {
    if (editMode === "goal") {
      setGoals((prev) => ({ ...prev, [key]: value }));
    } else {
      setAvg((prev) => ({ ...prev, [key]: value }));
    }
  };

  const revenueGoal = useMemo(() => goals.tip + goals.pvt + goals.fan, [goals]);
  const revenueAvg = useMemo(() => avg.tip + avg.pvt + avg.fan, [avg]);
  const growthPercent = useMemo(
    () => (revenueAvg > 0 ? Math.round(((revenueGoal - revenueAvg) / revenueAvg) * 100) : 0),
    [revenueGoal, revenueAvg]
  );

  return (
    <main className="flex-1 px-4 py-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/"
          className="text-xs text-slate-500 hover:text-[var(--color-gold)] transition-colors"
        >
          ← Creator Tools
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold mt-2">
          <span className="text-[var(--color-gold)]">🎯</span> 今週の目標レーダー
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          平均売上を入力 → 目標を設定 → ギャップを可視化
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2 mb-6">
        {(["avg", "goal"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setEditMode(mode)}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
              editMode === mode
                ? "bg-[var(--color-gold)] text-[var(--color-navy)]"
                : "bg-[var(--color-surface)] text-slate-400 border border-[var(--color-navy-lighter)] hover:text-white"
            }`}
          >
            {mode === "avg" ? "📊 平均売上を入力" : "🎯 今週の目標を設定"}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-4 text-center">
          <p className="text-[10px] text-slate-500 mb-1">平均週収</p>
          <p className="text-lg font-black text-slate-300">
            ¥{formatValue(revenueAvg, "円")}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] border border-[var(--color-gold)] rounded-xl p-4 text-center">
          <p className="text-[10px] text-[var(--color-gold)] mb-1">目標週収</p>
          <p className="text-lg font-black text-[var(--color-gold)]">
            ¥{formatValue(revenueGoal, "円")}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-4 text-center">
          <p className="text-[10px] text-slate-500 mb-1">成長率</p>
          <p className={`text-lg font-black ${growthPercent > 0 ? "text-emerald-400" : growthPercent < 0 ? "text-red-400" : "text-slate-400"}`}>
            {growthPercent > 0 ? "+" : ""}{growthPercent}%
          </p>
        </div>
      </div>

      {/* Goal bars */}
      <div className="space-y-3 mb-6">
        {goalItems.map((item) => {
          const goalVal = goals[item.key];
          const avgVal = avg[item.key];
          const currentVal = editMode === "goal" ? goalVal : avgVal;
          const pctGoal = (goalVal / item.max) * 100;
          const pctAvg = (avgVal / item.max) * 100;
          const isOver = goalVal > avgVal;

          return (
            <div
              key={item.key}
              className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-4 hover:border-[var(--color-gold)] transition-colors"
            >
              {/* Label row */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{item.emoji}</span>
                  <span className="text-sm font-bold text-white">{item.label}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-500">
                    平均: <span className="text-slate-300">{formatValue(avgVal, item.unit)}{item.unit}</span>
                  </span>
                  <span className="text-[var(--color-gold)]">
                    目標: <span className="font-bold">{formatValue(goalVal, item.unit)}{item.unit}</span>
                  </span>
                  {isOver && (
                    <span className="text-emerald-400 text-[10px] font-bold">
                      +{formatValue(goalVal - avgVal, item.unit)}
                    </span>
                  )}
                </div>
              </div>

              {/* Dual bar */}
              <div className="relative w-full h-5 bg-[var(--color-navy)] rounded-full overflow-hidden mb-2">
                {/* Average bar (dimmed) */}
                <div
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-500 opacity-30"
                  style={{
                    width: `${Math.max(pctAvg, 1)}%`,
                    backgroundColor: item.color,
                  }}
                />
                {/* Goal bar */}
                <div
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(pctGoal, 1)}%`,
                    background: `linear-gradient(90deg, ${item.color}, ${item.color}dd)`,
                    boxShadow: `0 0 12px ${item.color}44`,
                  }}
                />
                {/* Average marker */}
                <div
                  className="absolute top-0 h-full w-0.5 bg-white/60 transition-all duration-500"
                  style={{ left: `${pctAvg}%` }}
                />
              </div>

              {/* Slider */}
              <input
                type="range"
                min={0}
                max={item.max}
                step={item.step}
                value={currentVal}
                onChange={(e) => updateValue(item.key, Number(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer border-0 p-0"
                style={{
                  accentColor: editMode === "goal" ? item.color : "#64748b",
                  background: "var(--color-navy-light)",
                }}
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-0.5">
                <span>0</span>
                <span>{formatValue(item.max, item.unit)}{item.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Radar visual */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-5 mb-5">
        <h3 className="text-sm font-bold text-white mb-4">目標 vs 平均 レーダー</h3>
        <div className="flex justify-center">
          <svg viewBox="0 0 300 300" className="w-full max-w-[280px]">
            {/* Background rings */}
            {[0.25, 0.5, 0.75, 1].map((r) => (
              <polygon
                key={r}
                points={goalItems
                  .map((_, i) => {
                    const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
                    const radius = 120 * r;
                    return `${150 + radius * Math.cos(angle)},${150 + radius * Math.sin(angle)}`;
                  })
                  .join(" ")}
                fill="none"
                stroke="#334155"
                strokeWidth="0.5"
              />
            ))}
            {/* Axis lines */}
            {goalItems.map((_, i) => {
              const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
              return (
                <line
                  key={i}
                  x1="150"
                  y1="150"
                  x2={150 + 120 * Math.cos(angle)}
                  y2={150 + 120 * Math.sin(angle)}
                  stroke="#334155"
                  strokeWidth="0.5"
                />
              );
            })}
            {/* Average polygon */}
            <polygon
              points={goalItems
                .map((item, i) => {
                  const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
                  const ratio = Math.min(avg[item.key] / item.max, 1);
                  const radius = 120 * ratio;
                  return `${150 + radius * Math.cos(angle)},${150 + radius * Math.sin(angle)}`;
                })
                .join(" ")}
              fill="rgba(148,163,184,0.15)"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            {/* Goal polygon */}
            <polygon
              points={goalItems
                .map((item, i) => {
                  const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
                  const ratio = Math.min(goals[item.key] / item.max, 1);
                  const radius = 120 * ratio;
                  return `${150 + radius * Math.cos(angle)},${150 + radius * Math.sin(angle)}`;
                })
                .join(" ")}
              fill="rgba(251,191,36,0.12)"
              stroke="#FBBF24"
              strokeWidth="2"
            />
            {/* Goal dots */}
            {goalItems.map((item, i) => {
              const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
              const ratio = Math.min(goals[item.key] / item.max, 1);
              const radius = 120 * ratio;
              return (
                <circle
                  key={item.key}
                  cx={150 + radius * Math.cos(angle)}
                  cy={150 + radius * Math.sin(angle)}
                  r="4"
                  fill={item.color}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
              );
            })}
            {/* Labels */}
            {goalItems.map((item, i) => {
              const angle = (Math.PI * 2 * i) / goalItems.length - Math.PI / 2;
              const labelRadius = 140;
              const x = 150 + labelRadius * Math.cos(angle);
              const y = 150 + labelRadius * Math.sin(angle);
              return (
                <text
                  key={item.key}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {item.emoji} {item.label}
                </text>
              );
            })}
          </svg>
        </div>
        <div className="flex justify-center gap-6 mt-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-slate-400 rounded" />
            <span className="text-slate-400">平均</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-[var(--color-gold)] rounded" />
            <span className="text-[var(--color-gold)]">今週の目標</span>
          </div>
        </div>
      </div>

      {/* Duna comment */}
      <div className="bg-gradient-to-r from-[#1a1a3e] to-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="text-2xl flex-shrink-0">👨‍💼</div>
          <div>
            <p className="text-xs text-[var(--color-gold)] font-bold mb-1">ヅナからのコメント</p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {getDunaComment(revenueGoal, revenueAvg)}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
