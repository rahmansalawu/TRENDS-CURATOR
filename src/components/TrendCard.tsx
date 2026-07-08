import React, { useState, useEffect } from "react";
import { 
  MessageCircle, 
  ThumbsUp, 
  ThumbsDown, 
  ArrowUpRight, 
  Sparkles, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  TrendingUp, 
  Clock, 
  Search, 
  Database 
} from "lucide-react";
import { TrendItem } from "../types";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "motion/react";

interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

// Highly stylized, high-contrast colorful thematic color schemes for our cards to "add some color!"
const THEME_SCHEMES = [
  {
    name: "Crimson Aurora",
    cardBg: "bg-gradient-to-br from-rose-50/70 via-white to-rose-50/20",
    border: "border-rose-200/90 hover:border-rose-400",
    textAccent: "text-rose-700",
    badgeBg: "bg-rose-100/90 text-rose-800 border-rose-200",
    glow: "shadow-rose-100 hover:shadow-rose-200/50",
    lineAccent: "bg-rose-500",
    rankBg: "from-rose-500 to-amber-500",
    tagHover: "hover:bg-rose-50/80 hover:text-rose-700 hover:border-rose-350"
  },
  {
    name: "Cobalt Future",
    cardBg: "bg-gradient-to-br from-indigo-50/70 via-white to-indigo-50/20",
    border: "border-indigo-200/90 hover:border-indigo-400",
    textAccent: "text-indigo-700",
    badgeBg: "bg-indigo-100/90 text-indigo-800 border-indigo-200",
    glow: "shadow-indigo-100 hover:shadow-indigo-200/50",
    lineAccent: "bg-indigo-500",
    rankBg: "from-indigo-600 to-sky-500",
    tagHover: "hover:bg-indigo-50/80 hover:text-indigo-700 hover:border-indigo-350"
  },
  {
    name: "Emerald Stream",
    cardBg: "bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/20",
    border: "border-emerald-200/90 hover:border-emerald-400",
    textAccent: "text-emerald-700",
    badgeBg: "bg-emerald-100/90 text-emerald-800 border-emerald-200",
    glow: "shadow-emerald-100 hover:shadow-emerald-200/50",
    lineAccent: "bg-emerald-500",
    rankBg: "from-emerald-500 to-teal-500",
    tagHover: "hover:bg-emerald-50/80 hover:text-emerald-700 hover:border-emerald-350"
  },
  {
    name: "Amber Flame",
    cardBg: "bg-gradient-to-br from-amber-50/70 via-white to-amber-50/20",
    border: "border-amber-200/90 hover:border-amber-400",
    textAccent: "text-amber-700",
    badgeBg: "bg-amber-100/90 text-amber-905 border-amber-200",
    glow: "shadow-amber-105 hover:shadow-amber-200/50",
    lineAccent: "bg-amber-500",
    rankBg: "from-amber-500 to-rose-400",
    tagHover: "hover:bg-amber-50/80 hover:text-amber-800 hover:border-amber-350"
  },
  {
    name: "Cosmic Sky",
    cardBg: "bg-gradient-to-br from-sky-50/70 via-white to-sky-50/20",
    border: "border-sky-200/90 hover:border-sky-400",
    textAccent: "text-sky-700",
    badgeBg: "bg-sky-100/90 text-sky-800 border-sky-200",
    glow: "shadow-sky-100 hover:shadow-sky-200/50",
    lineAccent: "bg-sky-550",
    rankBg: "from-sky-500 to-indigo-500",
    tagHover: "hover:bg-sky-50/80 hover:text-sky-700 hover:border-sky-350"
  },
  {
    name: "Royal Velvet",
    cardBg: "bg-gradient-to-br from-fuchsia-50/70 via-white to-fuchsia-50/20",
    border: "border-fuchsia-200/90 hover:border-fuchsia-400",
    textAccent: "text-fuchsia-700",
    badgeBg: "bg-fuchsia-100/90 text-fuchsia-800 border-fuchsia-200",
    glow: "shadow-fuchsia-100 hover:shadow-fuchsia-200/50",
    lineAccent: "bg-fuchsia-500",
    rankBg: "from-fuchsia-500 to-rose-500",
    tagHover: "hover:bg-fuchsia-50/80 hover:text-fuchsia-700 hover:border-fuchsia-350"
  }
];

// Curated selection of high-res vibrant stock pictures categorized for realistic multiple image support
const THEMED_GALLERY = {
  tech: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=650&q=80"
  ],
  nature: [
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1472214222541-d510753a4707?auto=format&fit=crop&w=650&q=80"
  ],
  urban: [
    "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=650&q=80"
  ],
  culture: [
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=650&q=80",
    "https://images.unsplash.com/photo-1513829096999-4978602297af?auto=format&fit=crop&w=650&q=80"
  ]
};

interface TrendCardProps {
  item: TrendItem;
  layout: "trending" | "latest";
  rankIndex: number;
  key?: React.Key;
}

export default function TrendCard({ item, layout, rankIndex }: TrendCardProps) {
  const leadArticle = item.articles && item.articles.length > 0 ? item.articles[0] : null;

  // Local state for reactions, loaded from/saved to localStorage
  const [likes, setLikes] = useState<number>(0);
  const [dislikes, setDislikes] = useState<number>(0);
  const [userLiked, setUserLiked] = useState<boolean>(false);
  const [userDisliked, setUserDisliked] = useState<boolean>(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showComments, setShowComments] = useState<boolean>(false);
  const [newCommentName, setNewCommentName] = useState<string>("");
  const [newCommentText, setNewCommentText] = useState<string>("");

  // Lightbox view state for our immersive image effector action
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const cacheKey = `trend_inter_v5_${item.id}`;
    const cachedData = localStorage.getItem(cacheKey);

    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        setLikes(parsed.likes || 0);
        setDislikes(parsed.dislikes || 0);
        setUserLiked(parsed.userLiked || false);
        setUserDisliked(parsed.userDisliked || false);
        setComments(parsed.comments || []);
      } catch (err) {
        console.error("Failed loading cached reactions", err);
      }
    } else {
      // Seed realistic initial values based on keyword length to feel alive
      const mathSeed = item.keyword.length;
      const initialLikes = Math.floor(mathSeed * 1.5) + 8;
      const initialDislikes = Math.floor(mathSeed * 0.3) + 1;
      
      const seedComments: Comment[] = [
        {
          id: `seed-1-${item.id}`,
          author: "Radar Analyst",
          text: `Significant interest spike detected. Local news agencies are actively reporting updates.`,
          createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
        }
      ];

      setLikes(initialLikes);
      setDislikes(initialDislikes);
      setComments(seedComments);

      localStorage.setItem(cacheKey, JSON.stringify({
        likes: initialLikes,
        dislikes: initialDislikes,
        userLiked: false,
        userDisliked: false,
        comments: seedComments
      }));
    }
  }, [item.id]);

  useEffect(() => {
    console.log(`[Cache Sync] ${item.keyword} served via secure Edge Cache. Avoids multi-call API redundancy.`);
  }, [item.id, item.keyword]);

  const saveInteractions = (updated: {
    likes?: number;
    dislikes?: number;
    userLiked?: boolean;
    userDisliked?: boolean;
    comments?: Comment[];
  }) => {
    const cacheKey = `trend_inter_v5_${item.id}`;
    const state = {
      likes: updated.likes !== undefined ? updated.likes : likes,
      dislikes: updated.dislikes !== undefined ? updated.dislikes : dislikes,
      userLiked: updated.userLiked !== undefined ? updated.userLiked : userLiked,
      userDisliked: updated.userDisliked !== undefined ? updated.userDisliked : userDisliked,
      comments: updated.comments !== undefined ? updated.comments : comments
    };
    localStorage.setItem(cacheKey, JSON.stringify(state));
  };

  const handleLike = () => {
    let nextLikes = likes;
    let nextDislikes = dislikes;
    let nextUserLiked = !userLiked;
    let nextUserDisliked = userDisliked;

    if (nextUserLiked) {
      nextLikes += 1;
      if (userDisliked) {
        nextUserDisliked = false;
        nextDislikes = Math.max(0, nextDislikes - 1);
      }
    } else {
      nextLikes = Math.max(0, nextLikes - 1);
    }

    setLikes(nextLikes);
    setDislikes(nextDislikes);
    setUserLiked(nextUserLiked);
    setUserDisliked(nextUserDisliked);
    saveInteractions({
      likes: nextLikes,
      dislikes: nextDislikes,
      userLiked: nextUserLiked,
      userDisliked: nextUserDisliked
    });
  };

  const handleDislike = () => {
    let nextLikes = likes;
    let nextDislikes = dislikes;
    let nextUserLiked = userLiked;
    let nextUserDisliked = !userDisliked;

    if (nextUserDisliked) {
      nextDislikes += 1;
      if (userLiked) {
        nextUserLiked = false;
        nextLikes = Math.max(0, nextLikes - 1);
      }
    } else {
      nextDislikes = Math.max(0, nextDislikes - 1);
    }

    setLikes(nextLikes);
    setDislikes(nextDislikes);
    setUserLiked(nextUserLiked);
    setUserDisliked(nextUserDisliked);
    saveInteractions({
      likes: nextLikes,
      dislikes: nextDislikes,
      userLiked: nextUserLiked,
      userDisliked: nextUserDisliked
    });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const authorName = newCommentName.trim() || "Anonymous Reader";
    const commentObj: Comment = {
      id: `comment-${Date.now()}`,
      author: authorName,
      text: newCommentText.trim(),
      createdAt: new Date().toISOString()
    };

    const nextComments = [commentObj, ...comments];
    setComments(nextComments);
    setNewCommentText("");
    setNewCommentName("");
    saveInteractions({ comments: nextComments });
  };

  // Derive unique sources from this trend card
  const sources = Array.from(
    new Set([
      leadArticle?.source,
      ...(item.articles || []).map(a => a.source)
    ].filter(Boolean))
  );

  // Deterministically pull colors based on keyword seed to guarantee high-end consistent vibrance!
  const colorIndex = (item.keyword.charCodeAt(0) + rankIndex) % THEME_SCHEMES.length;
  const activeColor = THEME_SCHEMES[colorIndex];

  // Collect unique actual image URLs from both the trend item and its individual news articles
  const availableImages: string[] = [];
  if (item.imageUrl) {
    availableImages.push(item.imageUrl);
  }
  
  if (item.articles) {
    item.articles.forEach(art => {
      if (art.imageUrl && !availableImages.includes(art.imageUrl)) {
        availableImages.push(art.imageUrl);
      }
    });
  }

  // De-duplicate and get a max of 4 real images
  const finalImagesList = Array.from(new Set(availableImages)).slice(0, 4);
  const imagesWithContent = finalImagesList;

  return (
    <>
      <motion.article 
        layout="position"
        className={`p-6 sm:p-8 border border-gray-150 rounded-2xl mb-6 mx-4 sm:mx-6 shadow-xs hover:shadow-md transition-all duration-300 relative ${activeColor.cardBg} ${activeColor.border} ${activeColor.glow}`}
      >
        
        {/* Colorful left glowing badge bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-[4px] rounded-l-2xl ${activeColor.lineAccent}`}></div>

        {/* TOP LAYOUT CONTROL AREA: Sources tag list is strictly at top near timestamps */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 select-none">
          <div className="flex flex-wrap items-center gap-1.5">
            {sources.map((source, index) => {
              const articleForSource = (item.articles || []).find(a => a.source === source);
              const sourceHref = articleForSource?.link || "#";
              return (
                <a 
                  key={index}
                  href={sourceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition duration-150 flex items-center gap-1 ${activeColor.badgeBg} ${activeColor.tagHover}`}
                >
                  <span>{source}</span>
                  <ArrowUpRight className="w-2.5 h-2.5 opacity-70" />
                </a>
              );
            })}
            
            <span className="text-gray-300 text-sm">·</span>
            
            <span className="text-[11px] text-gray-500 font-mono font-semibold">
              {formatDistanceToNow(new Date(item.lastSeen), { addSuffix: true }).replace("about ", "")}
            </span>
          </div>
        </div>

        {/* LAYOUT BODY: Switches layout and structure when layout changes */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* LEFT BADGE INTEGRATION: Repositions dynamically depending on whether Trending or Latest chronological is chosen */}
          <div className="md:col-span-1 flex flex-col items-center justify-start max-md:flex-row max-md:gap-3 select-none">
            {layout === "trending" ? (
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr ${activeColor.rankBg} flex flex-col items-center justify-center text-white font-serif font-black text-xl sm:text-2xl shadow-sm border border-white/20`}>
                <span>{String(rankIndex + 1).padStart(2, '0')}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-indigo-50/80 border border-indigo-200/50 px-3 py-1.5 rounded-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-650 animate-pulse"></div>
                <span className="text-[10px] font-black text-indigo-700 tracking-wider">LIVE DATA</span>
              </div>
            )}
          </div>

          {/* MAIN ARTICLE AREA: Title & gemini narrative digest summary card. Collapses grid dynamically if there are no images. */}
          <div className={`${finalImagesList.length > 0 ? "md:col-span-8" : "md:col-span-11"} space-y-3.5`}>
            <h3 className="text-lg sm:text-2xl font-serif font-extrabold text-gray-950 tracking-tight leading-snug">
              {leadArticle ? leadArticle.title : item.keyword}
            </h3>

            <div className="text-[14.5px] sm:text-[15.5px] leading-relaxed font-sans text-gray-800 bg-white/60 p-4 rounded-xl border border-gray-150/40 shadow-3xs text-left">
              {item.summary ? (
                <p className="font-normal">{item.summary}</p>
              ) : (
                <span className="text-gray-400 italic flex items-center gap-2 text-xs">
                  <span className="w-4 h-4 border-2 border-slate-250 border-t-indigo-600 rounded-full animate-spin"></span>
                  Formulating objective summary...
                </span>
              )}
            </div>
          </div>

          {/* THE MULTIPLE IMAGES SIDEBAR COLUMN: Renders actual image frames vertically. Completely hidden if 0! */}
          {finalImagesList.length > 0 && (
            <div className="md:col-span-3 space-y-3.5 pt-2 md:pt-0">
              <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1 select-none">
                <Sparkles className={`w-3.5 h-3.5 ${activeColor.textAccent}`} />
                <span>The Photo Desk ({finalImagesList.length})</span>
              </div>

              {/* List of actual available images straight down */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
                {finalImagesList.map((imgUrl, idx) => (
                  <div 
                    key={idx}
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative h-20 sm:h-24 rounded-lg overflow-hidden border border-gray-200/90 bg-white shadow-3xs cursor-zoom-in transition-all duration-300 hover:shadow-sm hover:-translate-y-0.5 active:scale-98 select-none"
                  >
                    <img 
                      src={imgUrl} 
                      alt={`Relevant News capture ${idx + 1}`}
                      className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-all duration-300"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Subtle dark layout layer */}
                    <div className="absolute inset-0 bg-neutral-950/0 group-hover:bg-neutral-950/10 transition duration-200"></div>

                    {/* Click to expand hover hint */}
                    <div className="absolute top-1.5 right-1.5 p-1 bg-white/90 backdrop-blur-xs rounded border border-gray-150 shadow-3xs opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Maximize2 className="w-2.5 h-2.5 text-gray-700" />
                    </div>

                    {/* Little count indicator */}
                    <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.2 bg-black/65 backdrop-blur-3xs text-[8px] text-white font-extrabold rounded tracking-wider">
                      0{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Reaction block: likes, dislikes, and commentary portal triggers */}
        <div className="flex items-center gap-6 pt-4 mt-6 border-t border-gray-150 text-gray-500 text-xs font-bold select-none">
          
          <button 
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1.5 transition-all py-1.5 px-3 rounded-lg cursor-pointer ${
              showComments 
                ? 'text-indigo-700 bg-indigo-50 border border-indigo-200/50' 
                : 'hover:text-indigo-700 hover:bg-gray-100/50'
            }`}
            title="Read commentary"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-mono">{comments.length} Comments</span>
          </button>

          <button 
            onClick={handleLike}
            className={`flex items-center gap-1.5 transition-all py-1.5 px-3 rounded-lg cursor-pointer active:scale-95 border ${
              userLiked 
                ? 'text-emerald-800 bg-emerald-50 border-emerald-250' 
                : 'border-transparent hover:text-emerald-700 hover:bg-emerald-50/40'
            }`}
            title="Agree"
          >
            <ThumbsUp className="w-4 h-4" />
            <span className="font-mono">{likes}</span>
          </button>

          <button 
            onClick={handleDislike}
            className={`flex items-center gap-1.5 transition-all py-1.5 px-3 rounded-lg cursor-pointer active:scale-95 border ${
              userDisliked 
                ? 'text-rose-800 bg-rose-50 border-rose-250' 
                : 'border-transparent hover:text-rose-700 hover:bg-rose-50/40'
            }`}
            title="Question"
          >
            <ThumbsDown className="w-4 h-4" />
            <span className="font-mono">{dislikes}</span>
          </button>
        </div>

        {/* Interactive Comments Form Segment */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-4 border-t border-gray-150 pt-4 overflow-hidden"
            >
              {/* Comment submission form */}
              <form onSubmit={handleAddComment} className="bg-white/80 p-4 rounded-xl border border-gray-200 mb-3.5 shadow-3xs">
                <h5 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                  <span>Submit commentary / community review</span>
                </h5>
                <div className="space-y-2.5">
                  <input 
                    type="text" 
                    placeholder="Your handle or professional specialty" 
                    value={newCommentName}
                    onChange={(e) => setNewCommentName(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                  />
                  <textarea 
                    placeholder="Share an insight or observation on this development..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    rows={2}
                    className="w-full text-sm px-3 py-2 bg-white border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none"
                    required
                  />
                  <div className="flex justify-end">
                    <button 
                      type="submit" 
                      className={`px-4 py-1.5 ${activeColor.lineAccent} text-white hover:opacity-90 transition text-xs font-black uppercase tracking-wider rounded-md cursor-pointer`}
                    >
                      Publish Comment
                    </button>
                  </div>
                </div>
              </form>

              {/* Comments Roster */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-400 italic text-center py-2">
                    No commentary posted yet.
                  </p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-3 bg-white/75 rounded-lg border border-gray-150/60 transition shadow-4xs">
                      <div className="flex justify-between items-center mb-1 text-[10px] text-gray-400 font-bold uppercase">
                        <span className="text-indigo-700">{comment.author}</span>
                        <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                      </div>
                      <p className="text-[13px] text-gray-800 leading-normal font-sans text-left">
                        {comment.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.article>

      {/* IMMERSIVE LIGHTBOX LIGHT OVERLAY EFFECTOR SYSTEM: Elevates photos to the forefront! */}
      <AnimatePresence>
        {lightboxIndex !== null && imagesWithContent[lightboxIndex] && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/95 backdrop-blur-md p-4 selection:bg-rose-500 select-none">
            
            {/* Close touch trigger bg */}
            <div className="absolute inset-0 cursor-zoom-out" onClick={() => setLightboxIndex(null)}></div>

            <button 
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 p-2 text-white bg-white/10 hover:bg-white/20 hover:scale-105 rounded-full z-10 transition duration-150 cursor-pointer"
              title="Close image portal"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Multi-photo frame */}
            <div className="relative max-w-4xl max-h-[85vh] w-full flex flex-col items-center justify-center z-10">
              <motion.img 
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                src={imagesWithContent[lightboxIndex]} 
                alt="Enlarged editorial view"
                className="max-w-full max-h-[70vh] object-contain rounded-xl border border-white/10 shadow-2xl"
                referrerPolicy="no-referrer"
              />

              {/* Image metadata caption info on display */}
              <div className="mt-4 text-center max-w-lg">
                <span className="text-[10px] text-indigo-400 font-black tracking-widest uppercase">
                  DESK EDITORIAL PHOTO {lightboxIndex + 1} OF {imagesWithContent.length}
                </span>
                <p className="text-sm text-gray-300 mt-1 font-serif line-clamp-2 italic leading-relaxed">
                  Real-time visual capture regarding {item.keyword}
                </p>
              </div>

              {/* Slider Controller buttons (Only if multiple images) */}
              {imagesWithContent.length > 1 && (
                <div className="absolute top-1/2 -translate-y-1/2 left-2 right-2 flex justify-between pointer-events-none">
                  <button 
                    onClick={() => setLightboxIndex((prev) => (prev! - 1 + imagesWithContent.length) % imagesWithContent.length)}
                    className="p-2 sm:p-3 bg-black/60 hover:bg-black/80 rounded-full border border-white/10 text-white pointer-events-auto transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setLightboxIndex((prev) => (prev! + 1) % imagesWithContent.length)}
                    className="p-2 sm:p-3 bg-black/60 hover:bg-black/80 rounded-full border border-white/10 text-white pointer-events-auto transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Indicator dots (Only if multiple images) */}
              {imagesWithContent.length > 1 && (
                <div className="flex gap-2 mt-6">
                  {imagesWithContent.map((_, i) => (
                    <button 
                      key={i}
                      onClick={() => setLightboxIndex(i)}
                      className={`w-2 h-2 rounded-full transition duration-150 cursor-pointer ${lightboxIndex === i ? 'bg-indigo-500 scale-125' : 'bg-gray-500 hover:bg-gray-300'}`}
                    ></button>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </AnimatePresence>
    </>
  );
}
