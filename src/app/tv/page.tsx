"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Hls from "hls.js";

// Types
interface Channel {
  id: string;
  name: string;
  logo: string;
  url: string;
  country: string;
  category: string;
  languages: string[];
}

// Icons
const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const VolumeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
  </svg>
);

const MuteIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
  </svg>
);

const FullscreenIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
  </svg>
);

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg className="w-5 h-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

// Categories
const categories = [
  { id: "all", name: "All", icon: "📺" },
  { id: "news", name: "News", icon: "📰" },
  { id: "sports", name: "Sports", icon: "⚽" },
  { id: "entertainment", name: "Entertainment", icon: "🎬" },
  { id: "music", name: "Music", icon: "🎵" },
  { id: "kids", name: "Kids", icon: "🧸" },
  { id: "documentary", name: "Documentary", icon: "🎥" },
];

// Countries
const countries = [
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "US", name: "USA", flag: "🇺🇸" },
  { code: "UK", name: "UK", flag: "🇬🇧" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
];

// Sample channels (will be replaced with real IPTV data)
const sampleChannels: Channel[] = [
  { id: "1", name: "Rai 1", logo: "https://i.imgur.com/qVKqZqH.png", url: "https://mediapolis.rai.it/relinker/relinkerServlet.htm?cont=2606803&output=7", country: "IT", category: "entertainment", languages: ["Italian"] },
  { id: "2", name: "Rai News 24", logo: "https://i.imgur.com/7XvLqZH.png", url: "https://mediapolis.rai.it/relinker/relinkerServlet.htm?cont=1&output=7", country: "IT", category: "news", languages: ["Italian"] },
  { id: "3", name: "Sky TG24", logo: "https://i.imgur.com/8YvLqZH.png", url: "https://skylivehls-01.akamaized.net/hls/live/2039027/tg24/tg24/playlist.m3u8", country: "IT", category: "news", languages: ["Italian"] },
  { id: "4", name: "Euronews", logo: "https://i.imgur.com/euronews.png", url: "https://euronews-euronews-world-1-eu.rakuten.wurl.tv/playlist.m3u8", country: "EU", category: "news", languages: ["English"] },
  { id: "5", name: "France 24", logo: "https://i.imgur.com/france24.png", url: "https://ott.france24.com/hls/live/2034175/F24_EN_HI_HLS/master.m3u8", country: "FR", category: "news", languages: ["English"] },
  { id: "6", name: "DW News", logo: "https://i.imgur.com/dwnews.png", url: "https://dwamdstream104.akamaized.net/hls/live/2015530/dwstream104/index.m3u8", country: "DE", category: "news", languages: ["English"] },
  { id: "7", name: "Al Jazeera", logo: "https://i.imgur.com/aljazeera.png", url: "https://live-hls-web-aje.getaj.net/AJE/index.m3u8", country: "QA", category: "news", languages: ["English"] },
  { id: "8", name: "NASA TV", logo: "https://i.imgur.com/nasa.png", url: "https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8", country: "US", category: "documentary", languages: ["English"] },
];

export default function TVPage() {
  const [channels, setChannels] = useState<Channel[]>(sampleChannels);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Filter channels
  const filteredChannels = channels.filter(channel => {
    const matchesCategory = selectedCategory === "all" || channel.category === selectedCategory;
    const matchesCountry = selectedCountry === "all" || channel.country === selectedCountry;
    const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesCountry && matchesSearch;
  });

  // Play channel
  const playChannel = (channel: Channel) => {
    setSelectedChannel(channel);
    setIsLoading(true);
    setError(null);
  };

  // Setup HLS player
  useEffect(() => {
    if (!selectedChannel || !videoRef.current) return;

    const video = videoRef.current;

    // Cleanup previous instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      
      hls.loadSource(selectedChannel.url);
      hls.attachMedia(video);
      
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        video.play().catch(console.error);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          setError("Unable to load this channel. Please try another one.");
          setIsLoading(false);
        }
      });

      hlsRef.current = hls;
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari native HLS support
      video.src = selectedChannel.url;
      video.addEventListener("loadedmetadata", () => {
        setIsLoading(false);
        video.play().catch(console.error);
      });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [selectedChannel]);

  // Toggle favorite
  const toggleFavorite = (channelId: string) => {
    setFavorites(prev => 
      prev.includes(channelId) 
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">📺 TV Live</h1>
          
          {/* Search */}
          <div className="flex-1 max-w-md ml-4">
            <input 
              type="text"
              placeholder="Search channels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 bg-surface border border-border rounded-full text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </header>

      <div className="pt-16 flex">
        {/* Sidebar - Filters */}
        <aside className="hidden lg:block w-64 fixed left-0 top-16 bottom-0 bg-background border-r border-border p-4 overflow-y-auto">
          {/* Categories */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted mb-3">Categories</h3>
            <div className="space-y-1">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Countries */}
          <div>
            <h3 className="text-sm font-semibold text-muted mb-3">Countries</h3>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCountry("all")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  selectedCountry === "all"
                    ? "bg-primary/10 text-primary"
                    : "text-muted hover:bg-surface hover:text-foreground"
                }`}
              >
                <span>🌍</span>
                <span>All Countries</span>
              </button>
              {countries.map(country => (
                <button
                  key={country.code}
                  onClick={() => setSelectedCountry(country.code)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    selectedCountry === country.code
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <span>{country.flag}</span>
                  <span>{country.name}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64">
          {/* Video Player */}
          {selectedChannel && (
            <div className="sticky top-16 z-40 bg-black">
              <div className="relative aspect-video max-h-[60vh]">
                <video
                  ref={videoRef}
                  className="w-full h-full"
                  muted={isMuted}
                  playsInline
                  autoPlay
                />
                
                {/* Loading overlay */}
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
                  </div>
                )}

                {/* Error overlay */}
                {error && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                    <div className="text-center p-4">
                      <p className="text-error mb-4">{error}</p>
                      <button 
                        onClick={() => setSelectedChannel(null)}
                        className="px-4 py-2 bg-primary text-white rounded-lg"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}

                {/* Controls overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-semibold">{selectedChannel.name}</span>
                      <span className="px-2 py-1 bg-red-500 text-white text-xs rounded">LIVE</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        {isMuted ? <MuteIcon /> : <VolumeIcon />}
                      </button>
                      <button 
                        onClick={toggleFullscreen}
                        className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
                      >
                        <FullscreenIcon />
                      </button>
                      <button 
                        onClick={() => setSelectedChannel(null)}
                        className="px-3 py-1 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Channel Grid */}
          <div className="p-4">
            {/* Mobile filters */}
            <div className="lg:hidden flex gap-2 mb-4 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-primary text-white"
                      : "bg-surface text-muted"
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>

            {/* Results count */}
            <p className="text-muted mb-4">
              {filteredChannels.length} channels found
            </p>

            {/* Channel grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredChannels.map(channel => (
                <div 
                  key={channel.id}
                  className="group relative bg-surface rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all cursor-pointer"
                  onClick={() => playChannel(channel)}
                >
                  <div className="aspect-video bg-black/20 flex items-center justify-center p-4">
                    {channel.logo ? (
                      <img 
                        src={channel.logo} 
                        alt={channel.name}
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-4xl">📺</span>
                    )}
                    
                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-primary rounded-full p-3">
                        <PlayIcon />
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3">
                    <h3 className="font-medium text-foreground truncate">{channel.name}</h3>
                    <p className="text-xs text-muted">{channel.category}</p>
                  </div>

                  {/* Favorite button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(channel.id);
                    }}
                    className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
                      favorites.includes(channel.id)
                        ? "bg-primary text-white"
                        : "bg-black/50 text-white hover:bg-black/70"
                    }`}
                  >
                    <HeartIcon filled={favorites.includes(channel.id)} />
                  </button>
                </div>
              ))}
            </div>

            {/* Empty state */}
            {filteredChannels.length === 0 && (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📺</span>
                <h3 className="text-xl font-semibold text-foreground mb-2">No channels found</h3>
                <p className="text-muted">Try adjusting your filters or search query</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
