export interface RedditPost {
  id: string;
  title: string;
  author: string;
  url: string;
  permalink: string;
  score: number;
  numComments: number;
  created: number; // Unix timestamp
  thumbnail: string | null;
  flair: string | null;
}

