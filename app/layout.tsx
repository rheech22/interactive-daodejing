import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "도어 · 도덕경 강독", description: "글자를 짚으며 읽는 도덕경 제1장" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>;
}
