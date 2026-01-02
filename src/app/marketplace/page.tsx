"use client";

import { useState } from "react";
import Link from "next/link";

// Icons
const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const CartIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg className="w-4 h-4" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const FilterIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);

// Types
interface Series {
  id: string;
  title: string;
  creator: string;
  creatorAvatar: string;
  thumbnail: string;
  price: number;
  rentPrice: number;
  rating: number;
  reviews: number;
  views: string;
  episodes: number;
  genre: string;
  description: string;
  purchaseType: "buy" | "rent" | "both";
}

// Sample data
const sampleSeries: Series[] = [
  {
    id: "1",
    title: "Neon Horizon",
    creator: "CyberArtist",
    creatorAvatar: "🎨",
    thumbnail: "https://picsum.photos/seed/neon1/400/225",
    price: 9.99,
    rentPrice: 2.99,
    rating: 4.8,
    reviews: 234,
    views: "125K",
    episodes: 8,
    genre: "Sci-Fi",
    description: "A cyberpunk adventure through neon-lit streets",
    purchaseType: "both",
  },
  {
    id: "2",
    title: "Dragon's Quest",
    creator: "FantasyMaster",
    creatorAvatar: "🐉",
    thumbnail: "https://picsum.photos/seed/dragon1/400/225",
    price: 14.99,
    rentPrice: 3.99,
    rating: 4.9,
    reviews: 567,
    views: "234K",
    episodes: 12,
    genre: "Fantasy",
    description: "Epic fantasy tale of heroes and dragons",
    purchaseType: "both",
  },
  {
    id: "3",
    title: "Urban Legends",
    creator: "CityStories",
    creatorAvatar: "🏙️",
    thumbnail: "https://picsum.photos/seed/urban1/400/225",
    price: 7.99,
    rentPrice: 1.99,
    rating: 4.5,
    reviews: 123,
    views: "67K",
    episodes: 6,
    genre: "Drama",
    description: "Stories from the heart of the city",
    purchaseType: "both",
  },
  {
    id: "4",
    title: "Space Explorers",
    creator: "GalaxyCreator",
    creatorAvatar: "🚀",
    thumbnail: "https://picsum.photos/seed/space1/400/225",
    price: 19.99,
    rentPrice: 4.99,
    rating: 4.7,
    reviews: 345,
    views: "189K",
    episodes: 15,
    genre: "Sci-Fi",
    description: "Journey through the cosmos",
    purchaseType: "buy",
  },
  {
    id: "5",
    title: "Mystic Forest",
    creator: "NatureArt",
    creatorAvatar: "🌲",
    thumbnail: "https://picsum.photos/seed/forest1/400/225",
    price: 11.99,
    rentPrice: 2.99,
    rating: 4.6,
    reviews: 189,
    views: "98K",
    episodes: 10,
    genre: "Fantasy",
    description: "Magical adventures in enchanted woods",
    purchaseType: "both",
  },
  {
    id: "6",
    title: "Robot Revolution",
    creator: "TechVision",
    creatorAvatar: "🤖",
    thumbnail: "https://picsum.photos/seed/robot1/400/225",
    price: 12.99,
    rentPrice: 3.49,
    rating: 4.4,
    reviews: 156,
    views: "78K",
    episodes: 8,
    genre: "Sci-Fi",
    description: "When machines gain consciousness",
    purchaseType: "rent",
  },
];

const genres = ["All", "Sci-Fi", "Fantasy", "Drama", "Action", "Comedy", "Horror", "Documentary"];
const sortOptions = ["Popular", "Newest", "Price: Low to High", "Price: High to Low", "Rating"];

export default function MarketplacePage() {
  const [series, setSeries] = useState<Series[]>(sampleSeries);
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [sortBy, setSortBy] = useState("Popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 50]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);

  // Filter and sort series
  const filteredSeries = series
    .filter(s => selectedGenre === "All" || s.genre === selectedGenre)
    .filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(s => s.price >= priceRange[0] && s.price <= priceRange[1])
    .sort((a, b) => {
      switch (sortBy) {
        case "Newest": return 0; // Would sort by date
        case "Price: Low to High": return a.price - b.price;
        case "Price: High to Low": return b.price - a.price;
        case "Rating": return b.rating - a.rating;
        default: return parseInt(b.views) - parseInt(a.views);
      }
    });

  // Render stars
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <StarIcon key={star} filled={star <= Math.round(rating)} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🛒 Marketplace</h1>
          
          {/* Search */}
          <div className="flex-1 max-w-xl ml-4">
            <input 
              type="text"
              placeholder="Search series..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 bg-surface border border-border rounded-full text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Filter toggle (mobile) */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden p-2 text-muted hover:text-foreground"
          >
            <FilterIcon />
          </button>
        </div>
      </header>

      <div className="pt-16 flex">
        {/* Sidebar - Filters */}
        <aside className={`${showFilters ? "block" : "hidden"} lg:block w-64 fixed left-0 top-16 bottom-0 bg-background border-r border-border p-4 overflow-y-auto z-40`}>
          {/* Genres */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted mb-3">Genre</h3>
            <div className="space-y-1">
              {genres.map(genre => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    selectedGenre === genre
                      ? "bg-primary/10 text-primary"
                      : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted mb-3">Price Range</h3>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max="50"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted mt-1">
                <span>$0</span>
                <span>${priceRange[1]}</span>
              </div>
            </div>
          </div>

          {/* Sort */}
          <div>
            <h3 className="text-sm font-semibold text-muted mb-3">Sort By</h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {sortOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          {/* Royalty Info */}
          <div className="mt-8 p-4 bg-primary/10 rounded-xl">
            <h4 className="font-semibold text-foreground mb-2">💰 Creator Royalties</h4>
            <p className="text-sm text-muted">
              Creators receive 95% of each sale. Platform fee: 5%
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 p-4">
          {/* Results header */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted">
              {filteredSeries.length} series found
            </p>
            <div className="hidden lg:block">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none"
              >
                {sortOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Series Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSeries.map(s => (
              <div 
                key={s.id}
                className="group bg-surface rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all cursor-pointer"
                onClick={() => setSelectedSeries(s)}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video">
                  <img 
                    src={s.thumbnail} 
                    alt={s.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-primary/90 rounded-full p-3">
                      <PlayIcon />
                    </div>
                  </div>

                  {/* Genre badge */}
                  <span className="absolute top-2 left-2 px-2 py-1 bg-black/60 text-white text-xs rounded">
                    {s.genre}
                  </span>

                  {/* Episodes */}
                  <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 text-white text-xs rounded">
                    {s.episodes} episodes
                  </span>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-foreground truncate">{s.title}</h3>
                  
                  {/* Creator */}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-lg">{s.creatorAvatar}</span>
                    <span className="text-sm text-muted">{s.creator}</span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="text-yellow-500">
                      {renderStars(s.rating)}
                    </div>
                    <span className="text-sm text-muted">({s.reviews})</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mt-3">
                    <div>
                      {s.purchaseType !== "rent" && (
                        <span className="text-lg font-bold text-foreground">${s.price}</span>
                      )}
                      {s.purchaseType === "both" && (
                        <span className="text-sm text-muted ml-2">or ${s.rentPrice}/rent</span>
                      )}
                      {s.purchaseType === "rent" && (
                        <span className="text-lg font-bold text-foreground">${s.rentPrice}/rent</span>
                      )}
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Add to cart logic
                      }}
                      className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                    >
                      <CartIcon />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {filteredSeries.length === 0 && (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🎬</span>
              <h3 className="text-xl font-semibold text-foreground mb-2">No series found</h3>
              <p className="text-muted">Try adjusting your filters</p>
            </div>
          )}
        </main>
      </div>

      {/* Series Detail Modal */}
      {selectedSeries && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedSeries(null)}
        >
          <div 
            className="bg-surface rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header image */}
            <div className="relative aspect-video">
              <img 
                src={selectedSeries.thumbnail} 
                alt={selectedSeries.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <button
                onClick={() => setSelectedSeries(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4">
                <span className="px-3 py-1 bg-primary text-white text-sm rounded-full">
                  {selectedSeries.genre}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">{selectedSeries.title}</h2>
              
              {/* Creator */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl">
                  {selectedSeries.creatorAvatar}
                </div>
                <div>
                  <p className="font-medium text-foreground">{selectedSeries.creator}</p>
                  <p className="text-sm text-muted">{selectedSeries.views} views</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="text-yellow-500">
                  {renderStars(selectedSeries.rating)}
                </div>
                <span className="text-foreground font-medium">{selectedSeries.rating}</span>
                <span className="text-muted">({selectedSeries.reviews} reviews)</span>
              </div>

              {/* Description */}
              <p className="text-muted mb-6">{selectedSeries.description}</p>

              {/* Episodes */}
              <p className="text-sm text-muted mb-6">
                📺 {selectedSeries.episodes} episodes
              </p>

              {/* Purchase options */}
              <div className="flex flex-col sm:flex-row gap-3">
                {selectedSeries.purchaseType !== "rent" && (
                  <button className="flex-1 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-colors">
                    Buy for ${selectedSeries.price}
                  </button>
                )}
                {selectedSeries.purchaseType !== "buy" && (
                  <button className="flex-1 py-3 bg-surface border border-primary text-primary hover:bg-primary/10 rounded-xl font-medium transition-colors">
                    Rent for ${selectedSeries.rentPrice}
                  </button>
                )}
              </div>

              {/* Platform fee notice */}
              <p className="text-xs text-muted text-center mt-4">
                💰 95% goes to the creator • 5% platform fee
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
