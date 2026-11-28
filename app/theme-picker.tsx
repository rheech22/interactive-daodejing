"use client";

import { useEffect, useState } from "react";

function darkThemeActive() {
  const theme = document.documentElement.dataset.theme;
  if (theme === "light" || theme === "dark") return theme === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemePicker() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setDark(darkThemeActive());
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const next = darkThemeActive() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setDark(next === "dark");
    try { localStorage.setItem("reader-theme", next); } catch { /* Keep this session's choice. */ }
  }

  return <button type="button" className="theme-toggle" aria-label="THEME (다크 모드)"
    aria-pressed={dark} onClick={toggle}><span lang="en">THEME</span></button>;
}
