"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Mood = "sunny" | "smile" | "calm" | "sparkle";

type Entry = {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO
  updatedAt?: string; // ISO
  likes?: number;
  mood?: Mood;
};

const STORAGE_KEY = "fuwakira-entries";

function getId(param: string | string[] | undefined): string | null {
  if (!param) return null;
  return Array.isArray(param) ? param[0] : param;
}

function safeParseArray(raw: string | null): any[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function loadAll(): Entry[] {
  const arr = safeParseArray(localStorage.getItem(STORAGE_KEY));
  return arr
    .filter((x) => x && typeof x.id === "string")
    .map((x) => ({
      id: x.id,
      title: typeof x.title === "string" ? x.title : "",
      body: typeof x.body === "string" ? x.body : "",
      createdAt: typeof x.createdAt === "string" ? x.createdAt : new Date().toISOString(),
      updatedAt: typeof x.updatedAt === "string" ? x.updatedAt : undefined,
      likes: typeof x.likes === "number" ? x.likes : 0,
      mood:
        x.mood === "sunny" || x.mood === "smile" || x.mood === "calm" || x.mood === "sparkle"
          ? x.mood
          : undefined,
    }));
}

function saveAll(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export default function EditPostPage() {
  const params = useParams<{ id?: string | string[] }>();
  const router = useRouter();
  const id = getId(params?.id);

  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);

  const post = useMemo(() => (id ? entries.find((e) => e.id === id) : undefined), [entries, id]);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood>("sparkle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setEntries(loadAll());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!post) return;
    setTitle(post.title ?? "");
    setBody(post.body ?? "");
    setMood(post.mood ?? "sparkle");
  }, [post]);

  const titleOk = title.trim().length >= 3;
  const bodyOk = body.trim().length >= 10;

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!id) return setError("URLのIDがありません。");
    if (!post) return setError("投稿が見つかりません。");

    if (!titleOk) return setError("タイトルは3文字以上にしてね。");
    if (!bodyOk) return setError("本文は10文字以上にしてね。");

    const next: Entry = {
      ...post,
      title: title.trim(),
      body: body.trim(),
      mood,
      updatedAt: new Date().toISOString(),
    };

    const nextAll = entries.map((x) => (x.id === next.id ? next : x));
    setEntries(nextAll);
    saveAll(nextAll);

    router.push(`/posts/${next.id}`);
  }

  function onDelete() {
    if (!post) return;
    const ok = window.confirm("この投稿を削除しますか？（元に戻せません）");
    if (!ok) return;

    const nextAll = entries.filter((e) => e.id !== post.id);
    setEntries(nextAll);
    saveAll(nextAll);
    router.push("/");
  }

  if (!ready) {
    return (
      <section className="card idolCard" style={{ padding: 18 }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative" }}>
          <div className="pill">🫧 よみこみ中…</div>
        </div>
      </section>
    );
  }

  if (!id) {
    return (
      <section className="card idolCard" style={{ padding: 18, display: "grid", gap: 12 }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative", display: "grid", gap: 10 }}>
          <div className="pill">😢 URLのIDがありません</div>
          <Link className="pill" href="/">
            ← 投稿一覧へ
          </Link>
        </div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="card idolCard" style={{ padding: 18, display: "grid", gap: 12 }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative", display: "grid", gap: 10 }}>
          <div className="pill">😢 投稿が見つかりません</div>
          <Link className="pill" href="/">
            ← 投稿一覧へ
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* 上部：戻る＋操作（統一） */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <Link className="pill" href={`/posts/${post.id}`}>
          ← 戻る
        </Link>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="pill dangerPill" type="button" onClick={onDelete}>
            🗑 削除
          </button>
        </div>
      </div>

      {/* 編集カード */}
      <section className="card idolCard" style={{ padding: 18 }}>
        <div className="idolGlow" aria-hidden="true" />

        <form onSubmit={onSave} style={{ position: "relative", display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>🫧 投稿を編集</h1>
            <span className="pill mutedPill">ID: {post.id}</span>
          </div>

          <label style={{ display: "grid", gap: 6 }}>
            <span className="pill">🎀 タイトル</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            {!titleOk && title.length > 0 && <small className="errorText">タイトルは3文字以上</small>}
          </label>

          <label style={{ display: "grid", gap: 6 }}>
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
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span className="pill">📝 本文</span>
            <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} />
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
              💾 保存
            </button>
            <Link className="pill" href={`/posts/${post.id}`}>
              キャンセル
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}