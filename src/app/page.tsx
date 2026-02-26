"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Entry = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  likes?: number;
  mood?: "sunny" | "smile" | "calm" | "sparkle";
};

const STORAGE_KEY = "fuwakira-entries";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadAll(): Entry[] {
  const raw = safeParse<any>(localStorage.getItem(STORAGE_KEY), []);
  const arr = Array.isArray(raw) ? raw : [];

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
    }))
    .sort((a, b) => {
      const ta = new Date(a.updatedAt ?? a.createdAt).getTime();
      const tb = new Date(b.updatedAt ?? b.createdAt).getTime();
      return tb - ta;
    });
}

function saveAll(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatJa(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" });
}

function moodBadge(m?: Entry["mood"]) {
  if (m === "sunny") return "☀️ ひなた";
  if (m === "smile") return "🌼 にこ";
  if (m === "calm") return "🫧 しずか";
  if (m === "sparkle") return "✨ きらり";
  return "🩵 きぶん";
}

export default function HomePage() {
  const [entries, setEntries] = useState<Entry[]>([]);

  const reload = useCallback(() => {
    setEntries(loadAll());
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    window.addEventListener("focus", reload);
    window.addEventListener("visibilitychange", reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener("focus", reload);
      window.removeEventListener("visibilitychange", reload);
      window.removeEventListener("storage", reload);
    };
  }, [reload]);

  function onLike(id: string) {
    const next = entries.map((p) =>
      p.id === id ? { ...p, likes: (p.likes ?? 0) + 1, updatedAt: new Date().toISOString() } : p
    );
    setEntries(next);
    saveAll(next);
  }

  function onDelete(id: string) {
    const ok = window.confirm("この投稿を削除しますか？（元に戻せません）");
    if (!ok) return;
    const next = entries.filter((p) => p.id !== id);
    setEntries(next);
    saveAll(next);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* ヒーロー */}
      <section className="card idolCard" style={{ padding: 18 }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative", display: "grid", gap: 10 }}>
          <div className="pill">🩵 かれんブルーで、きょうも前へ</div>

          <h1 style={{ margin: 0, fontSize: 28, letterSpacing: 0.3 }}>Blue Idol Diary</h1>

          <p style={{ margin: 0, color: "var(--muted)", fontWeight: 850 }}>
            明るい日も、ちょっと落ち込む日も。ぜんぶ“自分の物語”にしよう。
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <Link href="/new" className="btn">
              ✍️ きょうを書く
            </Link>

            <button className="pill" type="button" onClick={reload}>
              🔄 反映する
            </button>

            <span className="pill mutedPill">📚 {entries.length} 件</span>
          </div>
        </div>
      </section>

      {/* 一覧 */}
      <section style={{ display: "grid", gap: 12 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18 }}>🌼 投稿</h2>
          <span className="pill mutedPill">{entries.length} 件</span>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {entries.length === 0 ? (
            <div className="card idolCard" style={{ padding: 16 }}>
              <div className="idolGlow" aria-hidden="true" />
              <div style={{ position: "relative", display: "grid", gap: 10 }}>
                <span className="pill">まだ投稿がないよ</span>
                <p style={{ margin: 0, color: "var(--muted)", fontWeight: 850 }}>
                  「きょうを書く」から最初の投稿を作ってみてね🌼
                </p>
              </div>
            </div>
          ) : (
            entries.map((p) => (
              <article key={p.id} className="card idolCard" style={{ padding: 16 }}>
                <div className="idolGlow" aria-hidden="true" />
                <div style={{ position: "relative" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <span className="pill">{moodBadge(p.mood)}</span>
                    <span className="pill mutedPill">🗓 {formatJa(p.updatedAt ?? p.createdAt)}</span>
                    <span className="pill mutedPill">✨ {p.likes ?? 0}</span>
                  </div>

                  <h3 style={{ margin: "12px 0 6px", fontSize: 18 }}>{p.title}</h3>
                  <div className="idolDivider" style={{ margin: "10px 0" }} />

                  <p
                    style={{
                      margin: 0,
                      color: "var(--muted)",
                      fontWeight: 850,
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.8,
                    }}
                  >
                    {p.body.length > 96 ? p.body.slice(0, 96) + "…" : p.body}
                  </p>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>

                    <Link className="pill" href={`/posts/${p.id}/edit`}>
                      🫧 編集
                    </Link>

                    <button className="pill" type="button" onClick={() => onLike(p.id)}>
                      ✨ いいね
                    </button>

                    <button className="pill dangerPill" type="button" onClick={() => onDelete(p.id)}>
                      🗑 削除
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}