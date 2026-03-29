"use client";

import { useState, FormEvent } from "react";

interface AddSubredditProps {
  onAdd: (name: string) => void;
  existingSubreddits: string[];
}

export default function AddSubreddit({
  onAdd,
  existingSubreddits,
}: AddSubredditProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmed = value.trim();

    if (!trimmed) {
      setError("ERR: NAME CANNOT BE EMPTY");
      return;
    }

    // Strip r/ prefix if user typed it
    const cleaned = trimmed.replace(/^r\//i, "").trim();

    if (!cleaned) {
      setError("ERR: NAME CANNOT BE EMPTY");
      return;
    }

    // Validate name
    const nameRegex = /^[A-Za-z0-9_]{1,21}$/;
    if (!nameRegex.test(cleaned)) {
      setError("ERR: INVALID NAME (A-Z, 0-9, _ ONLY, MAX 21)");
      return;
    }

    // Check duplicates (case-insensitive)
    const alreadyExists = existingSubreddits.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (alreadyExists) {
      setError("ERR: SUBREDDIT ALREADY ADDED");
      return;
    }

    onAdd(cleaned);
    setValue("");
  }

  return (
    <div className="pixel-box p-4 bg-[#0d1a0d]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label
          htmlFor="subreddit-input"
          className="text-[10px] text-[#39ff14] glow-green tracking-widest"
        >
          &gt; ADD SUBREDDIT:
        </label>

        <div className="flex gap-3 items-stretch">
          <input
            id="subreddit-input"
            type="text"
            className="pixel-input flex-1"
            placeholder="r/..."
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
          />

          <button type="submit" className="pixel-btn whitespace-nowrap">
            [ ADD ]
          </button>
        </div>

        {error && (
          <p className="text-[9px] text-[#ff4500] glow-red tracking-wide">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
