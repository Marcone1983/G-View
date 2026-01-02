"use client";

import { useState } from "react";
import Link from "next/link";

// Icons
const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

// Types
interface Creator {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  points: number;
  series: number;
  sales: number;
  followers: string;
  badges: string[];
  change: "up" | "down" | "same";
  changeAmount: number;
}

// Sample data
const creators: Creator[] = [
  { id: "1", rank: 1, name: "CyberArtist", avatar: "🎨", points: 15420, series: 12, sales: 234, followers: "45.2K", badges: ["🏆", "⭐", "🔥"], change: "same", changeAmount: 0 },
  { id: "2", rank: 2, name: "FantasyMaster", avatar: "🐉", points: 14890, series: 8, sales: 198, followers: "38.7K", badges: ["🥈", "⭐"], change: "up", changeAmount: 2 },
  { id: "3", rank: 3, name: "NeonVision", avatar: "💜", points: 13560, series: 15, sales: 167, followers: "32.1K", badges: ["🥉", "🔥"], change: "down", changeAmount: 1 },
  { id: "4", rank: 4, name: "SpaceExplorer", avatar: "🚀", points: 12340, series: 6, sales: 145, followers: "28.9K", badges: ["⭐"], change: "up", changeAmount: 3 },
  { id: "5", rank: 5, name: "OceanDreamer", avatar: "🌊", points: 11780, series: 9, sales: 132, followers: "25.4K", badges: ["🔥"], change: "same", changeAmount: 0 },
  { id: "6", rank: 6, name: "MysticForest", avatar: "🌲", points: 10920, series: 7, sales: 118, followers: "22.8K", badges: [], change: "up", changeAmount: 1 },
  { id: "7", rank: 7, name: "TechVision", avatar: "🤖", points: 10450, series: 11, sales: 105, followers: "20.1K", badges: [], change: "down", changeAmount: 2 },
  { id: "8", rank: 8, name: "SunsetArt", avatar: "🌅", points: 9870, series: 5, sales: 98, followers: "18.5K", badges: [], change: "up", changeAmount: 4 },
  { id: "9", rank: 9, name: "NightOwl", avatar: "🦉", points: 9340, series: 8, sales: 87, followers: "16.2K", badges: [], change: "same", changeAmount: 0 },
  { id: "10", rank: 10, name: "CrystalMind", avatar: "💎", points: 8920, series: 4, sales: 76, followers: "14.8K", badges: [], change: "down", changeAmount: 3 },
];

const timeFilters = ["All Time", "This Year", "This Month", "This Week"];
const categoryFilters = ["Overall", "Most Sales", "Most Series", "Most Followers"];

export default function LeaderboardPage() {
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [categoryFilter, setCategoryFilter] = useState("Overall");

  // Get rank style
  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1: return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white";
      case 2: return "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800";
      case 3: return "bg-gradient-to-r from-orange-400 to-orange-600 text-white";
      default: return "bg-surface text-muted";
    }
  };

  // Get change indicator
  const getChangeIndicator = (change: "up" | "down" | "same", amount: number) => {
    if (change === "same") return <span className="text-muted">-</span>;
    if (change === "up") return <span className="text-success">↑{amount}</span>;
    return <span className="text-error">↓{amount}</span>;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🏅 Leaderboard</h1>
        </div>
      </header>

      <main className="pt-16 pb-8 max-w-7xl mx-auto px-4">
        {/* Top 3 Podium */}
        <section className="py-8">
          <div className="flex items-end justify-center gap-4">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-4xl mb-2 border-4 border-gray-300">
                {creators[1].avatar}
              </div>
              <span className="text-2xl mb-1">🥈</span>
              <p className="font-semibold text-foreground">{creators[1].name}</p>
              <p className="text-sm text-muted">{creators[1].points.toLocaleString()} pts</p>
              <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-t from-gray-400 to-gray-300 rounded-t-lg mt-4" />
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center -mt-8">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-5xl mb-2 border-4 border-yellow-400 shadow-lg shadow-yellow-400/30">
                {creators[0].avatar}
              </div>
              <span className="text-3xl mb-1">🏆</span>
              <p className="font-bold text-lg text-foreground">{creators[0].name}</p>
              <p className="text-sm text-muted">{creators[0].points.toLocaleString()} pts</p>
              <div className="flex gap-1 mt-1">
                {creators[0].badges.map((badge, i) => (
                  <span key={i} className="text-lg">{badge}</span>
                ))}
              </div>
              <div className="w-28 h-32 md:w-40 md:h-40 bg-gradient-to-t from-yellow-500 to-yellow-400 rounded-t-lg mt-4" />
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-4xl mb-2 border-4 border-orange-400">
                {creators[2].avatar}
              </div>
              <span className="text-2xl mb-1">🥉</span>
              <p className="font-semibold text-foreground">{creators[2].name}</p>
              <p className="text-sm text-muted">{creators[2].points.toLocaleString()} pts</p>
              <div className="w-24 h-20 md:w-32 md:h-24 bg-gradient-to-t from-orange-500 to-orange-400 rounded-t-lg mt-4" />
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {timeFilters.map(filter => (
              <button
                key={filter}
                onClick={() => setTimeFilter(filter)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                  timeFilter === filter
                    ? "bg-primary text-white"
                    : "bg-surface text-muted hover:text-foreground"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:ml-auto">
            {categoryFilters.map(filter => (
              <button
                key={filter}
                onClick={() => setCategoryFilter(filter)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                  categoryFilter === filter
                    ? "bg-secondary text-white"
                    : "bg-surface text-muted hover:text-foreground"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {/* Full Leaderboard Table */}
        <section className="bg-surface rounded-xl border border-border overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-background/50 border-b border-border text-sm font-semibold text-muted">
            <div className="col-span-1">Rank</div>
            <div className="col-span-4">Creator</div>
            <div className="col-span-2 text-center">Points</div>
            <div className="col-span-1 text-center">Series</div>
            <div className="col-span-1 text-center">Sales</div>
            <div className="col-span-2 text-center">Followers</div>
            <div className="col-span-1 text-center">Change</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-border">
            {creators.map(creator => (
              <div 
                key={creator.id}
                className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-background/50 transition-colors"
              >
                {/* Rank */}
                <div className="col-span-2 md:col-span-1">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${getRankStyle(creator.rank)}`}>
                    {creator.rank}
                  </span>
                </div>

                {/* Creator */}
                <div className="col-span-10 md:col-span-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
                    {creator.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{creator.name}</p>
                    <div className="flex gap-1">
                      {creator.badges.map((badge, i) => (
                        <span key={i} className="text-sm">{badge}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Points */}
                <div className="col-span-4 md:col-span-2 text-center">
                  <span className="font-bold text-foreground">{creator.points.toLocaleString()}</span>
                  <span className="text-xs text-muted ml-1 md:hidden">pts</span>
                </div>

                {/* Series */}
                <div className="col-span-2 md:col-span-1 text-center text-muted">
                  {creator.series}
                </div>

                {/* Sales */}
                <div className="col-span-2 md:col-span-1 text-center text-muted">
                  {creator.sales}
                </div>

                {/* Followers */}
                <div className="col-span-2 md:col-span-2 text-center text-muted">
                  {creator.followers}
                </div>

                {/* Change */}
                <div className="col-span-2 md:col-span-1 text-center text-sm">
                  {getChangeIndicator(creator.change, creator.changeAmount)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Cards */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <div className="bg-surface rounded-xl border border-border p-4 text-center">
            <p className="text-3xl font-bold text-foreground">1,247</p>
            <p className="text-sm text-muted">Total Creators</p>
          </div>
          <div className="bg-surface rounded-xl border border-border p-4 text-center">
            <p className="text-3xl font-bold text-foreground">3,892</p>
            <p className="text-sm text-muted">Series Created</p>
          </div>
          <div className="bg-surface rounded-xl border border-border p-4 text-center">
            <p className="text-3xl font-bold text-foreground">$127K</p>
            <p className="text-sm text-muted">Total Sales</p>
          </div>
          <div className="bg-surface rounded-xl border border-border p-4 text-center">
            <p className="text-3xl font-bold text-foreground">2.4M</p>
            <p className="text-sm text-muted">Total Views</p>
          </div>
        </section>

        {/* How Points Work */}
        <section className="mt-8 bg-surface rounded-xl border border-border p-6">
          <h3 className="text-xl font-bold text-foreground mb-4">📊 How Points Work</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-foreground mb-2">Creating Content</h4>
              <ul className="text-sm text-muted space-y-1">
                <li>+100 pts per episode published</li>
                <li>+500 pts per series completed</li>
                <li>+50 pts per 1K views</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">Marketplace</h4>
              <ul className="text-sm text-muted space-y-1">
                <li>+200 pts per sale</li>
                <li>+50 pts per rental</li>
                <li>+10 pts per positive review</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">Tournaments</h4>
              <ul className="text-sm text-muted space-y-1">
                <li>+1000 pts for 1st place</li>
                <li>+500 pts for 2nd place</li>
                <li>+250 pts for 3rd place</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
