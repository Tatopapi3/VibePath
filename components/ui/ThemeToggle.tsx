"use client";

import { useEffect, useState } from "react";
import AccountMenu from "@/components/auth/AccountMenu";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("vp-theme");
    const dark = stored ? stored === "dark" : true;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("vp-theme", next ? "dark" : "light");
  }

  return (
    <span className="inline-flex items-center gap-2">
    {/* every page header already renders the theme toggle, so the full build's account menu rides along (it renders nothing in the demo) */}
    <AccountMenu />
    <button
      onClick={toggle}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-base"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
    </span>
  );
}
