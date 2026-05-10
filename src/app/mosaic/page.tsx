"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { getUserId } from "@/lib/user-id";

type MosaicType = "pixel" | "blur" | "fill";

export default function MosaicPage() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [mosaicType, setMosaicType] = useState<MosaicType>("pixel");
  const [strength, setStrength] = useState(20);
  const [brushSize, setBrushSize] = useState(40);
  const [fillColor, setFillColor] = useState("#000000");
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const scaleRef = useRef(1);

  const initCanvas = useCallback((img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    // Save initial state
    setHistory([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  }, []);

  useEffect(() => {
    if (image) initCanvas(image);
  }, [image, initCanvas]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => setImage(img);
    img.src = URL.createObjectURL(file);
  };

  const getCanvasPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    scaleRef.current = scaleX;

    let clientX: number, clientY: number;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const applyMosaic = (x: number, y: number) => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const scaledBrush = brushSize * scaleRef.current;
    const half = scaledBrush / 2;

    const sx = Math.max(0, Math.floor(x - half));
    const sy = Math.max(0, Math.floor(y - half));
    const sw = Math.min(canvas.width - sx, Math.floor(scaledBrush));
    const sh = Math.min(canvas.height - sy, Math.floor(scaledBrush));

    if (sw <= 0 || sh <= 0) return;

    if (mosaicType === "fill") {
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.arc(x, y, half, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (mosaicType === "pixel") {
      const blockSize = Math.max(2, Math.floor(strength / 2));
      const imgData = ctx.getImageData(sx, sy, sw, sh);
      const data = imgData.data;

      for (let by = 0; by < sh; by += blockSize) {
        for (let bx = 0; bx < sw; bx += blockSize) {
          // Average color in block
          let r = 0, g = 0, b = 0, count = 0;
          for (let dy = 0; dy < blockSize && by + dy < sh; dy++) {
            for (let dx = 0; dx < blockSize && bx + dx < sw; dx++) {
              const i = ((by + dy) * sw + (bx + dx)) * 4;
              r += data[i];
              g += data[i + 1];
              b += data[i + 2];
              count++;
            }
          }
          r = Math.floor(r / count);
          g = Math.floor(g / count);
          b = Math.floor(b / count);

          for (let dy = 0; dy < blockSize && by + dy < sh; dy++) {
            for (let dx = 0; dx < blockSize && bx + dx < sw; dx++) {
              const i = ((by + dy) * sw + (bx + dx)) * 4;
              data[i] = r;
              data[i + 1] = g;
              data[i + 2] = b;
            }
          }
        }
      }
      ctx.putImageData(imgData, sx, sy);
      return;
    }

    // Blur
    if (mosaicType === "blur") {
      const iterations = Math.max(1, Math.floor(strength / 5));
      for (let i = 0; i < iterations; i++) {
        const imgData = ctx.getImageData(sx, sy, sw, sh);
        const data = imgData.data;
        const copy = new Uint8ClampedArray(data);

        for (let py = 1; py < sh - 1; py++) {
          for (let px = 1; px < sw - 1; px++) {
            const idx = (py * sw + px) * 4;
            for (let c = 0; c < 3; c++) {
              data[idx + c] = Math.floor(
                (copy[idx + c] +
                  copy[idx + c - 4] +
                  copy[idx + c + 4] +
                  copy[idx + c - sw * 4] +
                  copy[idx + c + sw * 4]) /
                  5
              );
            }
          }
        }
        ctx.putImageData(imgData, sx, sy);
      }
    }
  };

  const onPointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const pos = getCanvasPos(e);
    applyMosaic(pos.x, pos.y);
  };

  const onPointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pos = getCanvasPos(e);
    applyMosaic(pos.x, pos.y);
  };

  const onPointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    // Save state for undo
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    setHistory((prev) => [...prev, ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const newHistory = history.slice(0, -1);
    ctx.putImageData(newHistory[newHistory.length - 1], 0, 0);
    setHistory(newHistory);
  };

  const handleDownload = async () => {
    if (!canvasRef.current) return;

    // Add watermark
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = `${12 * (canvas.width / 500)}px -apple-system, sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("creator-tools.com", canvas.width - 20, canvas.height - 15);

    try {
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: getUserId(),
          toolType: "mosaic",
          filtersUsed: JSON.stringify({ mosaicType, strength, brushSize }),
        }),
      });
    } catch {}

    const link = document.createElement("a");
    link.download = "mosaic-image.png";
    link.href = canvas.toDataURL("image/png");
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
        <span className="text-[var(--color-gold)]">🔲</span> モザイクツール
      </h1>
      <p className="text-sm text-slate-400 mb-8">
        なぞるだけでモザイク・ぼかし。身バレ対策に。画像はサーバーに保存されません。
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
              onClick={() => { setImage(null); setHistory([]); }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              ← 別の画像を選ぶ
            </button>

            {/* Mosaic type */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">モザイクタイプ</label>
              <div className="grid grid-cols-3 gap-1.5">
                {([
                  { id: "pixel" as MosaicType, name: "ピクセル" },
                  { id: "blur" as MosaicType, name: "ぼかし" },
                  { id: "fill" as MosaicType, name: "塗り" },
                ]).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setMosaicType(t.id)}
                    className={`text-[11px] py-1.5 rounded-lg border transition-all ${
                      mosaicType === t.id
                        ? "border-[var(--color-gold)] text-[var(--color-gold)] bg-[var(--color-gold-glow)]"
                        : "border-[var(--color-navy-lighter)] text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Strength */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>強度</span>
                <span>{strength}</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
                className="w-full accent-[var(--color-gold)] h-1"
              />
            </div>

            {/* Brush size */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>ブラシサイズ</span>
                <span>{brushSize}px</span>
              </div>
              <input
                type="range"
                min={10}
                max={150}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-[var(--color-gold)] h-1"
              />
            </div>

            {/* Fill color (only for fill type) */}
            {mosaicType === "fill" && (
              <div>
                <label className="text-xs text-slate-400 mb-1 block">塗りの色</label>
                <input
                  type="color"
                  value={fillColor}
                  onChange={(e) => setFillColor(e.target.value)}
                  className="w-full h-8 rounded cursor-pointer"
                />
              </div>
            )}

            {/* Undo */}
            <button
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="w-full py-2 rounded-lg text-sm border border-[var(--color-navy-lighter)] text-slate-400 hover:border-slate-500 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ↩ 元に戻す
            </button>

            <button
              onClick={handleDownload}
              className="w-full py-3 rounded-lg font-bold text-sm bg-[var(--color-gold)] text-[var(--color-navy)] hover:brightness-110 transition-all"
            >
              ダウンロード（PNG）
            </button>
          </div>

          {/* Canvas */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block">
              画像をなぞってモザイクを適用
            </label>
            <div className="rounded-xl overflow-hidden border border-[var(--color-navy-lighter)] bg-black touch-none">
              <canvas
                ref={canvasRef}
                className="w-full cursor-crosshair"
                onMouseDown={onPointerDown}
                onMouseMove={onPointerMove}
                onMouseUp={onPointerUp}
                onMouseLeave={onPointerUp}
                onTouchStart={onPointerDown}
                onTouchMove={onPointerMove}
                onTouchEnd={onPointerUp}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
