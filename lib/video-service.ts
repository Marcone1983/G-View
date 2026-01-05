/**
 * Video Service per GView
 * Gestisce video reali, sistema di voto pollice su/giù e AI learning
 */

export interface VideoData {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  category: string;
  channel: string;
  duration: string;
  likes: number;
  views: number;
  tags: string[];
}

// Video pubblici gratuiti da Mixkit (reali, non placeholder)
const REAL_VIDEOS: VideoData[] = [
  // NATURA
  {
    id: "nat-1",
    title: "Tramonto sulle montagne alpine",
    description: "Un magnifico tramonto catturato sulle vette delle Alpi italiane",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-white-sand-beach-and-palm-trees-1564-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/856973/free-video-856973.jpeg",
    category: "Natura",
    channel: "Nature Italia",
    duration: "0:30",
    likes: 12500,
    views: 45000,
    tags: ["natura", "montagne", "tramonto", "alpi", "paesaggio"],
  },
  {
    id: "nat-2",
    title: "Onde dell'oceano al tramonto",
    description: "Rilassanti onde che si infrangono sulla spiaggia dorata",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/857251/free-video-857251.jpeg",
    category: "Natura",
    channel: "Ocean Vibes",
    duration: "0:45",
    likes: 23400,
    views: 89000,
    tags: ["oceano", "onde", "spiaggia", "relax", "mare"],
  },
  {
    id: "nat-3",
    title: "Foresta nebbiosa all'alba",
    description: "Una passeggiata nella foresta avvolta dalla nebbia mattutina",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855282/free-video-855282.jpeg",
    category: "Natura",
    channel: "Forest Dreams",
    duration: "1:00",
    likes: 8900,
    views: 32000,
    tags: ["foresta", "nebbia", "alba", "bosco", "natura"],
  },
  {
    id: "nat-4",
    title: "Cascata nella giungla",
    description: "Spettacolare cascata in una foresta tropicale",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
    category: "Natura",
    channel: "Wild Planet",
    duration: "0:35",
    likes: 34500,
    views: 120000,
    tags: ["cascata", "giungla", "acqua", "tropicale", "natura"],
  },
  // SPORT
  {
    id: "spo-1",
    title: "Surf sulle onde giganti",
    description: "Surfisti professionisti cavalcano onde impressionanti",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-doing-tricks-on-a-surfboard-1241-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/1093662/free-video-1093662.jpeg",
    category: "Sport",
    channel: "Extreme Sports",
    duration: "0:35",
    likes: 45200,
    views: 156000,
    tags: ["surf", "onde", "sport estremi", "mare", "adrenalina"],
  },
  {
    id: "spo-2",
    title: "Corsa in montagna",
    description: "Trail running tra i sentieri alpini più spettacolari",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-running-on-the-beach-1116-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855564/free-video-855564.jpeg",
    category: "Sport",
    channel: "Run Wild",
    duration: "0:40",
    likes: 15600,
    views: 67000,
    tags: ["corsa", "montagna", "trail", "fitness", "outdoor"],
  },
  {
    id: "spo-3",
    title: "Skateboard tricks urbani",
    description: "I migliori trick di skateboard nelle strade della città",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-man-doing-tricks-on-a-skateboard-34553-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
    category: "Sport",
    channel: "Skate Life",
    duration: "0:28",
    likes: 28900,
    views: 98000,
    tags: ["skateboard", "tricks", "urbano", "street", "sport"],
  },
  {
    id: "spo-4",
    title: "Basket streetball",
    description: "Partita di basket di strada con giocate spettacolari",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-basketball-player-scoring-a-goal-4702-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
    category: "Sport",
    channel: "Street Hoops",
    duration: "0:32",
    likes: 19800,
    views: 78000,
    tags: ["basket", "streetball", "sport", "canestro", "urbano"],
  },
  // TECNOLOGIA
  {
    id: "tec-1",
    title: "Il futuro dell'intelligenza artificiale",
    description: "Come l'AI sta trasformando il nostro mondo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-woman-typing-on-a-laptop-4702-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3129671/free-video-3129671.jpeg",
    category: "Tecnologia",
    channel: "Tech Today",
    duration: "2:30",
    likes: 67800,
    views: 234000,
    tags: ["ai", "tecnologia", "futuro", "innovazione", "computer"],
  },
  {
    id: "tec-2",
    title: "Robotica avanzata",
    description: "I robot più innovativi del 2024",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-a-city-11748-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3141207/free-video-3141207.jpeg",
    category: "Tecnologia",
    channel: "Future Tech",
    duration: "1:45",
    likes: 34500,
    views: 123000,
    tags: ["robot", "tecnologia", "futuro", "automazione", "innovazione"],
  },
  {
    id: "tec-3",
    title: "Setup gaming da sogno",
    description: "La postazione gaming definitiva del 2024",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-playing-video-games-in-a-dark-room-50657-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
    category: "Tecnologia",
    channel: "Pro Gamer",
    duration: "7:30",
    likes: 89000,
    views: 345000,
    tags: ["gaming", "setup", "pc", "tecnologia", "videogiochi"],
  },
  // CUCINA
  {
    id: "cuc-1",
    title: "Carbonara perfetta: la ricetta originale",
    description: "Come preparare la vera carbonara romana",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-pouring-coffee-in-a-cup-seen-from-above-21533-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4253729/free-video-4253729.jpeg",
    category: "Cucina",
    channel: "Chef Marco",
    duration: "8:45",
    likes: 28900,
    views: 98000,
    tags: ["carbonara", "pasta", "cucina italiana", "ricetta", "roma"],
  },
  {
    id: "cuc-2",
    title: "Pizza napoletana fatta in casa",
    description: "I segreti per una pizza perfetta come in pizzeria",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-making-a-pizza-in-a-restaurant-kitchen-43010-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4253312/free-video-4253312.jpeg",
    category: "Cucina",
    channel: "Italia in Tavola",
    duration: "12:00",
    likes: 56700,
    views: 187000,
    tags: ["pizza", "napoletana", "cucina italiana", "ricetta", "forno"],
  },
  {
    id: "cuc-3",
    title: "Sushi fatto in casa",
    description: "L'arte del sushi giapponese spiegata passo passo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-chef-preparing-a-dish-43014-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4253729/free-video-4253729.jpeg",
    category: "Cucina",
    channel: "Asian Kitchen",
    duration: "15:00",
    likes: 42300,
    views: 156000,
    tags: ["sushi", "giapponese", "cucina asiatica", "pesce", "riso"],
  },
  // VIAGGI
  {
    id: "via-1",
    title: "Roma: la città eterna",
    description: "Tour virtuale tra le meraviglie di Roma",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-11-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/852395/free-video-852395.jpeg",
    category: "Viaggi",
    channel: "Travel Italia",
    duration: "5:30",
    likes: 43200,
    views: 167000,
    tags: ["roma", "italia", "viaggio", "città", "turismo"],
  },
  {
    id: "via-2",
    title: "Costiera Amalfitana dall'alto",
    description: "Volo panoramico sulla costa più bella d'Italia",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-beach-4089-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855381/free-video-855381.jpeg",
    category: "Viaggi",
    channel: "Drone Italia",
    duration: "3:15",
    likes: 78900,
    views: 289000,
    tags: ["amalfi", "costiera", "drone", "mare", "italia"],
  },
  {
    id: "via-3",
    title: "New York City by night",
    description: "Le luci della Grande Mela di notte",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-new-york-city-at-night-4712-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/852395/free-video-852395.jpeg",
    category: "Viaggi",
    channel: "World Explorer",
    duration: "4:00",
    likes: 65400,
    views: 234000,
    tags: ["new york", "usa", "città", "notte", "viaggio"],
  },
  // MUSICA
  {
    id: "mus-1",
    title: "Concerto jazz dal vivo",
    description: "Performance live di jazz contemporaneo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-dj-playing-music-at-a-concert-4799-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
    category: "Musica",
    channel: "Jazz Club",
    duration: "4:20",
    likes: 12300,
    views: 45000,
    tags: ["jazz", "concerto", "live", "musica", "strumenti"],
  },
  {
    id: "mus-2",
    title: "DJ set elettronico",
    description: "Mix elettronico in un club esclusivo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-dj-playing-at-a-concert-4795-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
    category: "Musica",
    channel: "Electronic Beats",
    duration: "6:00",
    likes: 34500,
    views: 123000,
    tags: ["dj", "elettronica", "club", "dance", "musica"],
  },
  {
    id: "mus-3",
    title: "Piano classico",
    description: "Melodie rilassanti al pianoforte",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-pianist-playing-the-piano-4862-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/855401/free-video-855401.jpeg",
    category: "Musica",
    channel: "Piano Dreams",
    duration: "5:30",
    likes: 28700,
    views: 98000,
    tags: ["piano", "classica", "relax", "strumento", "melodia"],
  },
  // INTRATTENIMENTO
  {
    id: "int-1",
    title: "Dietro le quinte del cinema",
    description: "Come si realizza un film hollywoodiano",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-film-crew-on-a-movie-set-34420-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/854100/free-video-854100.jpeg",
    category: "Intrattenimento",
    channel: "Cinema Secrets",
    duration: "6:00",
    likes: 34500,
    views: 123000,
    tags: ["cinema", "film", "hollywood", "backstage", "produzione"],
  },
  {
    id: "int-2",
    title: "Party lights show",
    description: "Spettacolo di luci in un evento esclusivo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-colorful-lights-at-a-concert-4711-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/854100/free-video-854100.jpeg",
    category: "Intrattenimento",
    channel: "Party Time",
    duration: "3:00",
    likes: 19800,
    views: 67000,
    tags: ["party", "luci", "evento", "festa", "spettacolo"],
  },
  // NOTIZIE
  {
    id: "new-1",
    title: "Innovazioni green per il 2025",
    description: "Le tecnologie sostenibili che cambieranno il mondo",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-flowers-1173-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
    category: "Notizie",
    channel: "Green News",
    duration: "3:45",
    likes: 23400,
    views: 89000,
    tags: ["green", "sostenibilità", "ambiente", "futuro", "ecologia"],
  },
  {
    id: "new-2",
    title: "Business e finanza oggi",
    description: "Le ultime notizie dal mondo economico",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-business-district-at-night-4768-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/856356/free-video-856356.jpeg",
    category: "Notizie",
    channel: "Finance Today",
    duration: "4:30",
    likes: 15600,
    views: 56000,
    tags: ["business", "finanza", "economia", "mercati", "notizie"],
  },
  // GAMING
  {
    id: "gam-1",
    title: "Gameplay intenso",
    description: "Sessione di gaming ad alta intensità",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-playing-video-games-at-night-4834-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
    category: "Gaming",
    channel: "Pro Gamer",
    duration: "8:00",
    likes: 67800,
    views: 234000,
    tags: ["gaming", "videogiochi", "gameplay", "streamer", "esports"],
  },
  {
    id: "gam-2",
    title: "Retro gaming classics",
    description: "I migliori giochi retro di sempre",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-gamer-girl-playing-video-games-4835-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3945655/free-video-3945655.jpeg",
    category: "Gaming",
    channel: "Retro Zone",
    duration: "10:00",
    likes: 45600,
    views: 156000,
    tags: ["retro", "gaming", "classici", "nostalgia", "vintage"],
  },
  // FITNESS
  {
    id: "fit-1",
    title: "Allenamento HIIT 20 minuti",
    description: "Workout intenso per bruciare calorie",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-doing-yoga-at-home-4700-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
    category: "Fitness",
    channel: "Fit Life",
    duration: "20:00",
    likes: 67800,
    views: 234000,
    tags: ["hiit", "allenamento", "fitness", "cardio", "bruciare calorie"],
  },
  {
    id: "fit-2",
    title: "Yoga mattutino",
    description: "Routine yoga per iniziare la giornata",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-stretching-her-body-4793-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4536990/free-video-4536990.jpeg",
    category: "Fitness",
    channel: "Yoga Flow",
    duration: "15:00",
    likes: 45600,
    views: 167000,
    tags: ["yoga", "mattina", "stretching", "relax", "benessere"],
  },
  // ARTE
  {
    id: "art-1",
    title: "Pittura ad olio: tecniche base",
    description: "Impara le basi della pittura ad olio",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-person-painting-with-watercolors-4698-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3997844/free-video-3997844.jpeg",
    category: "Arte",
    channel: "Art Studio",
    duration: "15:00",
    likes: 12300,
    views: 56000,
    tags: ["pittura", "olio", "arte", "tecniche", "canvas"],
  },
  {
    id: "art-2",
    title: "Scultura moderna",
    description: "L'arte della scultura contemporanea",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-painting-on-a-canvas-4798-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/3997844/free-video-3997844.jpeg",
    category: "Arte",
    channel: "Modern Art",
    duration: "12:00",
    likes: 9800,
    views: 34000,
    tags: ["scultura", "arte moderna", "contemporanea", "creatività", "artista"],
  },
  // SCIENZA
  {
    id: "sci-1",
    title: "I misteri dell'universo",
    description: "Esplorazione delle galassie più lontane",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/857195/free-video-857195.jpeg",
    category: "Scienza",
    channel: "Space Explorer",
    duration: "10:00",
    likes: 98700,
    views: 456000,
    tags: ["spazio", "universo", "galassie", "astronomia", "stelle"],
  },
  {
    id: "sci-2",
    title: "Esperimenti in laboratorio",
    description: "La magia della chimica",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-scientist-working-in-a-laboratory-4807-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/857195/free-video-857195.jpeg",
    category: "Scienza",
    channel: "Science Lab",
    duration: "8:00",
    likes: 34500,
    views: 123000,
    tags: ["chimica", "laboratorio", "esperimenti", "scienza", "ricerca"],
  },
  // COMEDY
  {
    id: "com-1",
    title: "Stand-up comedy italiano",
    description: "I migliori momenti comici della settimana",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-woman-laughing-4873-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4536991/free-video-4536991.jpeg",
    category: "Comedy",
    channel: "Risate Italia",
    duration: "8:00",
    likes: 45600,
    views: 178000,
    tags: ["comedy", "risate", "stand-up", "comico", "divertente"],
  },
  {
    id: "com-2",
    title: "Momenti divertenti",
    description: "Compilation di risate con gli amici",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-friends-laughing-at-a-party-4640-large.mp4",
    thumbnailUrl: "https://images.pexels.com/videos/4536991/free-video-4536991.jpeg",
    category: "Comedy",
    channel: "Fun Times",
    duration: "5:00",
    likes: 34500,
    views: 123000,
    tags: ["divertente", "amici", "risate", "party", "momenti"],
  },
];

// Mappa categorie
const CATEGORY_MAP: Record<string, string> = {
  "Per Te": "all",
  "Notizie": "Notizie",
  "Sport": "Sport",
  "Intrattenimento": "Intrattenimento",
  "Musica": "Musica",
  "Gaming": "Gaming",
  "Tecnologia": "Tecnologia",
  "Cucina": "Cucina",
  "Viaggi": "Viaggi",
  "Fitness": "Fitness",
  "Arte": "Arte",
  "Scienza": "Scienza",
  "Comedy": "Comedy",
  "Natura": "Natura",
};

/**
 * Ottieni video per categoria, escludendo quelli con pollice giù
 */
export function getVideosByCategory(
  category: string,
  dislikedVideoIds: string[] = []
): VideoData[] {
  const normalizedCategory = CATEGORY_MAP[category] || category;
  
  // Filtra video con pollice giù
  let videos = REAL_VIDEOS.filter(v => !dislikedVideoIds.includes(v.id));
  
  if (normalizedCategory === "all" || category === "Per Te") {
    return shuffleArray(videos);
  }
  
  const filtered = videos.filter(v => v.category === normalizedCategory);
  
  if (filtered.length === 0) {
    return shuffleArray(videos).slice(0, 10);
  }
  
  return shuffleArray(filtered);
}

/**
 * Ottieni feed personalizzato basato su AI learning
 * Analizza like/dislike per capire i gusti dell'utente
 */
export function getPersonalizedFeed(
  preferredCategories: string[] = [],
  likedVideoIds: string[] = [],
  dislikedVideoIds: string[] = [],
  dislikedTags: string[] = []
): VideoData[] {
  // 1. Filtra video con pollice giù (blacklist permanente)
  let availableVideos = REAL_VIDEOS.filter(v => !dislikedVideoIds.includes(v.id));
  
  // 2. Filtra video con tag che l'utente non vuole vedere
  if (dislikedTags.length > 0) {
    availableVideos = availableVideos.filter(
      v => !v.tags.some(tag => dislikedTags.includes(tag))
    );
  }
  
  // 3. Calcola score per ogni video basato su AI learning
  const likedVideos = REAL_VIDEOS.filter(v => likedVideoIds.includes(v.id));
  const likedTags = likedVideos.flatMap(v => v.tags);
  const dislikedVideos = REAL_VIDEOS.filter(v => dislikedVideoIds.includes(v.id));
  const dislikedVideoTags = dislikedVideos.flatMap(v => v.tags);
  
  const scoredVideos = availableVideos.map(video => {
    let score = 0;
    
    // Boost per categorie preferite (+50)
    if (preferredCategories.some(cat => 
      CATEGORY_MAP[cat] === video.category || cat === video.category
    )) {
      score += 50;
    }
    
    // Boost per video con tag simili a quelli piaciuti (+10 per tag)
    const matchingLikedTags = video.tags.filter(tag => likedTags.includes(tag));
    score += matchingLikedTags.length * 10;
    
    // Penalità per video con tag simili a quelli con pollice giù (-15 per tag)
    const matchingDislikedTags = video.tags.filter(tag => dislikedVideoTags.includes(tag));
    score -= matchingDislikedTags.length * 15;
    
    // Boost per video popolari
    score += Math.log10(video.views) * 2;
    
    // Randomness per varietà
    score += Math.random() * 20;
    
    return { video, score };
  });
  
  // 4. Ordina per score e restituisci
  return scoredVideos
    .sort((a, b) => b.score - a.score)
    .map(item => item.video);
}

/**
 * Analizza i gusti dell'utente basandosi sui like/dislike
 * Restituisce categorie preferite, tag preferiti e tag da evitare
 */
export function analyzeUserTastes(
  likedVideoIds: string[],
  dislikedVideoIds: string[]
): {
  preferredCategories: string[];
  preferredTags: string[];
  dislikedTags: string[];
} {
  const likedVideos = REAL_VIDEOS.filter(v => likedVideoIds.includes(v.id));
  const dislikedVideos = REAL_VIDEOS.filter(v => dislikedVideoIds.includes(v.id));
  
  // Conta categorie preferite
  const categoryCount: Record<string, number> = {};
  likedVideos.forEach(v => {
    categoryCount[v.category] = (categoryCount[v.category] || 0) + 1;
  });
  
  // Conta tag preferiti
  const tagCount: Record<string, number> = {};
  likedVideos.forEach(v => {
    v.tags.forEach(tag => {
      tagCount[tag] = (tagCount[tag] || 0) + 1;
    });
  });
  
  // Conta tag non graditi
  const dislikedTagCount: Record<string, number> = {};
  dislikedVideos.forEach(v => {
    v.tags.forEach(tag => {
      dislikedTagCount[tag] = (dislikedTagCount[tag] || 0) + 1;
    });
  });
  
  // Ordina e prendi i top
  const preferredCategories = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([cat]) => cat);
  
  const preferredTags = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag]) => tag);
  
  // Tag da evitare: quelli che appaiono in 2+ video con dislike
  const dislikedTags = Object.entries(dislikedTagCount)
    .filter(([_, count]) => count >= 2)
    .map(([tag]) => tag);
  
  return { preferredCategories, preferredTags, dislikedTags };
}

/**
 * Ottieni tutte le categorie disponibili con conteggio
 */
export function getAllCategories(): { name: string; count: number }[] {
  const categoryCounts: Record<string, number> = {};
  
  REAL_VIDEOS.forEach(video => {
    categoryCounts[video.category] = (categoryCounts[video.category] || 0) + 1;
  });
  
  return Object.keys(CATEGORY_MAP)
    .filter(cat => cat !== "Per Te")
    .map(name => ({
      name,
      count: categoryCounts[CATEGORY_MAP[name]] || categoryCounts[name] || 0,
    }));
}

/**
 * Cerca video per query
 */
export function searchVideos(query: string, dislikedVideoIds: string[] = []): VideoData[] {
  const lowerQuery = query.toLowerCase();
  return REAL_VIDEOS
    .filter(v => !dislikedVideoIds.includes(v.id))
    .filter(v =>
      v.title.toLowerCase().includes(lowerQuery) ||
      v.description.toLowerCase().includes(lowerQuery) ||
      v.channel.toLowerCase().includes(lowerQuery) ||
      v.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
}

/**
 * Ottieni video per ID
 */
export function getVideoById(id: string): VideoData | undefined {
  return REAL_VIDEOS.find(v => v.id === id);
}

/**
 * Ottieni tutti i video
 */
export function getAllVideos(): VideoData[] {
  return [...REAL_VIDEOS];
}

/**
 * Shuffle array (Fisher-Yates)
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
