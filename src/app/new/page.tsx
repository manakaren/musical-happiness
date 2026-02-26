"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Mood = "sunny" | "smile" | "calm" | "sparkle";

type Member =
  | "hina"     // ひなた
  | "aoi"      // あおい
  | "mio"      // みお
  | "sakura"   // さくら
  | "yui"      // ゆい
  | "mei";     // めい

type Entry = {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO
  updatedAt?: string; // ISO
  likes?: number;
  mood?: Mood;
  member?: Member; // ✅ 追加
};

const STORAGE_KEY = "fuwakira-entries";

const MEMBERS: { value: Member; label: string; emoji: string }[] = [
  { value: "hina", label: "ひなた", emoji: "☀️" },
  { value: "aoi", label: "あおい", emoji: "🩵" },
  { value: "mio", label: "みお", emoji: "🎧" },
  { value: "sakura", label: "さくら", emoji: "🌸" },
  { value: "yui", label: "ゆい", emoji: "🎀" },
  { value: "mei", label: "めい", emoji: "🫧" },
];

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadAll(): Entry[] {
  const v = safeParse<any>(localStorage.getItem(STORAGE_KEY), []);
  return Array.isArray(v) ? v : [];
}

function saveAll(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function NewPostPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood>("sunny");
  const [member, setMember] = useState<Member>("hina"); // ✅ 追加
  const [error, setError] = useState<string | null>(null);

  const titleOk = title.trim().length >= 3;
  const bodyOk = body.trim().length >= 10;

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!titleOk) return setError("タイトルは3文字以上にしてね。");
    if (!bodyOk) return setError("本文は10文字以上にしてね。");

    const now = new Date().toISOString();

    const next: Entry = {
      id: makeId(),
      title: title.trim(),
      body: body.trim(),
      mood,
      member, // ✅ 保存
      createdAt: now,
      updatedAt: now,
      likes: 0,
    };

    const all = loadAll();
    saveAll([next, ...all]);

    router.push("/");
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <Link className="pill" href="/">
          ← 一覧へ
        </Link>
        <span className="pill mutedPill">✍️ きょうを書く</span>
      </div>

      <section className="card idolCard" style={{ padding: 18 }}>
        <div className="idolGlow" aria-hidden="true" />

        <form onSubmit={onSave} style={{ position: "relative", display: "grid", gap: 12 }}>
          <h1 style={{ margin: 0, fontSize: 22 }}>🌼 新規投稿</h1>

          <label style={{ display: "grid", gap: 6 }}>
            <span className="pill">🎀 タイトル</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：きょうの小さな勝ち🌼"
            />
            {!titleOk && title.length > 0 && <small className="errorText">タイトルは3文字以上</small>}
          </label>

          {/* ✅ メンバー選択 */}
          <div style={{ display: "grid", gap: 6 }}>
            <span className="pill">🩵 メンバー</span>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {MEMBERS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  className="pill"
                  onClick={() => setMember(m.value)}
                  style={{
                    borderColor: member === m.value ? "rgba(95,211,255,.75)" : "rgba(25,35,60,.10)",
                    background: member === m.value ? "rgba(95,211,255,.16)" : "rgba(255,255,255,.78)",
                  }}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* ✅ 気分選択 */}
          <div style={{ display: "grid", gap: 6 }}>
            <span className="pill">🩵 きぶん</span>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {([
                ["sunny", "☀️ ひなた"],
                ["smile", "🌼 にこ"],
                ["calm", "🫧 しずか"],
                ["sparkle", "✨ きらり"],
              ] as const).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  className="pill"
                  onClick={() => setMood(v)}
                  style={{
                    borderColor: mood === v ? "rgba(95,211,255,.75)" : "rgba(25,35,60,.10)",
                    background: mood === v ? "rgba(95,211,255,.16)" : "rgba(255,255,255,.78)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label style={{ display: "grid", gap: 6 }}>
            <span className="pill">📝 本文</span>
            <textarea
              className="textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="きょうの出来事、気持ち、ちょっとの決意…なんでもOK🩵"
            />
            {!bodyOk && body.length > 0 && <small className="errorText">本文は10文字以上</small>}
          </label>

          {error && (
            <div className="card" style={{ padding: 12, borderColor: "rgba(255,120,160,.35)" }}>
              <span className="pill" style={{ background: "rgba(255,120,160,.14)" }}>
                ⚠️ {error}
              </span>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <button className="btn" type="submit" disabled={!titleOk || !bodyOk}>
              💾 保存して一覧へ
            </button>
            <Link className="pill" href="/">
              キャンセル
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}