"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "投稿" , icon:"🌼"},
  { href: "/new", label: "書く", icon:"✍️" },
  { href: "/profile", label: "プロフィール", icon:"🎀" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="container" style={{ paddingTop: 18 }}>
      <div className="card idolCard" style={{ padding: 14, position: "relative" }}>
        <div className="idolGlow" aria-hidden="true" />
        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Link href="/" className="pill" style={{ borderColor: "rgba(95,211,255,.55)" }}>
            🩵 Blue Idol Diary
            <span className="pill mutedPill" style={{ padding: "6px 10px" }}>かれんブルー</span>
          </Link>

          <nav style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {items.map((it) => {
              const active = pathname === it.href;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className="pill"
                  style={{
                    borderColor: active ? "rgba(95,211,255,.75)" : "rgba(25,35,60,.10)",
                    background: active ? "rgba(95,211,255,.16)" : "rgba(255,255,255,.78)",
                  }}
                >
                  {it.icon} {it.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}