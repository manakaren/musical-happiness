import "./globals.css";
import type { Metadata } from "next";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Karen Blog",
  description: "karen日記",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <Header />

        <main className="container">{children}</main>

        <footer className="container" style={{ paddingTop: 28, paddingBottom: 42 }}>
          <div
            className="card"
            style={{
              padding: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span className="pill">☀️ 今日もおつかれさま</span>
            <span style={{ color: "var(--muted)", fontWeight: 700, fontSize: 12 }}>
              © {new Date().getFullYear()} Hinata Blog
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}