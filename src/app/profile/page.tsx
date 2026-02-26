"use client";

import { useEffect, useMemo, useState } from "react";

type Profile = {
  name: string;
  catchphrase: string;
  bio: string;
  oshipoints: string[]; // 推しポイント（箇条書き）
  oshiColor: "pink" | "lavender" | "sky" | "lemon";
  avatarDataUrl?: string; // https://chatgpt.com/s/m_69a00dda6c10819187daab7b5aab47f8
  avatarUrl?: string; // https://chatgpt.com/s/m_69a00dda6c10819187daab7b5aab47f8
  updatedAt: string; // ISO
};

const STORAGE_KEY = "fuwakira-profile";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatJa(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" });
}

const defaultProfile: Profile = {
  name: "Hinata",
  catchphrase: "陽だまりみたいに、やさしく前へ☀️",
  bio: "ここは、毎日の“できた”を集める場所。\nちいさな一歩も、ちゃんと輝きにする。",
  oshipoints: ["笑顔で元気を届けたい", "コツコツ続けるのが得意", "言葉で背中を押したい"],
  oshiColor: "lavender",
  updatedAt: new Date().toISOString(),
};

function colorChip(color: Profile["oshiColor"]) {
  if (color === "pink") return "🎀 ピンク";
  if (color === "lavender") return "💜 ラベ";
  if (color === "sky") return "🩵 そら";
  if (color === "lemon") return "🍋 レモン";
  return "🎀";
}

function pickAccent(color: Profile["oshiColor"]) {
  // globals.css の変数に寄せる（無ければ柔らかい色）
  if (color === "pink") return "rgba(255,170,210,.20)";
  if (color === "lavender") return "rgba(203,183,255,.20)";
  if (color === "sky") return "rgba(143,214,255,.20)";
  return "rgba(255,227,122,.22)";
}

async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("File read failed"));
    r.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<Profile>(defaultProfile);

  // form state
  const [name, setName] = useState(defaultProfile.name);
  const [catchphrase, setCatchphrase] = useState(defaultProfile.catchphrase);
  const [bio, setBio] = useState(defaultProfile.bio);
  const [oshiColor, setOshiColor] = useState<Profile["oshiColor"]>(defaultProfile.oshiColor);
  const [avatarUrl, setAvatarUrl] = useState<string>(defaultProfile.avatarUrl ?? "");
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(defaultProfile.avatarDataUrl);
  const [pointsText, setPointsText] = useState(defaultProfile.oshipoints.join("\n"));
  const [error, setError] = useState<string | null>(null);

  // load
  useEffect(() => {
    const saved = safeParse<Profile>(localStorage.getItem(STORAGE_KEY), defaultProfile);
    setProfile(saved);

    setName(saved.name);
    setCatchphrase(saved.catchphrase);
    setBio(saved.bio);
    setOshiColor(saved.oshiColor);
    setAvatarUrl(saved.avatarUrl ?? "");
    setAvatarDataUrl(saved.avatarDataUrl);
    setPointsText((saved.oshipoints ?? []).join("\n"));
  }, []);

  const accentBg = useMemo(() => pickAccent(profile.oshiColor), [profile.oshiColor]);

  function startEdit() {
    setError(null);
    setIsEditing(true);
  }

  function cancelEdit() {
    setError(null);
    setIsEditing(false);

    setName(profile.name);
    setCatchphrase(profile.catchphrase);
    setBio(profile.bio);
    setOshiColor(profile.oshiColor);
    setAvatarUrl(profile.avatarUrl ?? "");
    setAvatarDataUrl(profile.avatarDataUrl);
    setPointsText((profile.oshipoints ?? []).join("\n"));
  }

  function save() {
    setError(null);

    const nextPoints = pointsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    if (name.trim().length < 2) return setError("名前は2文字以上にしてね。");
    if (catchphrase.trim().length < 5) return setError("キャッチコピーは5文字以上にしてね。");
    if (bio.trim().length < 10) return setError("自己紹介は10文字以上にしてね。");
    if (nextPoints.length === 0) return setError("推しポイントを1つ以上書いてね。");

    const next: Profile = {
      name: name.trim(),
      catchphrase: catchphrase.trim(),
      bio: bio.trim(),
      oshipoints: nextPoints,
      oshiColor,
      avatarUrl: avatarUrl.trim() || undefined,
      avatarDataUrl,
      updatedAt: new Date().toISOString(),
    };

    setProfile(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setIsEditing(false);
  }

  async function onPickFile(file: File | null) {
    if (!file) return;
    setError(null);

    // 画像だけ許可
    if (!file.type.startsWith("image/")) {
      setError("画像ファイルを選んでね（png/jpg/webp など）。");
      return;
    }
    // サイズ制限（DataURLが肥大化するため）
    if (file.size > 2_000_000) {
      setError("画像が大きいかも（2MB以下がおすすめ）。小さくしてもう一度試してね。");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setAvatarDataUrl(dataUrl);
    } catch {
      setError("画像の読み込みに失敗したよ。別の画像で試してね。");
    }
  }

  const viewAvatar = profile.avatarDataUrl || profile.avatarUrl || "";

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* 上：見出し */}
      <section className="card idolCard" style={{ padding: 18, position: "relative", overflow: "hidden" }}>
        <div className="idolGlow" aria-hidden="true" />
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: 8 }}>
            <span className="pill">🎀 プロフィール</span>
            <h1 style={{ margin: 0, fontSize: 26, letterSpacing: 0.2 }}>アイドル風自己紹介</h1>
            <p style={{ margin: 0, color: "var(--muted)", fontWeight: 750 }}>
              更新: {formatJa(profile.updatedAt)}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            {!isEditing ? (
              <button className="btn idolBtn" type="button" onClick={startEdit}>
                🫧 編集する
              </button>
            ) : (
              <>
                <button className="btn idolBtn" type="button" onClick={save}>
                  💾 保存
                </button>
                <button className="pill" type="button" onClick={cancelEdit}>
                  キャンセル
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 本体 */}
      <section className="card idolCard" style={{ padding: 18, display: "grid", gap: 14 }}>
        {/* 上段：アイコン＋名前 */}
        <div
          className="card"
          style={{
            padding: 14,
            borderRadius: 22,
            borderColor: "rgba(255,170,210,.18)",
            background: `linear-gradient(180deg, rgba(255,255,255,.84), rgba(255,255,255,.74)), ${accentBg}`,
          }}
        >
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 999,
                border: "1px solid rgba(40,40,60,.10)",
                overflow: "hidden",
                background: "rgba(255,255,255,.8)",
                boxShadow: "0 14px 30px rgba(20,20,30,.10)",
                display: "grid",
                placeItems: "center",
              }}
              aria-label="プロフィール画像"
            >
              {viewAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={viewAvatar} alt="プロフィール画像" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ fontSize: 34 }}>🎀</div>
              )}
            </div>

            <div style={{ display: "grid", gap: 6, minWidth: 220 }}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <h2 style={{ margin: 0, fontSize: 22 }}>{profile.name}</h2>
                <span className="pill mutedPill">{colorChip(profile.oshiColor)}</span>
              </div>
              <div className="idolDivider" />
              <p style={{ margin: 0, fontWeight: 850 }}>{profile.catchphrase}</p>
            </div>
          </div>
        </div>

        {/* 自己紹介 */}
        <div className="card" style={{ padding: 14, borderRadius: 22 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className="pill">🫧 自己紹介</span>
            <span className="pill mutedPill">透明感 / 清楚 / 前向き</span>
          </div>
          <div className="idolDivider" style={{ margin: "10px 0" }} />
          <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.9, fontWeight: 650 }}>{profile.bio}</p>
        </div>

        {/* 推しポイント */}
        <div className="card" style={{ padding: 14, borderRadius: 22 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className="pill">🌼 推しポイント</span>
            <span className="pill mutedPill">最大8こ</span>
          </div>
          <div className="idolDivider" style={{ margin: "10px 0" }} />
          <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8 }}>
            {profile.oshipoints.map((p, i) => (
              <li key={`${p}-${i}`} style={{ fontWeight: 750 }}>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* 編集フォーム */}
        {isEditing && (
          <div className="card idolCard" style={{ padding: 14, borderRadius: 22, display: "grid", gap: 12 }}>
            <span className="pill">✨ 編集フォーム</span>

            {/* 画像：URL貼り付け */}
            <label style={{ display: "grid", gap: 6 }}>
              <span className="pill">🖼https://chatgpt.com/s/m_69a00dda6c10819187daab7b5aab47f8L（生成した画像を貼る）</span>
              <input
                className="input idolInput"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://chatgpt.com/s/m_69a00dda6c10819187daab7b5aab47f8/... の画像URL（PNG/JPG/WebP）"
              />
              <small style={{ color: "var(--muted)", fontWeight: 750 }}>
                ※ URLがうまく出ないときは「下のアップロード」でOK
              </small>
            </label>

            {/* 画像：アップロード */}
             <label style={{ display: "grid", gap: 6 }}>
  <span className="pill">📎 画像アップロード（PCから）</span>
  <input
    type="file"
    accept="image/*"
    onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
  />
            </label>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
             <button
              className="pill"
               type="button"
               onClick={() => setAvatarDataUrl(undefined)}
  >
              🧼 アップ画像を外す
              </button>
               </div>

            <label style={{ display: "grid", gap: 6 }}>
              <span className="pill">🎀 名前</span>
              <input className="input idolInput" value={name} onChange={(e) => setName(e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span className="pill">☀️ キャッチコピー</span>
              <input className="input idolInput" value={catchphrase} onChange={(e) => setCatchphrase(e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span className="pill">🫧 自己紹介</span>
              <textarea className="textarea idolTextarea" value={bio} onChange={(e) => setBio(e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span className="pill">🌼 推しポイント（1行＝1つ）</span>
              <textarea
                className="textarea idolTextarea"
                value={pointsText}
                onChange={(e) => setPointsText(e.target.value)}
                placeholder={"例：笑顔で元気を届けたい\n例：コツコツ続けるのが得意"}
              />
            </label>

            <div style={{ display: "grid", gap: 6 }}>
              <span className="pill">💠 推し色</span>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {(["pink", "lavender", "sky", "lemon"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="pill"
                    onClick={() => setOshiColor(c)}
                    style={{
                      borderColor: oshiColor === c ? "rgba(255,170,210,.85)" : "rgba(0,0,0,.08)",
                      background: oshiColor === c ? "rgba(255,170,210,.18)" : "rgba(255,255,255,.75)",
                    }}
                  >
                    {colorChip(c)}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="card" style={{ padding: 12, borderColor: "rgba(255,120,160,.35)" }}>
                <span className="pill" style={{ background: "rgba(255,120,160,.14)" }}>
                  ⚠️ {error}
                </span>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn idolBtn" type="button" onClick={save}>
                💾 保存
              </button>
              <button className="pill" type="button" onClick={cancelEdit}>
                キャンセル
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}