import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Parser from "rss-parser";
import { GoogleGenAI } from "@google/genai";
import striptags from "striptags";
import { TrendItem, RssArticle } from "./src/types.js";

const app = express();
const PORT = 3000;

// Type assertion for Custom Item
type CustomFeed = { title: string };
type CustomItem = {
  title: string;
  link: string;
  pubDate: string;
  "ht:approx_traffic": string;
  "ht:picture": string;
  "ht:news_item": {
    "ht:news_item_title": string;
    "ht:news_item_snippet": string;
    "ht:news_item_url": string;
    "ht:news_item_source": string;
    "ht:news_item_picture"?: string;
  }[];
};

const parser = new Parser<CustomFeed, CustomItem>({
  customFields: {
    item: [
      "ht:approx_traffic",
      "ht:picture",
      "ht:news_item",
    ],
  },
});

// In-memory living list
let trendingItems: Map<string, TrendItem> = new Map();
let isFetching = false;
let isEnriching = false;
let lastFetchedRssTime = 0;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

let quotaBackoffTime = 0;

async function enrichNextItem() {
  if (isEnriching) return;
  if (Date.now() < quotaBackoffTime) return; // Skip if we are in backoff due to quota
  isEnriching = true;

  try {
    const itemsToEnrich = Array.from(trendingItems.values())
      .filter((item) => !item.enriched)
      .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()); // sort by newest seen

    if (itemsToEnrich.length > 0) {
      const item = itemsToEnrich[0]; // Take the most recent one

      console.log(`Enriching keyword: ${item.keyword}`);
      
      const prompt = `You are an editor for a clean, premium news service. Summarize the current developments for "${item.keyword}".
The current related articles are:
${item.articles.map(a => `- ${a.title}: ${a.snippet}`).join('\n')}

Using your Google Search tool, investigate the exact current situation. Write a clear, objective, and balanced 2-3 sentence summary of the news itself for a high-end publication, focusing strictly on concrete current events or official actions. No sensationalism, do not say "breaking news", and never explain why it is trending.`;

      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }]
          }
        });
        
        item.summary = response.text || "Could not generate summary.";
        item.enriched = true;
        trendingItems.set(item.id, item);
      } catch (err: any) {
        const errString = typeof err === 'string' ? err : JSON.stringify(err);
        const errMsg = err?.message || errString;
        
        if (err?.status === 429 || errMsg.includes("quota") || errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
          // Suppress loud console.error for Quota/Rate limits to prevent platform error spam
          console.log(`[Rate Limit] Backing off AI enrichment for 1 hour. Keyword: ${item.keyword}`);
          quotaBackoffTime = Date.now() + 60 * 60 * 1000; // Backoff for 1 hr
          item.summary = "Live desk currently at capacity (API Quota Exceeded).";
        } else {
          console.error(`Failed to enrich ${item.keyword}:`, err.message || err);
          item.summary = "Live desk currently unavailable.";
        }
        item.enriched = true;
        trendingItems.set(item.id, item);
      }
    }
  } catch (e) {
    console.error("Enrichment error:", e);
  } finally {
    isEnriching = false;
  }
}

async function fetchRssFeed() {
  if (isFetching) return;
  isFetching = true;
  console.log("Fetching RSS Feed...");
  try {
    const feed = await parser.parseURL("https://trends.google.com.ng/trending/rss?geo=US");
    lastFetchedRssTime = Date.now();
    
    feed.items.forEach((item) => {
      const keyword = item.title;
      // Build an ID based on keyword
      const id = keyword.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      
      let existing = trendingItems.get(id);

      const articles: RssArticle[] = [];
      const rawNewsItems = item["ht:news_item"] || [];
      const newsItemsArr = Array.isArray(rawNewsItems) ? rawNewsItems : [rawNewsItems];
      
      newsItemsArr.forEach((news) => {
        if (news && news["ht:news_item_title"]) {
          const extractText = (val: any) => {
            if (!val) return "";
            if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : String(val[0]);
            return String(val);
          };

          articles.push({
            title: striptags(extractText(news["ht:news_item_title"])),
            snippet: striptags(extractText(news["ht:news_item_snippet"])),
            link: extractText(news["ht:news_item_url"]),
            source: extractText(news["ht:news_item_source"]),
            pubDate: item.pubDate,
            imageUrl: extractText(news["ht:news_item_picture"]) || undefined,
          });
        }
      });
      
      if (existing) {
        // Update frequency and last seen
        existing.frequency += 1;
        existing.lastSeen = new Date().toISOString();
        if (existing.searchVolume !== item["ht:approx_traffic"]) {
             existing.searchVolume = item["ht:approx_traffic"] || existing.searchVolume;
        }
        
        // merge articles, avoiding duplicates by link
        const existingLinks = new Set(existing.articles.map(a => a.link));
        articles.forEach(a => {
          if (!existingLinks.has(a.link)) {
            existingLinks.add(a.link);
            existing.articles.push(a);
          }
        });
        
        trendingItems.set(id, existing);
      } else {
        // New trend
        trendingItems.set(id, {
          id,
          keyword,
          searchVolume: item["ht:approx_traffic"] || "Unknown",
          publishedAt: item.pubDate,
          articles,
          imageUrl: item["ht:picture"] || null,
          summary: null,
          enriched: false,
          frequency: 1,
          lastSeen: new Date().toISOString()
        });
      }
    });

  } catch (err) {
    console.error("Failed to fetch RSS:", err);
  } finally {
    isFetching = false;
  }
}

// Polling setup
setInterval(fetchRssFeed, 5 * 60 * 1000); // 5 mins
setInterval(enrichNextItem, 10 * 1000); // Check every 10s if we need to enrich something

// Fetch initially
fetchRssFeed();


app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/trends", (req, res) => {
  // If we haven't fetched RSS in last 60 seconds, trigger a non-blocking background refresh
  if (Date.now() - lastFetchedRssTime > 60000) {
    console.log("RSS data of 'For You' is stale. Triggering background RSS fetch...");
    fetchRssFeed().then(() => {
      enrichNextItem();
    }).catch(err => {
      console.error("Delayed background fetch failed", err);
    });
  }

  const trendsList = Array.from(trendingItems.values())
    .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
  res.json({ trends: trendsList });
});

app.post("/api/trends/refresh", async (req, res) => {
  console.log("Forced manual trends refresh triggered.");
  await fetchRssFeed();
  // Call enrich to fetch next if any
  enrichNextItem();
  
  const trendsList = Array.from(trendingItems.values())
    .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
  res.json({ trends: trendsList });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
