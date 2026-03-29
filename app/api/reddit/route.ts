import { NextRequest, NextResponse } from "next/server";
import type { RedditPost } from "@/types/reddit";

export const dynamic = "force-dynamic";

interface RedditChild {
  kind: string;
  data: {
    id: string;
    title: string;
    author: string;
    url: string;
    permalink: string;
    score: number;
    num_comments: number;
    created_utc: number;
    thumbnail: string;
    link_flair_text: string | null;
  };
}

interface RedditResponse {
  data: {
    children: RedditChild[];
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const subreddit = searchParams.get("subreddit");

  if (!subreddit) {
    return NextResponse.json(
      { error: "SUBREDDIT PARAM REQUIRED" },
      { status: 400 }
    );
  }

  // Validate subreddit name (alphanumeric + underscore, 1-21 chars)
  const nameRegex = /^[A-Za-z0-9_]{1,21}$/;
  if (!nameRegex.test(subreddit)) {
    return NextResponse.json(
      { error: "INVALID SUBREDDIT NAME" },
      { status: 400 }
    );
  }

  const redditUrl = `https://www.reddit.com/r/${subreddit}/new.json?limit=10`;

  try {
    const timeout = AbortSignal.timeout(8000); // 8-second timeout
    const response = await fetch(redditUrl, {
      cache: "no-store",
      signal: timeout,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
      next: { revalidate: 0 },
    });

    if (response.status === 404) {
      return NextResponse.json(
        { error: "SUBREDDIT NOT FOUND" },
        { status: 404 }
      );
    }

    if (response.status === 403) {
      return NextResponse.json(
        { error: "SUBREDDIT IS PRIVATE OR BANNED" },
        { status: 403 }
      );
    }

    if (response.status === 429) {
      return NextResponse.json(
        { error: "RATE LIMITED — TRY AGAIN LATER" },
        { status: 429 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: `REDDIT ERROR: HTTP ${response.status}` },
        { status: response.status }
      );
    }

    const json: RedditResponse = await response.json();

    if (!json?.data?.children) {
      return NextResponse.json(
        { error: "INVALID RESPONSE FROM REDDIT" },
        { status: 502 }
      );
    }

    const posts: RedditPost[] = json.data.children
      .filter((child) => child.kind === "t3")
      .map((child) => {
        const d = child.data;
        const thumbnail =
          d.thumbnail &&
          d.thumbnail !== "self" &&
          d.thumbnail !== "default" &&
          d.thumbnail !== "nsfw" &&
          d.thumbnail !== "spoiler" &&
          d.thumbnail.startsWith("http")
            ? d.thumbnail
            : null;

        return {
          id: d.id,
          title: d.title,
          author: d.author,
          url: d.url,
          permalink: `https://www.reddit.com${d.permalink}`,
          score: d.score,
          numComments: d.num_comments,
          created: d.created_utc,
          thumbnail,
          flair: d.link_flair_text ?? null,
        };
      });

    return NextResponse.json({ posts }, { status: 200 });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    console.error("[API/reddit] fetch error:", err);
    return NextResponse.json(
      { error: isTimeout ? "REQUEST TIMED OUT — TRY AGAIN" : "NETWORK ERROR — COULD NOT REACH REDDIT" },
      { status: 503 }
    );
  }
}
