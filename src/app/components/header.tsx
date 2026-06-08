"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, BarChart3, Sun, Moon, HelpCircle, ArrowBigUp } from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [stats, setStats] = useState({ questions: 0, votes: 0, polls: 0 });

  // Load theme preference on mount
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  // Fetch stats and set up polling for live stats dashboard
  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          if (data) setStats(data);
        }
      } catch (err) {
        console.error("Failed to fetch statistics", err);
      }
    }

    fetchStats();
    // Poll stats every 8 seconds
    const interval = setInterval(fetchStats, 8000);
    return () => clearInterval(interval);
  }, [pathname]);

  const toggleTheme = () => {
    if (theme === "light") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setTheme("light");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl h-16 items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-foreground hover:opacity-90 transition-opacity">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-strong to-brand text-white shadow-md shadow-brand/20">
            Q
          </span>
          <span>Quest<span className="text-brand">Flow</span></span>
        </Link>

        {/* Navigation & Actions */}
        <div className="flex items-center gap-2 sm:gap-6">
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/qa"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === "/qa"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Q&A</span>
            </Link>
            <Link
              href="/polls"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === "/polls"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Polls</span>
            </Link>
          </nav>

          <div className="h-5 w-px bg-border hidden md:block" />

          {/* Statistics Dashboard Widget */}
          <div className="hidden md:flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1 text-muted-foreground bg-secondary/30 rounded-full px-2.5 py-1" title="Total Questions">
              <HelpCircle className="h-3.5 w-3.5 text-brand" />
              <span className="text-foreground">{stats.questions}</span> Questions
            </div>
            <div className="flex items-center gap-1 text-muted-foreground bg-secondary/30 rounded-full px-2.5 py-1" title="Total Upvotes">
              <ArrowBigUp className="h-3.5 w-3.5 text-emerald-500 fill-emerald-500/25" />
              <span className="text-foreground">{stats.votes}</span> Votes
            </div>
            <div className="flex items-center gap-1 text-muted-foreground bg-secondary/30 rounded-full px-2.5 py-1" title="Total Polls">
              <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
              <span className="text-foreground">{stats.polls}</span> Polls
            </div>
          </div>

          <div className="h-5 w-px bg-border" />

          {/* Theme switcher */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
