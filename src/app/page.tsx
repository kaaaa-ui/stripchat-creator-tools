import Link from "next/link";

const tools = [
  {
    href: "/banner",
    icon: "🎨",
    title: "プロフバナーメーカー",
    desc: "テンプレを選んで名前を入れるだけ。プロフィール用のおしゃれなバナー画像を30秒で作成。",
    badge: "人気",
  },
  {
    href: "/editor",
    icon: "🖼️",
    title: "アルバム画像エディタ",
    desc: "明るさ・フィルター・テキスト追加・切り抜き。アルバム用の画像をブラウザだけで編集。",
    badge: null,
  },
  {
    href: "/mosaic",
    icon: "🔲",
    title: "モザイクツール",
    desc: "指でなぞるだけで顔・背景にぼかし・モザイク。身バレ対策に。",
    badge: null,
  },
  {
    href: "/simulator",
    icon: "🎯",
    title: "今週の目標レーダー",
    desc: "平均売上を入力して今週の目標を設定。レーダーチャートでギャップを可視化。",
    badge: "NEW",
  },
  {
    href: "/shindan",
    icon: "🔮",
    title: "配信タイプ診断",
    desc: "5つの質問であなたの配信スタイルを診断。タイプ別おすすめ戦略付き。",
    badge: "NEW",
  },
];

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">
          <span className="text-[var(--color-gold)]">Creator</span> Tools
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto">
          ライブチャット配信者のための無料ツール。
          <br />
          登録不要・画像はサーバーに保存されません。
        </p>
      </div>

      <div className="grid gap-5 w-full max-w-4xl sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group relative bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-navy-lighter)] hover:border-[var(--color-gold)] rounded-xl p-6 transition-all duration-200"
          >
            {t.badge && (
              <span className="absolute top-3 right-3 text-[10px] font-bold bg-[var(--color-gold)] text-[var(--color-navy)] px-2 py-0.5 rounded-full">
                {t.badge}
              </span>
            )}
            <div className="text-3xl mb-3">{t.icon}</div>
            <h2 className="text-base font-bold mb-2 text-white group-hover:text-[var(--color-gold)] transition-colors">
              {t.title}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
          </Link>
        ))}
      </div>

      <p className="text-[10px] text-slate-600 mt-12">
        © 2026 Creator Tools — All processing happens in your browser.
      </p>
    </main>
  );
}
