"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { getUserId } from "@/lib/user-id";

type Template = {
  id: string;
  name: string;
  bg: string;
  bgGradient: string;
  accent: string;
  textColor: string;
  subTextColor: string;
};

const templates: Template[] = [
  {
    id: "midnight",
    name: "Midnight",
    bg: "#0F172A",
    bgGradient: "linear-gradient(135deg, #0F172A 0%, #1a1a3e 50%, #0F172A 100%)",
    accent: "#FBBF24",
    textColor: "#FFFFFF",
    subTextColor: "#94A3B8",
  },
  {
    id: "sakura",
    name: "Sakura",
    bg: "#1a0a14",
    bgGradient: "linear-gradient(135deg, #1a0a14 0%, #2d1025 50%, #1a0a14 100%)",
    accent: "#F9A8D4",
    textColor: "#FFFFFF",
    subTextColor: "#D1A3B8",
  },
  {
    id: "neon",
    name: "Neon",
    bg: "#0a0a0a",
    bgGradient: "linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a0a 100%)",
    accent: "#A855F7",
    textColor: "#FFFFFF",
    subTextColor: "#A78BDB",
  },
  {
    id: "natural",
    name: "Natural",
    bg: "#1a1610",
    bgGradient: "linear-gradient(135deg, #1a1610 0%, #2a2218 50%, #1a1610 100%)",
    accent: "#D4A574",
    textColor: "#FFF8F0",
    subTextColor: "#B8A890",
  },
  {
    id: "luxury",
    name: "Luxury",
    bg: "#0a0a0a",
    bgGradient: "linear-gradient(135deg, #0a0a0a 0%, #1a1a10 50%, #0a0a0a 100%)",
    accent: "#FFD700",
    textColor: "#FFFFFF",
    subTextColor: "#A0A0A0",
  },
];

const categories = [
  "Girls", "Couples", "Trans", "Males",
  "Asian", "Latina", "Ebony", "White",
  "Mature", "Teen 18+", "BBW", "Petite",
];

export default function BannerPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template>(templates[0]);
  const [displayName, setDisplayName] = useState("");
  const [category, setCategory] = useState("");
  const [schedule, setSchedule] = useState("");
  const [introText, setIntroText] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawBanner = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = 1200;
    const H = 630;
    canvas.width = W;
    canvas.height = H;

    // Background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    const t = selectedTemplate;
    grad.addColorStop(0, t.bg);
    grad.addColorStop(0.5, t.bg === "#0a0a0a" ? "#1a1a2e" : t.bg.replace(/0F/g, "1E"));
    grad.addColorStop(1, t.bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Decorative line
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, 80);
    ctx.lineTo(W - 60, 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(60, H - 80);
    ctx.lineTo(W - 60, H - 80);
    ctx.stroke();

    // Accent glow
    const glowGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 400);
    glowGrad.addColorStop(0, t.accent + "15");
    glowGrad.addColorStop(1, "transparent");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, W, H);

    // Display name
    const name = displayName || "Your Name";
    ctx.fillStyle = t.accent;
    ctx.font = "bold 64px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name, W / 2, H / 2 - 40);

    // Intro text
    if (introText) {
      ctx.fillStyle = t.textColor;
      ctx.font = "24px -apple-system, sans-serif";
      ctx.fillText(`「${introText}」`, W / 2, H / 2 + 20);
    }

    // Schedule & Category
    const infoY = introText ? H / 2 + 70 : H / 2 + 30;
    ctx.fillStyle = t.subTextColor;
    ctx.font = "20px -apple-system, sans-serif";
    const infoParts: string[] = [];
    if (schedule) infoParts.push(`📅 ${schedule}`);
    if (category) infoParts.push(`🏷️ ${category}`);
    if (infoParts.length > 0) {
      ctx.fillText(infoParts.join("   "), W / 2, infoY);
    }

    // Watermark
    ctx.fillStyle = t.subTextColor + "60";
    ctx.font = "14px -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("creator-tools.com", W - 70, H - 50);
  }, [selectedTemplate, displayName, category, schedule, introText]);

  const handleDownload = async () => {
    drawBanner();
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Log to DB
    try {
      const userId = getUserId();
      await fetch("/api/banner-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          displayName: displayName || "未入力",
          category: category || "未選択",
          schedule: schedule || "未入力",
          introText,
          templateChoice: selectedTemplate.id,
          referrer: typeof document !== "undefined" ? document.referrer : "",
        }),
      });
    } catch {}

    // Download
    const link = document.createElement("a");
    link.download = `profile-banner-${selectedTemplate.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Draw on mount and updates
  const previewRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      if (node) {
        (canvasRef as React.MutableRefObject<HTMLCanvasElement>).current = node;
        setTimeout(drawBanner, 50);
      }
    },
    [drawBanner]
  );

  return (
    <main className="flex-1 px-4 py-8 max-w-4xl mx-auto w-full">
      <Link
        href="/"
        className="text-sm text-slate-400 hover:text-[var(--color-gold)] transition-colors mb-6 inline-block"
      >
        ← トップに戻る
      </Link>

      <h1 className="text-2xl font-bold mb-1">
        <span className="text-[var(--color-gold)]">🎨</span> プロフバナーメーカー
      </h1>
      <p className="text-sm text-slate-400 mb-8">
        テンプレートを選んで情報を入力するだけ。プロフィール用バナーを作成できます。
      </p>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        {/* Left: Controls */}
        <div className="space-y-6">
          {/* Template selector */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block">テンプレート</label>
            <div className="grid grid-cols-5 gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTemplate(t);
                    setTimeout(drawBanner, 50);
                  }}
                  className={`p-2 rounded-lg border text-center text-[10px] transition-all ${
                    selectedTemplate.id === t.id
                      ? "border-[var(--color-gold)] bg-[var(--color-gold-glow)]"
                      : "border-[var(--color-navy-lighter)] hover:border-slate-500"
                  }`}
                >
                  <div
                    className="w-full h-6 rounded mb-1"
                    style={{ background: t.bgGradient }}
                  />
                  <span style={{ color: t.accent }}>{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Inputs */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">表示名 *</label>
            <input
              type="text"
              placeholder="例: みさき"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setTimeout(drawBanner, 50);
              }}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">カテゴリ *</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setTimeout(drawBanner, 50);
              }}
              className="w-full"
            >
              <option value="">選択してください</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">配信スケジュール *</label>
            <input
              type="text"
              placeholder="例: 毎日 22:00-24:00"
              value={schedule}
              onChange={(e) => {
                setSchedule(e.target.value);
                setTimeout(drawBanner, 50);
              }}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">ひとこと紹介文</label>
            <input
              type="text"
              placeholder="例: 一緒に楽しい時間を過ごしましょう"
              value={introText}
              onChange={(e) => {
                setIntroText(e.target.value);
                setTimeout(drawBanner, 50);
              }}
              className="w-full"
            />
          </div>

          <button
            onClick={handleDownload}
            disabled={!displayName || !category || !schedule}
            className="w-full py-3 rounded-lg font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-[var(--color-gold)] text-[var(--color-navy)] hover:brightness-110"
          >
            ダウンロード（PNG）
          </button>
          <p className="text-[10px] text-slate-600 text-center">
            画像サイズ: 1200×630px（プロフバナー推奨サイズ）
          </p>
        </div>

        {/* Right: Preview */}
        <div>
          <label className="text-xs text-slate-400 mb-2 block">プレビュー</label>
          <div className="rounded-xl overflow-hidden border border-[var(--color-navy-lighter)]">
            <canvas
              ref={previewRef}
              className="w-full"
              style={{ aspectRatio: "1200/630" }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
