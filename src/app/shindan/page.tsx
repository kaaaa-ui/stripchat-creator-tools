"use client";

import { useState } from "react";
import Link from "next/link";

type TypeKey = "entertainer" | "healer" | "charisma" | "idol";

interface Question {
  text: string;
  options: { label: string; scores: Record<TypeKey, number> }[];
}

interface ResultType {
  key: TypeKey;
  emoji: string;
  name: string;
  title: string;
  traits: string[];
  strategy: string;
  dunaAdvice: string;
  color: string;
}

const questions: Question[] = [
  {
    text: "初対面の人と話すのは？",
    options: [
      { label: "大好き！すぐ仲良くなれる", scores: { entertainer: 2, healer: 0, charisma: 1, idol: 1 } },
      { label: "相手に合わせてゆっくり距離を縮める", scores: { entertainer: 0, healer: 2, charisma: 0, idol: 1 } },
      { label: "自分のペースで話す方が好き", scores: { entertainer: 0, healer: 0, charisma: 2, idol: 0 } },
      { label: "SNSの方がコミュニケーション得意", scores: { entertainer: 0, healer: 1, charisma: 0, idol: 2 } },
    ],
  },
  {
    text: "配信で一番大事にしたいことは？",
    options: [
      { label: "みんなで盛り上がる一体感", scores: { entertainer: 2, healer: 0, charisma: 1, idol: 0 } },
      { label: "一人ひとりとの深い繋がり", scores: { entertainer: 0, healer: 2, charisma: 0, idol: 0 } },
      { label: "自分のスタイルを貫くこと", scores: { entertainer: 0, healer: 0, charisma: 2, idol: 1 } },
      { label: "ファンが増えていく実感", scores: { entertainer: 1, healer: 0, charisma: 0, idol: 2 } },
    ],
  },
  {
    text: "理想の収益スタイルは？",
    options: [
      { label: "イベントやゴールで一気に稼ぐ", scores: { entertainer: 2, healer: 0, charisma: 1, idol: 0 } },
      { label: "常連さんからの安定収入", scores: { entertainer: 0, healer: 2, charisma: 0, idol: 0 } },
      { label: "少数の太客から高単価", scores: { entertainer: 0, healer: 0, charisma: 2, idol: 0 } },
      { label: "フォロワー数×グッズ・特典販売", scores: { entertainer: 0, healer: 0, charisma: 0, idol: 2 } },
    ],
  },
  {
    text: "休日の過ごし方は？",
    options: [
      { label: "友達と遊ぶ・イベントに行く", scores: { entertainer: 2, healer: 0, charisma: 0, idol: 1 } },
      { label: "家でまったり過ごす", scores: { entertainer: 0, healer: 2, charisma: 0, idol: 0 } },
      { label: "自分磨き（ジム・勉強・美容）", scores: { entertainer: 0, healer: 0, charisma: 2, idol: 1 } },
      { label: "SNS更新・写真撮影", scores: { entertainer: 0, healer: 0, charisma: 0, idol: 2 } },
    ],
  },
  {
    text: "自分の強みは？",
    options: [
      { label: "トーク力・場を盛り上げる力", scores: { entertainer: 2, healer: 0, charisma: 1, idol: 0 } },
      { label: "聞き上手・安心感がある", scores: { entertainer: 0, healer: 2, charisma: 0, idol: 0 } },
      { label: "オーラ・存在感がある", scores: { entertainer: 0, healer: 0, charisma: 2, idol: 0 } },
      { label: "ビジュアル・キャラ作りが上手", scores: { entertainer: 0, healer: 0, charisma: 0, idol: 2 } },
    ],
  },
];

const resultTypes: ResultType[] = [
  {
    key: "entertainer",
    emoji: "💎",
    name: "エンターテイナー型",
    title: "盛り上げの天才",
    traits: [
      "ゴール設定での爆発力が強い",
      "チャット欄を巻き込むのが上手い",
      "イベント・企画で高収益を出せる",
      "ムードメーカーで新規も定着しやすい",
    ],
    strategy: "チップメニュー充実 × ゴール企画を毎回設定。イベント参加で一気に順位UP。盛り上がりを動画でSNSにシェアして新規も呼び込もう。",
    dunaAdvice: "あなたの武器は「場を作る力」。ゴール設定は必ず毎回やろう。イベント時は配信時間を延長して、一気にランキング駆け上がれ！",
    color: "#FBBF24",
  },
  {
    key: "healer",
    emoji: "🌸",
    name: "癒し系型",
    title: "常連がつく安定型",
    traits: [
      "リピーター率が非常に高い",
      "プライベートショーとの相性抜群",
      "一人ひとりを大切にするスタイル",
      "長時間配信でも疲れにくい",
    ],
    strategy: "プライベートショーを主力に。ファンクラブで限定コンテンツを配信。常連さんとのDMコミュニケーションで離脱を防ぐ。",
    dunaAdvice: "あなたの強みは「また来たい」と思わせる力。プライベートの時間単価を上げていこう。常連10人つけば安定月収20万は固い！",
    color: "#F9A8D4",
  },
  {
    key: "charisma",
    emoji: "🔥",
    name: "カリスマ型",
    title: "短時間で高収益",
    traits: [
      "独自の世界観でファンを魅了",
      "少数の熱狂的ファンがつく",
      "高額チップ・ギフトを引き出せる",
      "ブランディング力が高い",
    ],
    strategy: "配信時間より質重視。ファンクラブを早めに開設し、限定感を演出。プレミアム感のあるプロフィール・アルバム作りに注力。",
    dunaAdvice: "質で勝負できるのは最強。ファンクラブの月額を少し高めに設定しても大丈夫。あなたについてくるファンは「特別感」に課金する人たちだ。",
    color: "#EF4444",
  },
  {
    key: "idol",
    emoji: "🎀",
    name: "アイドル型",
    title: "SNS連携の新規獲得マシン",
    traits: [
      "SNSからの流入が多い",
      "ビジュアル力でフォロワーが増える",
      "新規獲得→ファン化の導線が強い",
      "マルチプラットフォーム展開向き",
    ],
    strategy: "X・Instagram・TikTokとの連携を最大化。配信のハイライトをショート動画に。アルバム更新を頻繁に行い、プロフ誘導を強化。",
    dunaAdvice: "SNSの力を最大限使おう。配信前の告知、配信後のハイライト投稿は必ずやること。フォロワー1000人超えたら収益が一気に加速するよ！",
    color: "#A855F7",
  },
];

function getResult(scores: Record<TypeKey, number>): ResultType {
  let maxKey: TypeKey = "entertainer";
  let maxScore = -1;
  for (const [key, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      maxKey = key as TypeKey;
    }
  }
  return resultTypes.find((r) => r.key === maxKey)!;
}

function generateShareText(result: ResultType): string {
  return `配信タイプ診断の結果は「${result.emoji} ${result.name}」でした！\n${result.title}\n\n無料で診断する👇\n`;
}

export default function ShindanPage() {
  const [currentQ, setCurrentQ] = useState(0);
  const [scores, setScores] = useState<Record<TypeKey, number>>({
    entertainer: 0,
    healer: 0,
    charisma: 0,
    idol: 0,
  });
  const [result, setResult] = useState<ResultType | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleAnswer = (optionIndex: number) => {
    setSelectedOption(optionIndex);
    const option = questions[currentQ].options[optionIndex];
    const newScores = { ...scores };
    for (const [key, value] of Object.entries(option.scores)) {
      newScores[key as TypeKey] += value;
    }

    setTimeout(() => {
      setScores(newScores);
      setSelectedOption(null);

      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        setResult(getResult(newScores));
      }
    }, 300);
  };

  const handleReset = () => {
    setCurrentQ(0);
    setScores({ entertainer: 0, healer: 0, charisma: 0, idol: 0 });
    setResult(null);
    setSelectedOption(null);
  };

  const handleShare = () => {
    if (!result) return;
    const text = generateShareText(result);
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <main className="flex-1 px-4 py-8 max-w-2xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/"
          className="text-xs text-slate-500 hover:text-[var(--color-gold)] transition-colors"
        >
          ← Creator Tools
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold mt-2">
          <span className="text-[var(--color-gold)]">🔮</span> 配信タイプ診断
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          5つの質問であなたの配信スタイルを診断
        </p>
      </div>

      {!result ? (
        /* Question */
        <div>
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              <span>Q{currentQ + 1} / {questions.length}</span>
              <span>{Math.round(((currentQ) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-[var(--color-navy-light)] rounded-full h-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${((currentQ) / questions.length) * 100}%`,
                  background: "linear-gradient(90deg, #FBBF24, #F59E0B)",
                }}
              />
            </div>
          </div>

          {/* Question card */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-6 mb-4">
            <h2 className="text-lg font-bold text-white mb-6">
              Q{currentQ + 1}. {questions[currentQ].text}
            </h2>
            <div className="space-y-3">
              {questions[currentQ].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={selectedOption !== null}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                    selectedOption === i
                      ? "bg-[var(--color-gold)] text-[var(--color-navy)] border-[var(--color-gold)] font-bold"
                      : "bg-[var(--color-navy-light)] border-[var(--color-navy-lighter)] text-slate-300 hover:border-[var(--color-gold)] hover:text-white"
                  }`}
                >
                  <span className="text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Result */
        <div className="space-y-5">
          {/* Type badge */}
          <div
            className="bg-[var(--color-surface)] border-2 rounded-xl p-8 text-center"
            style={{ borderColor: result.color }}
          >
            <div className="text-5xl mb-3">{result.emoji}</div>
            <h2 className="text-2xl font-black mb-1" style={{ color: result.color }}>
              {result.name}
            </h2>
            <p className="text-slate-400 text-sm">{result.title}</p>
          </div>

          {/* Traits */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-3">あなたの特徴</h3>
            <ul className="space-y-2">
              {result.traits.map((trait, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span style={{ color: result.color }}>&#10003;</span>
                  {trait}
                </li>
              ))}
            </ul>
          </div>

          {/* Strategy */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-3">おすすめ戦略</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{result.strategy}</p>
          </div>

          {/* Duna advice */}
          <div className="bg-gradient-to-r from-[#1a1a3e] to-[var(--color-surface)] border border-[var(--color-navy-lighter)] rounded-xl p-5">
            <div className="flex items-start gap-3">
              <div className="text-2xl flex-shrink-0">👨‍💼</div>
              <div>
                <p className="text-xs text-[var(--color-gold)] font-bold mb-1">
                  ヅナからのアドバイス
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">{result.dunaAdvice}</p>
              </div>
            </div>
          </div>

          {/* LINE CTA */}
          <a
            href="https://line.me/ti/p/-_HTVkpnwn"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-4 rounded-xl text-center font-bold text-sm text-white transition-all hover:-translate-y-0.5"
            style={{
              background: "linear-gradient(90deg, #a855f7, #06b6d4)",
              boxShadow: "0 0 16px rgba(168,85,247,0.5), 0 0 32px rgba(6,182,212,0.3)",
            }}
          >
            <span className="inline-flex items-center justify-center w-6 h-6 bg-[#06C755] rounded-md text-[9px] font-black mr-2 align-middle">LINE</span>
            あなたのタイプに合った戦略をヅナに相談する
          </a>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleShare}
              className="flex-1 py-3 rounded-xl bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white font-bold text-sm transition-colors"
            >
              Xでシェアする
            </button>
            <button
              onClick={handleReset}
              className="flex-1 py-3 rounded-xl bg-[var(--color-navy-light)] border border-[var(--color-navy-lighter)] text-slate-400 hover:text-white font-bold text-sm transition-colors"
            >
              もう一度やる
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
