import type { Metadata } from "next";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/iansui/400.css";
import "./globals.css";

export const metadata: Metadata = { title: "도덕경을 읽으며 익히는 한자", description: "도덕경 원문을 한 글자씩 짚으며 한자의 뜻과 쓰임을 익혀요." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ko" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html:
    'try{var t=localStorage.getItem("reader-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}'
  }} /></head><body>{children}</body></html>;
}
