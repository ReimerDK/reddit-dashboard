"use client";

import type { RedditPost } from "@/types/reddit";

interface PostItemProps {
  post: RedditPost;
  index: number;
}

function timeAgo(unixSeconds: number): string {
  const now = Date.now() / 1000;
  const diff = Math.floor(now - unixSeconds);

  if (diff < 60) return `${diff}S AGO`;
  if (diff < 3600) return `${Math.floor(diff / 60)}M AGO`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}H AGO`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}D AGO`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}MO AGO`;
  return `${Math.floor(diff / 31536000)}Y AGO`;
}

function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + "...";
}

function formatScore(score: number): string {
  if (score >= 1000000) return `${(score / 1000000).toFixed(1)}M`;
  if (score >= 1000) return `${(score / 1000).toFixed(1)}K`;
  return String(score);
}

function safeRedditUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    if (!parsed.hostname.endsWith("reddit.com")) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export default function PostItem({ post, index }: PostItemProps) {
  const indexStr = String(index + 1).padStart(2, "0");
  const safeHref = safeRedditUrl(post.permalink);

  if (!safeHref) return null;

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="post-row flex items-start gap-3 px-3 py-2 border-b border-[rgba(57,255,20,0.12)] cursor-pointer select-none no-underline"
      aria-label={`Open post: ${post.title}`}
    >
      {/* Index */}
      <span
        className="text-[9px] text-[#ffb700] shrink-0 mt-[2px] font-pixel"
        style={{ minWidth: "2.2rem" }}
      >
        [{indexStr}]
      </span>

      {/* Main content */}
      <div className="flex flex-col gap-[6px] flex-1 min-w-0">
        {/* Title */}
        <span className="text-[10px] text-[#39ff14] leading-[1.5] break-words">
          {truncate(post.title, 80)}
        </span>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {/* Score */}
          <span className="text-[9px] text-[#39ff14] glow-green shrink-0">
            ▲ {formatScore(post.score)}
          </span>

          {/* Comments */}
          <span className="text-[9px] text-[#00e5ff] shrink-0">
            [{post.numComments}]
          </span>

          {/* Author */}
          <span className="text-[9px] text-[rgba(57,255,20,0.55)] shrink-0 truncate max-w-[120px]">
            u/{post.author}
          </span>

          {/* Time */}
          <span className="text-[9px] text-[rgba(57,255,20,0.4)] shrink-0">
            {timeAgo(post.created)}
          </span>

          {/* Flair */}
          {post.flair && (
            <span className="text-[8px] text-[#ffb700] border border-[#ffb700] px-1 shrink-0 max-w-[100px] truncate">
              {post.flair.toUpperCase()}
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
