"use client";

import { useState, useEffect } from "react";
import AddSubreddit from "@/components/AddSubreddit";
import SubredditPanel from "@/components/SubredditPanel";

const DEFAULT_SUBREDDITS = ["AynThor"];
const STORAGE_KEY = "reddit-exe-subreddits";

export default function Dashboard() {
  const [subreddits, setSubreddits] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSubreddits(parsed);
        } else {
          setSubreddits(DEFAULT_SUBREDDITS);
        }
      } else {
        setSubreddits(DEFAULT_SUBREDDITS);
      }
    } catch {
      setSubreddits(DEFAULT_SUBREDDITS);
    }
    setMounted(true);
  }, []);

  // Persist to localStorage whenever list changes
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subreddits));
    } catch {
      // silently fail if storage unavailable
    }
  }, [subreddits, mounted]);

  function handleAdd(name: string) {
    // Normalize to lowercase so case comparisons are consistent
    setSubreddits((prev) => [...prev, name.toLowerCase()]);
  }

  function handleRemove(name: string) {
    setSubreddits((prev) => prev.filter((s) => s.toLowerCase() !== name.toLowerCase()));
  }

  return (
    <div className="min-h-screen bg-[#070a07] text-[#39ff14] flex flex-col">
      {/* ============ HEADER ============ */}
      <header className="relative px-6 pt-8 pb-6 border-b-[3px] border-[#39ff14]">
        {/* Corner decorations */}
        <div
          className="absolute top-3 left-3 text-[9px] text-[rgba(57,255,20,0.3)] leading-none select-none"
          aria-hidden="true"
        >
          {`╔══╗`}
          <br />
          {`║  ║`}
          <br />
          {`╚══╝`}
        </div>
        <div
          className="absolute top-3 right-3 text-[9px] text-[rgba(57,255,20,0.3)] leading-none select-none text-right"
          aria-hidden="true"
        >
          {`╔══╗`}
          <br />
          {`║  ║`}
          <br />
          {`╚══╝`}
        </div>

        <div className="flex flex-col items-center gap-3 text-center">
          {/* Big title */}
          <div className="relative">
            <h1 className="text-[20px] sm:text-[28px] text-[#39ff14] glow-green tracking-widest leading-none">
              REDDIT.EXE
            </h1>
          </div>

          {/* Version */}
          <p className="text-[9px] text-[#ffb700] tracking-widest">
            v0.1.0 &nbsp;—&nbsp; SUBREDDIT MONITOR
          </p>

          {/* Blinking sub-line */}
          <p className="text-[8px] text-[rgba(57,255,20,0.6)] tracking-widest blink">
            PRESS ANY KEY TO CONTINUE
          </p>

          {/* Stats */}
          {mounted && (
            <div className="flex items-center gap-6 mt-2">
              <span className="text-[9px] text-[#00e5ff]">
                SUBS: [{subreddits.length}]
              </span>
              <span className="text-[9px] text-[rgba(57,255,20,0.5)]">//</span>
              <span className="text-[9px] text-[rgba(57,255,20,0.6)]">
                SYSTEM ONLINE
              </span>
            </div>
          )}
        </div>
      </header>

      {/* ============ MAIN ============ */}
      <main className="flex-1 px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Add subreddit form */}
        <div className="max-w-lg">
          {mounted && (
            <AddSubreddit
              onAdd={handleAdd}
              existingSubreddits={subreddits}
            />
          )}
        </div>

        {/* Subreddit grid */}
        {mounted && subreddits.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <p className="text-[11px] text-[rgba(57,255,20,0.5)] text-center">
              NO SUBREDDITS LOADED
            </p>
            <p className="text-[9px] text-[rgba(57,255,20,0.3)] text-center">
              ADD ONE ABOVE TO BEGIN MONITORING
            </p>
            <span className="text-[28px] text-[rgba(57,255,20,0.2)] blink">
              █
            </span>
          </div>
        )}

        {mounted && subreddits.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {subreddits.map((sub) => (
              <SubredditPanel key={sub} name={sub} onRemove={handleRemove} />
            ))}
          </div>
        )}

        {/* Loading skeleton before mount */}
        {!mounted && (
          <div className="flex items-center justify-center py-24">
            <span className="text-[11px] text-[rgba(57,255,20,0.5)] blink">
              BOOTING...
            </span>
          </div>
        )}
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="px-6 py-4 border-t-[2px] border-[rgba(57,255,20,0.3)] flex flex-col sm:flex-row items-center justify-between gap-2">
        <span className="text-[8px] text-[rgba(57,255,20,0.4)] tracking-wider">
          (C) 2026 REDDIT.EXE // ALL RIGHTS RESERVED
        </span>
        <span
          className="text-[8px] text-[rgba(57,255,20,0.25)] select-none"
          aria-hidden="true"
        >
          ░▒▓█ SIGNAL STRONG █▓▒░
        </span>
      </footer>
    </div>
  );
}
