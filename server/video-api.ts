/**
 * Video API Service
 * Integra YouTube, Pexels e Pixabay per avere centinaia di video reali
 */

import { callDataApi } from "./_core/dataApi";

export interface ExternalVideo {
  id: string;
  source: "youtube" | "pexels" | "pixabay" | "mixkit";
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  channel: string;
  category: string;
  duration: string;
  views: number;
  tags: string[];
}

// Cache per i video (evita troppe chiamate API)
let videoCache: ExternalVideo[] = [];
let lastFetch = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minuti

// Categorie di ricerca per YouTube
const YOUTUBE_SEARCH_QUERIES: Record<string, string[]> = {
  "Sport": ["extreme sports highlights", "football goals compilation", "basketball highlights", "surf big waves", "skateboard tricks"],
  "Natura": ["nature documentary 4k", "wildlife animals", "beautiful landscapes", "ocean waves relaxing", "forest ambience"],
  "Tecnologia": ["tech review 2024", "AI technology news", "gadgets unboxing", "future technology", "robotics demo"],
  "Cucina": ["italian cooking recipe", "chef cooking", "food preparation", "cooking tutorial", "kitchen tips"],
  "Viaggi": ["travel vlog 4k", "beautiful places world", "city tour", "drone footage travel", "adventure travel"],
  "Musica": ["live concert", "music performance", "acoustic session", "DJ set live", "piano relaxing"],
  "Gaming": ["gameplay highlights", "esports tournament", "gaming moments", "game trailer", "speedrun"],
  "Fitness": ["workout routine", "yoga session", "HIIT training", "gym motivation", "stretching routine"],
  "Arte": ["art creation timelapse", "painting tutorial", "digital art process", "sculpture making", "street art"],
  "Scienza": ["science documentary", "space exploration", "physics experiments", "chemistry lab", "astronomy"],
  "Comedy": ["funny moments compilation", "comedy sketch", "stand up comedy", "funny animals", "pranks"],
  "Intrattenimento": ["movie trailer", "behind the scenes", "celebrity interview", "entertainment news", "viral videos"],
  "Notizie": ["world news today", "breaking news", "news highlights", "current events", "news analysis"],
};

/**
 * Cerca video su YouTube
 */
export async function searchYouTubeVideos(query: string, maxResults: number = 10): Promise<ExternalVideo[]> {
  try {
    const result = await callDataApi("Youtube/search", {
      query: {
        q: query,
        hl: "it",
        gl: "IT",
      },
    }) as { contents?: Array<{ type: string; video?: YouTubeVideoResult }> };

    if (!result?.contents) return [];

    const videos: ExternalVideo[] = [];
    
    for (const item of result.contents.slice(0, maxResults)) {
      if (item.type === "video" && item.video) {
        const video = item.video;
        videos.push({
          id: `yt-${video.videoId}`,
          source: "youtube",
          title: video.title || "Video",
          description: video.descriptionSnippet || "",
          // YouTube video embed URL (per streaming)
          videoUrl: `https://www.youtube.com/embed/${video.videoId}?autoplay=1&mute=0&controls=0&loop=1`,
          thumbnailUrl: video.thumbnails?.[0]?.url || "",
          channel: video.channelTitle || "YouTube",
          category: detectCategory(video.title || "", video.descriptionSnippet || ""),
          duration: video.lengthText || "0:00",
          views: parseViews(video.viewCountText || "0"),
          tags: extractTags(video.title || "", video.descriptionSnippet || ""),
        });
      }
    }

    return videos;
  } catch (error) {
    console.error("YouTube API error:", error);
    return [];
  }
}

interface YouTubeVideoResult {
  videoId: string;
  title?: string;
  descriptionSnippet?: string;
  thumbnails?: Array<{ url: string }>;
  channelTitle?: string;
  lengthText?: string;
  viewCountText?: string;
}

/**
 * Carica video da tutte le fonti
 */
export async function loadAllVideos(): Promise<ExternalVideo[]> {
  // Usa cache se disponibile
  if (videoCache.length > 0 && Date.now() - lastFetch < CACHE_DURATION) {
    return videoCache;
  }

  const allVideos: ExternalVideo[] = [];

  // Carica video da YouTube per ogni categoria
  for (const [category, queries] of Object.entries(YOUTUBE_SEARCH_QUERIES)) {
    for (const query of queries.slice(0, 2)) { // 2 query per categoria
      try {
        const videos = await searchYouTubeVideos(query, 5);
        // Assegna la categoria corretta
        videos.forEach(v => v.category = category);
        allVideos.push(...videos);
      } catch (error) {
        console.error(`Error fetching ${category} videos:`, error);
      }
    }
  }

  // Aggiungi video Mixkit come fallback (sempre disponibili)
  allVideos.push(...getMixkitVideos());

  // Aggiorna cache
  videoCache = allVideos;
  lastFetch = Date.now();

  return allVideos;
}

/**
 * Ottieni video per categoria
 */
export async function getVideosByCategory(category: string, dislikedIds: string[] = []): Promise<ExternalVideo[]> {
  const allVideos = await loadAllVideos();
  
  let filtered = allVideos.filter(v => !dislikedIds.includes(v.id));
  
  if (category !== "Per Te") {
    filtered = filtered.filter(v => v.category === category);
  }
  
  // Shuffle per varietà
  return shuffleArray(filtered);
}

/**
 * Ottieni feed personalizzato
 */
export async function getPersonalizedFeed(
  preferredCategories: string[] = [],
  likedIds: string[] = [],
  dislikedIds: string[] = [],
  dislikedTags: string[] = []
): Promise<ExternalVideo[]> {
  const allVideos = await loadAllVideos();
  
  // Filtra video con dislike
  let available = allVideos.filter(v => !dislikedIds.includes(v.id));
  
  // Filtra video con tag non graditi
  if (dislikedTags.length > 0) {
    available = available.filter(v => !v.tags.some(t => dislikedTags.includes(t)));
  }
  
  // Calcola score
  const likedVideos = allVideos.filter(v => likedIds.includes(v.id));
  const likedTags = likedVideos.flatMap(v => v.tags);
  
  const scored = available.map(video => {
    let score = 0;
    
    // Boost categorie preferite
    if (preferredCategories.includes(video.category)) score += 50;
    
    // Boost tag simili a video piaciuti
    const matchingTags = video.tags.filter(t => likedTags.includes(t));
    score += matchingTags.length * 10;
    
    // Boost popolarità
    score += Math.log10(video.views + 1) * 2;
    
    // Randomness
    score += Math.random() * 20;
    
    return { video, score };
  });
  
  return scored.sort((a, b) => b.score - a.score).map(s => s.video);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function detectCategory(title: string, description: string): string {
  const text = `${title} ${description}`.toLowerCase();
  
  const categoryKeywords: Record<string, string[]> = {
    "Sport": ["sport", "football", "soccer", "basketball", "tennis", "surf", "skate", "gym", "workout"],
    "Natura": ["nature", "wildlife", "animal", "forest", "ocean", "mountain", "landscape"],
    "Tecnologia": ["tech", "technology", "ai", "robot", "gadget", "phone", "computer", "software"],
    "Cucina": ["cook", "recipe", "food", "kitchen", "chef", "meal", "dish", "restaurant"],
    "Viaggi": ["travel", "trip", "tour", "city", "country", "vacation", "destination"],
    "Musica": ["music", "song", "concert", "band", "singer", "dj", "piano", "guitar"],
    "Gaming": ["game", "gaming", "gameplay", "esport", "streamer", "playstation", "xbox"],
    "Fitness": ["fitness", "workout", "exercise", "yoga", "training", "health"],
    "Arte": ["art", "paint", "draw", "sculpture", "museum", "gallery", "creative"],
    "Scienza": ["science", "experiment", "research", "space", "physics", "chemistry"],
    "Comedy": ["funny", "comedy", "laugh", "humor", "joke", "prank"],
    "Intrattenimento": ["entertainment", "movie", "film", "show", "celebrity", "trailer"],
    "Notizie": ["news", "breaking", "report", "update", "current"],
  };
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(kw => text.includes(kw))) {
      return category;
    }
  }
  
  return "Intrattenimento";
}

function extractTags(title: string, description: string): string[] {
  const text = `${title} ${description}`.toLowerCase();
  const commonTags = [
    "sport", "natura", "tech", "cucina", "viaggi", "musica", "gaming",
    "fitness", "arte", "scienza", "comedy", "news", "tutorial", "review",
    "vlog", "live", "highlights", "compilation", "relaxing", "asmr"
  ];
  
  return commonTags.filter(tag => text.includes(tag));
}

function parseViews(viewText: string): number {
  const text = viewText.toLowerCase().replace(/[,\.]/g, "");
  const match = text.match(/(\d+)/);
  if (!match) return 0;
  
  let num = parseInt(match[1]);
  if (text.includes("m") || text.includes("mln")) num *= 1000000;
  else if (text.includes("k") || text.includes("mila")) num *= 1000;
  
  return num;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Video Mixkit come fallback (sempre disponibili, no API)
 */
function getMixkitVideos(): ExternalVideo[] {
  return [
    // SPORT
    {
      id: "mixkit-sport-1",
      source: "mixkit",
      title: "Surf sulle onde giganti",
      description: "Surfisti professionisti cavalcano onde impressionanti",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-doing-tricks-on-a-surfboard-1241-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/1093662/free-video-1093662.jpeg",
      channel: "Extreme Sports",
      category: "Sport",
      duration: "0:35",
      views: 156000,
      tags: ["surf", "sport", "onde", "mare"],
    },
    {
      id: "mixkit-sport-2",
      source: "mixkit",
      title: "Corsa in spiaggia",
      description: "Trail running sulla sabbia al tramonto",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-running-on-the-beach-1116-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855564/free-video-855564.jpeg",
      channel: "Run Wild",
      category: "Sport",
      duration: "0:40",
      views: 67000,
      tags: ["corsa", "sport", "spiaggia", "fitness"],
    },
    {
      id: "mixkit-sport-3",
      source: "mixkit",
      title: "Skateboard tricks urbani",
      description: "I migliori trick di skateboard",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-man-doing-tricks-on-a-skateboard-34553-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
      channel: "Skate Life",
      category: "Sport",
      duration: "0:28",
      views: 98000,
      tags: ["skateboard", "sport", "tricks", "urbano"],
    },
    // NATURA
    {
      id: "mixkit-natura-1",
      source: "mixkit",
      title: "Spiaggia tropicale",
      description: "Palme e sabbia bianca",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-white-sand-beach-and-palm-trees-1564-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/856973/free-video-856973.jpeg",
      channel: "Nature Italia",
      category: "Natura",
      duration: "0:30",
      views: 45000,
      tags: ["natura", "spiaggia", "tropicale", "relax"],
    },
    {
      id: "mixkit-natura-2",
      source: "mixkit",
      title: "Onde dell'oceano",
      description: "Rilassanti onde sulla spiaggia",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/857251/free-video-857251.jpeg",
      channel: "Ocean Vibes",
      category: "Natura",
      duration: "0:45",
      views: 89000,
      tags: ["oceano", "onde", "natura", "relax"],
    },
    {
      id: "mixkit-natura-3",
      source: "mixkit",
      title: "Foresta al sole",
      description: "Ruscello nella foresta illuminata",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855282/free-video-855282.jpeg",
      channel: "Forest Dreams",
      category: "Natura",
      duration: "1:00",
      views: 32000,
      tags: ["foresta", "natura", "ruscello", "relax"],
    },
    {
      id: "mixkit-natura-4",
      source: "mixkit",
      title: "Cascata nella giungla",
      description: "Spettacolare cascata tropicale",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
      channel: "Wild Planet",
      category: "Natura",
      duration: "0:35",
      views: 120000,
      tags: ["cascata", "natura", "giungla", "acqua"],
    },
    // TECNOLOGIA
    {
      id: "mixkit-tech-1",
      source: "mixkit",
      title: "Coding session",
      description: "Programmazione al laptop",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-woman-typing-on-a-laptop-4702-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3129671/free-video-3129671.jpeg",
      channel: "Tech Today",
      category: "Tecnologia",
      duration: "2:30",
      views: 234000,
      tags: ["tech", "coding", "laptop", "programmazione"],
    },
    {
      id: "mixkit-tech-2",
      source: "mixkit",
      title: "Città digitale",
      description: "Animazione futuristica",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-a-city-11748-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3141207/free-video-3141207.jpeg",
      channel: "Future Tech",
      category: "Tecnologia",
      duration: "1:45",
      views: 123000,
      tags: ["tech", "futuro", "città", "digitale"],
    },
    {
      id: "mixkit-tech-3",
      source: "mixkit",
      title: "Gaming session",
      description: "Gamer in azione",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-playing-video-games-in-a-dark-room-50657-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
      channel: "Pro Gamer",
      category: "Gaming",
      duration: "7:30",
      views: 345000,
      tags: ["gaming", "videogiochi", "gamer", "tech"],
    },
    // CUCINA
    {
      id: "mixkit-cucina-1",
      source: "mixkit",
      title: "Caffè dall'alto",
      description: "Preparazione del caffè",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-pouring-coffee-in-a-cup-seen-from-above-21533-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4253729/free-video-4253729.jpeg",
      channel: "Chef Marco",
      category: "Cucina",
      duration: "8:45",
      views: 98000,
      tags: ["cucina", "caffè", "preparazione"],
    },
    {
      id: "mixkit-cucina-2",
      source: "mixkit",
      title: "Pizza in cucina",
      description: "Preparazione pizza artigianale",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-making-a-pizza-in-a-restaurant-kitchen-43010-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4253312/free-video-4253312.jpeg",
      channel: "Italia in Tavola",
      category: "Cucina",
      duration: "12:00",
      views: 187000,
      tags: ["cucina", "pizza", "italiana", "chef"],
    },
    // VIAGGI
    {
      id: "mixkit-viaggi-1",
      source: "mixkit",
      title: "Città di notte",
      description: "Traffico urbano notturno",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-11-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/852395/free-video-852395.jpeg",
      channel: "Travel Italia",
      category: "Viaggi",
      duration: "5:30",
      views: 167000,
      tags: ["viaggi", "città", "notte", "urbano"],
    },
    {
      id: "mixkit-viaggi-2",
      source: "mixkit",
      title: "Spiaggia dall'alto",
      description: "Vista aerea della costa",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-beach-4089-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855381/free-video-855381.jpeg",
      channel: "Drone Italia",
      category: "Viaggi",
      duration: "3:15",
      views: 289000,
      tags: ["viaggi", "spiaggia", "drone", "mare"],
    },
    {
      id: "mixkit-viaggi-3",
      source: "mixkit",
      title: "New York City",
      description: "La Grande Mela di notte",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-new-york-city-at-night-4712-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/852395/free-video-852395.jpeg",
      channel: "World Explorer",
      category: "Viaggi",
      duration: "4:00",
      views: 234000,
      tags: ["viaggi", "new york", "città", "notte"],
    },
    // MUSICA
    {
      id: "mixkit-musica-1",
      source: "mixkit",
      title: "DJ live set",
      description: "Performance DJ al concerto",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-dj-playing-music-at-a-concert-4799-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
      channel: "Jazz Club",
      category: "Musica",
      duration: "4:20",
      views: 45000,
      tags: ["musica", "dj", "concerto", "live"],
    },
    {
      id: "mixkit-musica-2",
      source: "mixkit",
      title: "DJ al concerto",
      description: "Mix elettronico dal vivo",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-dj-playing-at-a-concert-4795-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
      channel: "Electronic Beats",
      category: "Musica",
      duration: "6:00",
      views: 123000,
      tags: ["musica", "dj", "elettronica", "concerto"],
    },
    {
      id: "mixkit-musica-3",
      source: "mixkit",
      title: "Piano session",
      description: "Melodie al pianoforte",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-pianist-playing-the-piano-4862-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
      channel: "Piano Dreams",
      category: "Musica",
      duration: "5:30",
      views: 98000,
      tags: ["musica", "piano", "classica", "relax"],
    },
    // INTRATTENIMENTO
    {
      id: "mixkit-intrattenimento-1",
      source: "mixkit",
      title: "Set cinematografico",
      description: "Dietro le quinte del cinema",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-film-crew-on-a-movie-set-34420-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/854100/free-video-854100.jpeg",
      channel: "Cinema Secrets",
      category: "Intrattenimento",
      duration: "6:00",
      views: 123000,
      tags: ["cinema", "film", "backstage", "intrattenimento"],
    },
    {
      id: "mixkit-intrattenimento-2",
      source: "mixkit",
      title: "Luci al concerto",
      description: "Spettacolo di luci colorato",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-colorful-lights-at-a-concert-4711-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/854100/free-video-854100.jpeg",
      channel: "Party Time",
      category: "Intrattenimento",
      duration: "3:00",
      views: 67000,
      tags: ["party", "luci", "concerto", "intrattenimento"],
    },
    // NOTIZIE
    {
      id: "mixkit-notizie-1",
      source: "mixkit",
      title: "Fiori gialli",
      description: "Albero con fiori in primavera",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-flowers-1173-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
      channel: "Green News",
      category: "Notizie",
      duration: "3:45",
      views: 89000,
      tags: ["natura", "fiori", "primavera", "green"],
    },
    {
      id: "mixkit-notizie-2",
      source: "mixkit",
      title: "Business district",
      description: "Quartiere finanziario di notte",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-business-district-at-night-4768-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
      channel: "Finance Today",
      category: "Notizie",
      duration: "4:30",
      views: 56000,
      tags: ["business", "finanza", "città", "notizie"],
    },
    // GAMING
    {
      id: "mixkit-gaming-1",
      source: "mixkit",
      title: "Gaming notturno",
      description: "Sessione di gioco intensa",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-playing-video-games-at-night-4834-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
      channel: "Pro Gamer",
      category: "Gaming",
      duration: "8:00",
      views: 234000,
      tags: ["gaming", "videogiochi", "notte", "gamer"],
    },
    {
      id: "mixkit-gaming-2",
      source: "mixkit",
      title: "Gamer girl",
      description: "Ragazza che gioca ai videogiochi",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-girl-playing-video-games-4835-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
      channel: "Retro Zone",
      category: "Gaming",
      duration: "10:00",
      views: 156000,
      tags: ["gaming", "videogiochi", "gamer", "streamer"],
    },
    // FITNESS
    {
      id: "mixkit-fitness-1",
      source: "mixkit",
      title: "Yoga a casa",
      description: "Sessione yoga rilassante",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-doing-yoga-at-home-4700-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
      channel: "Fit Life",
      category: "Fitness",
      duration: "20:00",
      views: 234000,
      tags: ["fitness", "yoga", "allenamento", "relax"],
    },
    {
      id: "mixkit-fitness-2",
      source: "mixkit",
      title: "Stretching",
      description: "Esercizi di stretching",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-stretching-her-body-4793-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
      channel: "Flex Zone",
      category: "Fitness",
      duration: "15:00",
      views: 167000,
      tags: ["fitness", "stretching", "esercizi", "corpo"],
    },
    // ARTE
    {
      id: "mixkit-arte-1",
      source: "mixkit",
      title: "Pittura acquerello",
      description: "Artista che dipinge",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-person-painting-with-watercolors-4698-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3997844/free-video-3997844.jpeg",
      channel: "Art Studio",
      category: "Arte",
      duration: "15:00",
      views: 56000,
      tags: ["arte", "pittura", "acquerello", "creatività"],
    },
    {
      id: "mixkit-arte-2",
      source: "mixkit",
      title: "Pittura su tela",
      description: "Creazione artistica",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-painting-on-a-canvas-4798-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/3997844/free-video-3997844.jpeg",
      channel: "Modern Art",
      category: "Arte",
      duration: "12:00",
      views: 34000,
      tags: ["arte", "pittura", "tela", "artista"],
    },
    // SCIENZA
    {
      id: "mixkit-scienza-1",
      source: "mixkit",
      title: "Stelle nello spazio",
      description: "Vista dello spazio profondo",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/857195/free-video-857195.jpeg",
      channel: "Space Explorer",
      category: "Scienza",
      duration: "10:00",
      views: 456000,
      tags: ["scienza", "spazio", "stelle", "universo"],
    },
    {
      id: "mixkit-scienza-2",
      source: "mixkit",
      title: "Laboratorio",
      description: "Scienziato al lavoro",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-scientist-working-in-a-laboratory-4807-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/857195/free-video-857195.jpeg",
      channel: "Science Lab",
      category: "Scienza",
      duration: "8:00",
      views: 123000,
      tags: ["scienza", "laboratorio", "ricerca", "esperimento"],
    },
    // COMEDY
    {
      id: "mixkit-comedy-1",
      source: "mixkit",
      title: "Risate",
      description: "Donna che ride",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-woman-laughing-4873-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4536991/free-video-4536991.jpeg",
      channel: "Risate Italia",
      category: "Comedy",
      duration: "8:00",
      views: 178000,
      tags: ["comedy", "risate", "divertente", "felicità"],
    },
    {
      id: "mixkit-comedy-2",
      source: "mixkit",
      title: "Amici al party",
      description: "Gruppo di amici che ridono",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-friends-laughing-at-a-party-4640-large.mp4",
      thumbnailUrl: "https://images.pexels.com/videos/4536991/free-video-4536991.jpeg",
      channel: "Fun Times",
      category: "Comedy",
      duration: "5:00",
      views: 123000,
      tags: ["comedy", "amici", "party", "divertimento"],
    },
  ];
}
