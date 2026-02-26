"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Mood = "sunny" | "smile" | "calm" | "sparkle";

type Entry = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  likes?: number;
  mood?: Mood;
  member?: string; // メンバー追加してるなら残す（なくてもOK）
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
      member: typeof x.member === "string" ? x.member : undefined,
    }));
}

function saveAll(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatJa(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" });
}

function moodBadge(m?: Mood) {
  if (m === "sunny") return "☀️ ひなた";
  if (m === "smile") return "🌼 にこ";
  if (m === "calm") return "🫧 しずか";
  if (m === "sparkle") return "✨ きらり";
  return "🩵 きぶん";
}

export default function PostDetailPage() {
  const params = useParams<{ id?: string | string[] }>();
  const router = useRouter();
  const id = getId(params?.id);

  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);

  const reload = () => setEntries(loadAll());

  // ✅ 重要：idが変わったら必ず読み直す（読む→反映しない問題の本命）
  useEffect(() => {
    reload();
    setReady(true);
  }, [id]);

  // ✅ 戻ってきた時/別タブ更新も反映
  useEffect(() => {
    const on = () => reload();
    window.addEventListener("focus", on);
    window.addEventListener("visibilitychange", on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener("focus", on);
      window.removeEventListener("visibilitychange", on);
      window.removeEventListener("storage", on);
    };
  }, []);

  const post = useMemo(() => (id ? entries.find((e) => e.id === id) : undefined), [entries, id]);

  function updateOne(next: Entry) {
    const nextAll = entries.map((e) => (e.id === next.id ? next : e));
    setEntries(nextAll);
    saveAll(nextAll);
  }

  function onLike() {
    if (!post) return;
    updateOne({ ...post, likes: (post.likes ?? 0) + 1, updatedAt: new Date().toISOString() });

    // ✅ 念のため読み直し（環境によってはこれが効く）
    reload();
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
        <div className="pill">🫧 よみこみ中…</div>
      </section>
    );
  }

  if (!id || !post) {
    return (
      <section className="card idolCard" style={{ padding: 18, display: "grid", gap: 12 }}>
        <div className="pill">😢 投稿が見つかりません</div>
        <Link className="pill" href="/">
          ← 投稿一覧へ
        </Link>
      </section>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <Link className="pill" href="/">
          ← 一覧へ
        </Link>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="pill" href={`/posts/${post.id}/edit`}>
            🫧 編集
          </Link>
          <button className="pill" type="button" onClick={onLike}>
            ✨ いいね {post.likes ?? 0}
          </button>
          <button className="pill dangerPill" type="button" onClick={onDelete}>
            🗑 削除
          </button>
        </div>
      </div>

      <article className="card idolCard" style={{ padding: 18 }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative", display: "grid", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <span className="pill">{moodBadge(post.mood)}</span>
            {post.member && <span className="pill mutedPill">🩵 {post.member}</span>}
            <span className="pill mutedPill">🗓 {formatJa(post.createdAt)}</span>
            {post.updatedAt && <span className="pill mutedPill">🪄 更新 {formatJa(post.updatedAt)}</span>}
          </div>

          <h1 style={{ margin: "6px 0 0", fontSize: 26, letterSpacing: 0.2 }}>{post.title}</h1>
          <div className="idolDivider" />

          <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.9, fontWeight: 850 }}>
            {post.body}
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <Link className="pill" href="/new">
              🎀 新しく書く
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}