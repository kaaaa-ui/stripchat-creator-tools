"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { getUserId } from "@/lib/user-id";

const FILTERS = [
  { id: "natural", name: "Natural", values: { brightness: 100, contrast: 100, saturate: 100, sepia: 0, hueRotate: 0 } },
  { id: "warm", name: "Warm", values: { brightness: 105, contrast: 105, saturate: 120, sepia: 15, hueRotate: 0 } },
  { id: "cool", name: "Cool", values: { brightness: 100, contrast: 110, saturate: 90, sepia: 0, hueRotate: 180 } },
  { id: "bw", name: "B&W", values: { brightness: 105, contrast: 120, saturate: 0, sepia: 0, hueRotate: 0 } },
  { id: "soft", name: "Soft", values: { brightness: 110, contrast: 90, saturate: 110, sepia: 10, hueRotate: 0 } },
  { id: "vivid", name: "Vivid", values: { brightness: 105, contrast: 130, saturate: 150, sepia: 0, hueRotate: 0 } },
];

const CROP_RATIOS = [
  { id: "free", name: "自由", ratio: 0 },
  { id: "1:1", name: "1:1", ratio: 1 },
  { id: "4:5", name: "4:5", ratio: 4 / 5 },
  { id: "16:9", name: "16:9", ratio: 16 / 9 },
];

export default function EditorPage() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [warmth, setWarmth] = useState(0);
  const [activeFilter, setActiveFilter] = useState("natural");
  const [textOverlay, setTextOverlay] = useState("");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [textSize, setTextSize] = useState(32);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const drawImage = useCallback(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${warmth}deg)`;
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";

    // Text overlay
    if (textOverlay) {
      ctx.fillStyle = textColor;
      ctx.font = `bold ${textSize * (image.naturalWidth / 500)}px -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 8;
      ctx.fillText(textOverlay, canvas.width / 2, canvas.height - 60);
      ctx.shadowBlur = 0;
    }

    // Watermark
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = `${12 * (image.naturalWidth / 500)}px -apple-system, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("creator-tools.com", canvas.width - 20, canvas.height - 15);
  }, [image, brightness, contrast, saturate, warmth, textOverlay, textColor, textSize]);

  useEffect(() => {
    drawImage();
  }, [drawImage]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => setImage(img);
    img.src = URL.createObjectURL(file);
  };

  const applyFilter = (filterId: string) => {
    const f = FILTERS.find((x) => x.id === filterId);
    if (!f) return;
    setActiveFilter(filterId);
    setBrightness(f.values.brightness);
    setContrast(f.values.contrast);
    setSaturate(f.values.saturate);
    setWarmth(f.values.hueRotate);
  };

  const handleDownload = async () => {
    drawImage();
    if (!canvasRef.current) return;

    try {
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: getUserId(),
          toolType: "editor",
          filtersUsed: JSON.stringify({ brightness, contrast, saturate, warmth, filter: activeFilter, hasText: !!textOverlay }),
        }),
      });
    } catch {}

    const link = document.createElement("a");
    link.download = "edited-image.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  return (
    <main className="flex-1 px-4 py-8 max-w-5xl mx-auto w-full">
      <Link
        href="/"
        className="text-sm text-slate-400 hover:text-[var(--color-gold)] transition-colors mb-6 inline-block"
      >
        ← トップに戻る
      </Link>

      <h1 className="text-2xl font-bold mb-1">
        <span className="text-[var(--color-gold)]">🖼️</span> アルバム画像エディタ
      </h1>
      <p className="text-sm text-slate-400 mb-8">
        画像をアップロードして編集。全てブラウザ内で処理されます。
      </p>

      {!image ? (
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-[var(--color-navy-lighter)] hover:border-[var(--color-gold)] rounded-xl p-16 text-center cursor-pointer transition-colors"
        >
          <div className="text-4xl mb-4">📁</div>
          <p className="text-slate-400">クリックして画像を選択</p>
          <p className="text-xs text-slate-600 mt-2">PNG / JPG / WebP</p>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Controls */}
          <div className="space-y-5">
            <button
              onClick={() => { setImage(null); setActiveFilter("natural"); setBrightness(100); setContrast(100); setSaturate(100); setWarmth(0); setTextOverlay(""); }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              ← 別の画像を選ぶ
            </button>

            {/* Adjustments */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">調整</label>
              <div className="space-y-3">
                {[
                  { label: "明るさ", value: brightness, set: setBrightness, min: 50, max: 150 },
                  { label: "コントラスト", value: contrast, set: setContrast, min: 50, max: 150 },
                  { label: "彩度", value: saturate, set: setSaturate, min: 0, max: 200 },
                  { label: "暖かみ", value: warmth, set: setWarmth, min: -180, max: 180 },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                      <span>{s.label}</span>
                      <span>{s.value}</span>
                    </div>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      value={s.value}
                      onChange={(e) => s.set(Number(e.target.value))}
                      className="w-full accent-[var(--color-gold)] h-1"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">フィルター</label>
              <div className="grid grid-cols-3 gap-1.5">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => applyFilter(f.id)}
                    className={`text-[11px] py-1.5 rounded-lg border transition-all ${
                      activeFilter === f.id
                        ? "border-[var(--color-gold)] text-[var(--color-gold)] bg-[var(--color-gold-glow)]"
                        : "border-[var(--color-navy-lighter)] text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Text overlay */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">テキスト追加</label>
              <input
                type="text"
                placeholder="テキストを入力..."
                value={textOverlay}
                onChange={(e) => setTextOverlay(e.target.value)}
                className="w-full mb-2"
              />
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-[10px] text-slate-500 block mb-1">色</label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-slate-500 block mb-1">サイズ</label>
                  <input
                    type="range"
                    min={16}
                    max={72}
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value))}
                    className="w-full accent-[var(--color-gold)] h-1 mt-2.5"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleDownload}
              className="w-full py-3 rounded-lg font-bold text-sm bg-[var(--color-gold)] text-[var(--color-navy)] hover:brightness-110 transition-all"
            >
              ダウンロード（PNG）
            </button>
          </div>

          {/* Preview */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block">プレビュー</label>
            <div className="rounded-xl overflow-hidden border border-[var(--color-navy-lighter)] bg-black">
              <canvas ref={canvasRef} className="w-full" />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
