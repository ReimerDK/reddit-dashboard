"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { RedditPost } from "@/types/reddit";
import PostItem from "./PostItem";

const REFRESH_COOLDOWN_MS = 10_000; // Minimum 10s between manual refreshes

interface SubredditPanelProps {
  name: string;
  onRemove: (name: string) => void;
}

function timeSince(unixMs: number): string {
  const diff = Math.floor((Date.now() - unixMs) / 1000);
  if (diff < 60) return `${diff}S AGO`;
  if (diff < 3600) return `${Math.floor(diff / 60)}M AGO`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}H AGO`;
  return `${Math.floor(diff / 86400)}D AGO`;
}

const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export default function SubredditPanel({ name, onRemove }: SubredditPanelProps) {
  const [posts, setPosts] = useState<RedditPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [cooldown, setCooldown] = useState(false);
  const [, setTick] = useState(0); // force re-render for time display
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchPosts = useCallback(async () => {
    // Cancel any in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/reddit?subreddit=${encodeURIComponent(name)}`,
        { cache: "no-store", signal: controller.signal }
      );
      const json = await res.json();

      if (!res.ok || json.error) {
        // Ensure error is a plain string — never render raw API content as HTML
        const safeError = typeof json.error === "string"
          ? json.error.slice(0, 100).replace(/[<>]/g, "")
          : `HTTP ${res.status}`;
        setError(safeError);
        setPosts([]);
      } else {
        setPosts(Array.isArray(json.posts) ? json.posts : []);
        setLastUpdated(Date.now());
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return; // Ignore cancelled requests
      setError("NETWORK ERROR");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [name]);

  const handleManualRefresh = useCallback(() => {
    if (cooldown || loading) return;
    fetchPosts();
    setCooldown(true);
    setTimeout(() => setCooldown(false), REFRESH_COOLDOWN_MS);
  }, [cooldown, loading, fetchPosts]);

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchPosts();

    intervalRef.current = setInterval(fetchPosts, REFRESH_INTERVAL_MS);

    // Tick every 30s so "LAST SYNC" label updates
    tickRef.current = setInterval(() => setTick((t) => t + 1), 30_000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (tickRef.current) clearInterval(tickRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [fetchPosts]);

  const handleRemove = () => onRemove(name);

  return (
    <div className="pixel-box bg-[#0d1a0d] flex flex-col min-h-[400px]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b-[3px] border-[#39ff14]">
        <div className="flex flex-col gap-1">
          <h2 className="text-[13px] text-[#39ff14] glow-green tracking-widest">
            r/{name.toUpperCase()}
          </h2>

          <div className="flex items-center gap-3 mt-1">
            {/* Status */}
            {loading ? (
              <span className="text-[8px] text-[#ffb700] blink">
                LOADING...
              </span>
            ) : error ? (
              <span className="text-[8px] text-[#ff4500]">ERROR</span>
            ) : (
              <>
                <span className="text-[8px] text-[rgba(57,255,20,0.55)]">
                  LAST SYNC:{" "}
                  {lastUpdated ? timeSince(lastUpdated) : "NEVER"}
                </span>
                <span className="text-[8px] text-[rgba(57,255,20,0.4)]">
                  //
                </span>
                <span className="text-[8px] text-[#ffb700]">
                  {posts.length} POSTS
                </span>
              </>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleManualRefresh}
            disabled={loading || cooldown}
            className="pixel-btn pixel-btn-amber text-[8px] disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label={`Refresh r/${name}`}
            title={cooldown ? "WAIT 10S BETWEEN REFRESHES" : undefined}
          >
            {cooldown ? "[WAIT]" : "[REFRESH]"}
          </button>
          <button
            onClick={handleRemove}
            className="pixel-btn pixel-btn-red text-[8px]"
            aria-label={`Remove r/${name} from dashboard`}
          >
            [X]
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {loading && (
          <div className="flex flex-col">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-3 py-2 border-b border-[rgba(57,255,20,0.12)]"
              >
                <span className="text-[9px] text-[#ffb700] skeleton-pulse shrink-0" style={{ minWidth: "2.2rem" }}>
                  [{String(i + 1).padStart(2, "0")}]
                </span>
                <div className="flex flex-col gap-2 flex-1">
                  <span className="text-[10px] text-[#39ff14] skeleton-pulse">
                    {"████████████████████████████████████████████████".slice(
                      0,
                      Math.floor(Math.random() * 20) + 25
                    )}
                  </span>
                  <span className="text-[9px] text-[rgba(57,255,20,0.4)] skeleton-pulse">
                    ▲ ████ [██] u/████████ ████ AGO
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center flex-1 p-8 gap-4">
            <p className="text-[11px] text-[#ff4500] glow-red text-center">
              ERROR:
            </p>
            <p className="text-[10px] text-[#ff4500] text-center leading-loose">
              {error}
            </p>
            <button
              onClick={handleManualRefresh}
              disabled={cooldown}
              className="pixel-btn pixel-btn-red mt-2 disabled:opacity-40"
            >
              [ RETRY ]
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="flex items-center justify-center p-8">
            <p className="text-[10px] text-[rgba(57,255,20,0.5)]">
              NO POSTS FOUND
            </p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div>
            {posts.map((post, i) => (
              <PostItem key={post.id} post={post} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {!loading && !error && posts.length > 0 && (
        <div className="px-4 py-2 border-t-[2px] border-[rgba(57,255,20,0.3)]">
          <span className="text-[8px] text-[rgba(57,255,20,0.35)]">
            AUTO-REFRESH: 5 MIN
          </span>
        </div>
      )}
    </div>
  );
}
