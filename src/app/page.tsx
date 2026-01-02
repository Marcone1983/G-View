"use client";

import { useState } from "react";
import Link from "next/link";

// Icons
const PlayIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const TvIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="2" y="7" width="20" height="15" rx="2" ry="2" strokeWidth="2" />
    <polyline points="17 2 12 7 7 2" strokeWidth="2" />
  </svg>
);

const StudioIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const MarketIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);

const TrophyIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
  </svg>
);

const LeaderboardIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

// Sample data
const featuredSeries = [
  { id: 1, title: "Cyber Dreams", creator: "NeonArtist", views: "125K", rating: 4.8, thumbnail: "https://picsum.photos/seed/cyber/400/225", genre: "Sci-Fi" },
  { id: 2, title: "Fantasy Quest", creator: "MagicMaker", views: "98K", rating: 4.6, thumbnail: "https://picsum.photos/seed/fantasy/400/225", genre: "Fantasy" },
  { id: 3, title: "Urban Stories", creator: "CityVibes", views: "87K", rating: 4.5, thumbnail: "https://picsum.photos/seed/urban/400/225", genre: "Drama" },
  { id: 4, title: "Space Odyssey", creator: "StarGazer", views: "156K", rating: 4.9, thumbnail: "https://picsum.photos/seed/space/400/225", genre: "Sci-Fi" },
];

const trendingSeries = [
  { id: 5, title: "Neon Nights", creator: "GlowMaster", views: "234K", rating: 4.7, thumbnail: "https://picsum.photos/seed/neon/400/225", genre: "Action" },
  { id: 6, title: "Ocean Deep", creator: "WaveRider", views: "67K", rating: 4.4, thumbnail: "https://picsum.photos/seed/ocean/400/225", genre: "Adventure" },
  { id: 7, title: "Mountain Peak", creator: "HighClimber", views: "89K", rating: 4.6, thumbnail: "https://picsum.photos/seed/mountain/400/225", genre: "Documentary" },
  { id: 8, title: "Desert Storm", creator: "SandWalker", views: "112K", rating: 4.5, thumbnail: "https://picsum.photos/seed/desert/400/225", genre: "Action" },
];

// Components
function SeriesCard({ series }: { series: typeof featuredSeries[0] }) {
  return (
    <div className="group relative bg-surface rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
      <div className="relative aspect-video">
        <img 
          src={series.thumbnail} 
          alt={series.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="bg-primary/90 hover:bg-primary text-white rounded-full p-4 transform hover:scale-110 transition-transform">
            <PlayIcon />
          </button>
        </div>
        <span className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
          {series.genre}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-foreground truncate">{series.title}</h3>
        <p className="text-sm text-muted">by {series.creator}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted">{series.views} views</span>
          <span className="text-xs text-yellow-500">★ {series.rating}</span>
        </div>
      </div>
    </div>
  );
}

function NavItem({ href, icon, label, active = false }: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <Link 
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        active 
          ? "bg-primary/10 text-primary" 
          : "text-muted hover:bg-surface hover:text-foreground"
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </Link>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center">
              <span className="text-white font-bold text-xl">G</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              GView
            </span>
          </div>
          
          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <input 
              type="text"
              placeholder="Search series, creators, genres..."
              className="w-full px-4 py-2 bg-surface border border-border rounded-full text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <Link 
              href="/studio"
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-full font-medium transition-colors"
            >
              <StudioIcon />
              <span>Create</span>
            </Link>
            <button className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center">
              <span className="text-foreground">👤</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:flex flex-col w-64 fixed left-0 top-16 bottom-0 bg-background border-r border-border p-4">
          <nav className="space-y-1">
            <NavItem href="/" icon={<PlayIcon />} label="Home" active />
            <NavItem href="/tv" icon={<TvIcon />} label="TV Live" />
            <NavItem href="/studio" icon={<StudioIcon />} label="Studio" />
            <NavItem href="/marketplace" icon={<MarketIcon />} label="Marketplace" />
            <NavItem href="/tournaments" icon={<TrophyIcon />} label="Tournaments" />
            <NavItem href="/leaderboard" icon={<LeaderboardIcon />} label="Leaderboard" />
          </nav>

          {/* Tournament Banner */}
          <div className="mt-8 p-4 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 rounded-xl border border-primary/30">
            <div className="flex items-center gap-2 mb-2">
              <TrophyIcon />
              <span className="font-semibold text-foreground">Monthly Tournament</span>
            </div>
            <p className="text-sm text-muted mb-3">Theme: &quot;Future Cities&quot;</p>
            <p className="text-xs text-muted mb-3">Ends in 12 days</p>
            <Link 
              href="/tournaments"
              className="block w-full text-center py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Join Now
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 pb-20 lg:pb-8">
          {/* Hero Section */}
          <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src="https://picsum.photos/seed/hero/1920/1080" 
                alt="Featured"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
            </div>
            <div className="relative h-full max-w-7xl mx-auto px-4 flex items-center">
              <div className="max-w-xl">
                <span className="inline-block px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium mb-4">
                  Featured Series
                </span>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Cyber Dreams
                </h1>
                <p className="text-lg text-gray-300 mb-6">
                  A stunning animated series exploring the boundaries between human consciousness and artificial intelligence in a neon-lit future.
                </p>
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-full font-medium transition-colors">
                    <PlayIcon />
                    Watch Now
                  </button>
                  <button className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full font-medium transition-colors backdrop-blur">
                    Add to List
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Content Sections */}
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
            {/* Trending Now */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">🔥 Trending Now</h2>
                <Link href="/browse" className="text-primary hover:underline text-sm font-medium">
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {trendingSeries.map(series => (
                  <SeriesCard key={series.id} series={series} />
                ))}
              </div>
            </section>

            {/* For You */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">✨ For You</h2>
                <Link href="/browse" className="text-primary hover:underline text-sm font-medium">
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredSeries.map(series => (
                  <SeriesCard key={series.id} series={series} />
                ))}
              </div>
            </section>

            {/* Top Creators */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">🏆 Top Creators</h2>
                <Link href="/leaderboard" className="text-primary hover:underline text-sm font-medium">
                  Full Leaderboard →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { rank: 1, name: "NeonArtist", series: 12, followers: "45K", avatar: "🎨" },
                  { rank: 2, name: "MagicMaker", series: 8, followers: "38K", avatar: "✨" },
                  { rank: 3, name: "StarGazer", series: 15, followers: "52K", avatar: "🌟" },
                ].map(creator => (
                  <div key={creator.rank} className="flex items-center gap-4 p-4 bg-surface rounded-xl border border-border">
                    <span className={`text-2xl font-bold ${
                      creator.rank === 1 ? "text-yellow-500" : 
                      creator.rank === 2 ? "text-gray-400" : "text-amber-600"
                    }`}>
                      #{creator.rank}
                    </span>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl">
                      {creator.avatar}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{creator.name}</h3>
                      <p className="text-sm text-muted">{creator.series} series • {creator.followers} followers</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* Bottom Navigation - Mobile */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border">
        <div className="flex items-center justify-around h-16">
          {[
            { icon: <PlayIcon />, label: "Home", href: "/", active: true },
            { icon: <TvIcon />, label: "TV", href: "/tv" },
            { icon: <StudioIcon />, label: "Create", href: "/studio" },
            { icon: <MarketIcon />, label: "Market", href: "/marketplace" },
            { icon: <TrophyIcon />, label: "Compete", href: "/tournaments" },
          ].map(item => (
            <Link 
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-2 ${
                item.active ? "text-primary" : "text-muted"
              }`}
            >
              {item.icon}
              <span className="text-xs">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
