export interface RssArticle {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  snippet: string;
  imageUrl?: string;
}

export interface TrendItem {
  id: string; // The keyword or ID
  keyword: string;
  searchVolume: string; // e.g. "50K+"
  publishedAt: string; // From the RSS pubDate
  articles: RssArticle[];
  imageUrl: string | null;
  // Below we populate via Gemini enriched data
  summary: string | null;
  enriched: boolean;
  frequency: number; // how many times it appeared across refreshes
  lastSeen: string;
}
