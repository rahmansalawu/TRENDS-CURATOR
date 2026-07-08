import { useEffect, useState } from "react";
import TrendCard from "./components/TrendCard";
import { TrendItem } from "./types";
import { RefreshCw, TrendingUp, Clock, ArrowUp, ArrowDown, Sparkles, Sliders } from "lucide-react";

export default function App() {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'trending' | 'latest'>('trending');
  const [isSynchronizing, setIsSynchronizing] = useState(false);

  // Parse search volume helper for backend ranking comparison
  const parseSearchVolume = (vol: string): number => {
    if (!vol) return 0;
    const clean = vol.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (clean.endsWith("m")) {
      return parseFloat(clean.replace("m", "")) * 1_000_000;
    }
    if (clean.endsWith("k")) {
      return parseFloat(clean.replace("k", "")) * 1_000;
    }
    const parsed = parseInt(clean, 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Perform background API fetch
  const fetchTrends = async (showLogs = false) => {
    try {
      if (showLogs) console.log("Fetching live updates from server...");
      const res = await fetch("/api/trends");
      const data = await res.json();
      if (data.trends) {
        setTrends(data.trends);
        localStorage.setItem("trendradar_cache", JSON.stringify(data.trends));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Manual Instant RSS synchronization
  const handleForceSync = async () => {
    setIsSynchronizing(true);
    try {
      const res = await fetch("/api/trends/refresh", { method: "POST" });
      const data = await res.json();
      if (data.trends) {
        setTrends(data.trends);
        localStorage.setItem("trendradar_cache", JSON.stringify(data.trends));
      }
    } catch (err) {
      console.error("Failed manual live RSS refresh:", err);
    } finally {
      setIsSynchronizing(false);
    }
  };

  useEffect(() => {
    // 1. Initial State: Quick Restore from Local Storage cache for ultra-speedy instant loads
    const cachedData = localStorage.getItem("trendradar_cache");
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          setTrends(parsed);
          setLoading(false);
        }
      } catch (err) {
        console.warn("Stale or invalid cache, falling back to network fetch", err);
      }
    }

    // 2. Fetch fresh updates from backend on mount
    fetchTrends(true);

    // 3. Keep polling in background to update as models produce summaries
    const interval = setInterval(() => fetchTrends(false), 12000);
    return () => clearInterval(interval);
  }, []);

  const getFilteredTrends = () => {
    const list = [...trends];

    if (filter === 'trending') {
      // Sort strictly by raw volume level
      return list.sort((a, b) => parseSearchVolume(b.searchVolume) - parseSearchVolume(a.searchVolume));
    }

    if (filter === 'latest') {
      // Sort strictly by modern timeline
      return list.sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
    }

    return list;
  };

  const filteredTrends = getFilteredTrends();

  // Scroll Helpers
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-gray-900 font-sans flex flex-col antialiased selection:bg-indigo-100 select-none">
      
      {/* Editorial Elegant Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-150 shadow-xs">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex flex-col justify-center">
            <h1 className="text-xl font-serif font-black tracking-tight text-gray-950 flex items-center gap-1.5">
              <span>The Radar</span>
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></div>
            </h1>
            <p className="text-[10px] text-gray-400 font-extrabold tracking-widest uppercase mt-0.5">
              Curated daily global overview
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleForceSync}
              disabled={isSynchronizing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-97 cursor-pointer transition bg-white shadow-xs"
              title="Force synchronize feed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSynchronizing ? 'animate-spin text-indigo-600' : 'text-gray-400'}`} />
              <span>{isSynchronizing ? "Updating..." : "Refresh"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Tabs Controller Block */}
      <div className="bg-white border-b border-gray-150 sticky top-16 z-15 shadow-2xs">
        <div className="max-w-2xl mx-auto flex">
          {(['trending', 'latest'] as const).map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-3 text-xs sm:text-[13px] font-extrabold uppercase tracking-widest transition-all relative cursor-pointer flex items-center justify-center gap-2 ${
                filter === f 
                  ? 'text-indigo-600 bg-indigo-50/10' 
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50/30'
              }`}
            >
              {f === 'trending' ? <TrendingUp className="w-3.5 h-3.5 text-amber-500" /> : <Clock className="w-3.5 h-3.5 text-sky-500" />}
              <span>
                {f === 'trending' ? "Trending Stories" : "Latest Updates"}
              </span>
              
              {filter === f && (
                <div className="absolute bottom-0 left-0 w-full h-[3px] bg-indigo-600"></div>
              )}
            </button>
          ))}
        </div>
      </div>



      {/* Central Clean Feed Container. Repositions structurally as the user switches between trending & latest tab states */}
      <main className={`max-w-2xl mx-auto w-full flex-1 border-l border-r border-gray-150 bg-white min-h-[60vh] transition-all duration-300 ${
        filter === 'trending' ? 'shadow-sm' : 'shadow-xs border-indigo-100/60'
      }`}>
        {loading && trends.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-36 px-4 select-none">
             <div className="w-8 h-8 border-2 border-gray-200 border-t-indigo-600 rounded-full animate-spin"></div>
             <p className="text-xs text-indigo-600 font-extrabold uppercase tracking-widest mt-4 animate-pulse">
               Updating publication roster...
             </p>
          </div>
        ) : (
          <div className="pb-32">
            {filteredTrends.length === 0 ? (
              <div className="py-28 text-center text-gray-400 text-[15px] px-6 flex flex-col items-center select-none">
                 <p className="font-bold text-gray-700 tracking-tight text-base">No developments found</p>
                 <p className="text-xs text-gray-400 mt-1 max-w-sm">
                   We couldn't connect to the news wire. Please try refreshing using the button below.
                 </p>
                 <button 
                  onClick={handleForceSync}
                  className="mt-4 px-4 py-1.5 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                 >
                   Retry Connection
                 </button>
              </div>
            ) : (
              /* Structurally switch the divider type / layout alignment based on active filter */
              <div className={`transition-all duration-300 ${
                filter === 'trending' ? 'divide-y divide-gray-150' : 'divide-y divide-dashed divide-indigo-10/70 border-l border-indigo-50/10'
              }`}>
                {filteredTrends.map((item, idx) => (
                  <TrendCard 
                    key={item.id} 
                    item={item} 
                    layout={filter} 
                    rankIndex={idx}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FLOATING QUICK JUMP CONTROLLER BAR: Lets the user jump to Top or Bottom of the editorial feed with pristine ease */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2">
        <button 
          onClick={scrollToTop}
          className="p-3 bg-white hover:bg-indigo-50 text-gray-800 hover:text-indigo-600 border border-gray-200 rounded-full shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center"
          title="Jump to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <button 
          onClick={scrollToBottom}
          className="p-3 bg-white hover:bg-indigo-50 text-gray-800 hover:text-indigo-600 border border-gray-200 rounded-full shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center"
          title="Jump to bottom"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>

      {/* Elegant Editorial Footer */}
      <footer className="bg-white border-t border-gray-150 py-12 px-4 text-center text-xs text-gray-400 select-none">
        <div className="max-w-2xl mx-auto space-y-1">
          <p className="font-serif font-black text-gray-800 text-base">The Radar</p>
          <p className="text-gray-500">Real-time world events overview parsed from Google Trends. Overviews formatted by Gemini AI.</p>
          <p className="text-[10px] mt-2 text-gray-400">© {new Date().getFullYear()} The Radar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
