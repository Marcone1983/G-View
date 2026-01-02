"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// Icons
const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

const TrophyIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
  </svg>
);

const PlayIcon = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const VoteIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
  </svg>
);

// Types
interface Tournament {
  id: string;
  title: string;
  theme: string;
  description: string;
  startDate: Date;
  endDate: Date;
  votingEndDate: Date;
  prize: string;
  participants: number;
  status: "upcoming" | "active" | "voting" | "ended";
  submissions: Submission[];
}

interface Submission {
  id: string;
  title: string;
  creator: string;
  creatorAvatar: string;
  thumbnail: string;
  votes: number;
  rank?: number;
}

// Sample data
const currentTournament: Tournament = {
  id: "jan2026",
  title: "January 2026 Championship",
  theme: "Future Cities",
  description: "Create an animated series set in a futuristic city. Show us your vision of urban life in 2100 - flying cars, vertical farms, AI companions, or dystopian megacities. Let your imagination run wild!",
  startDate: new Date("2026-01-01"),
  endDate: new Date("2026-01-20"),
  votingEndDate: new Date("2026-01-31"),
  prize: "🏆 Featured on Homepage + 500 GrowCoins",
  participants: 47,
  status: "active",
  submissions: [
    { id: "1", title: "Neo Tokyo 2100", creator: "CyberArtist", creatorAvatar: "🎨", thumbnail: "https://picsum.photos/seed/neo1/400/225", votes: 234, rank: 1 },
    { id: "2", title: "Vertical Gardens", creator: "EcoVision", creatorAvatar: "🌱", thumbnail: "https://picsum.photos/seed/eco1/400/225", votes: 198, rank: 2 },
    { id: "3", title: "Cloud City", creator: "SkyBuilder", creatorAvatar: "☁️", thumbnail: "https://picsum.photos/seed/cloud1/400/225", votes: 156, rank: 3 },
    { id: "4", title: "Underground Metro", creator: "SubwayStories", creatorAvatar: "🚇", thumbnail: "https://picsum.photos/seed/metro1/400/225", votes: 134 },
    { id: "5", title: "Solar Punk City", creator: "GreenFuture", creatorAvatar: "☀️", thumbnail: "https://picsum.photos/seed/solar1/400/225", votes: 112 },
    { id: "6", title: "Neon District", creator: "NightOwl", creatorAvatar: "🦉", thumbnail: "https://picsum.photos/seed/neon2/400/225", votes: 98 },
  ],
};

const pastTournaments: Tournament[] = [
  {
    id: "dec2025",
    title: "December 2025 Championship",
    theme: "Winter Wonderland",
    description: "Holiday-themed animated series",
    startDate: new Date("2025-12-01"),
    endDate: new Date("2025-12-20"),
    votingEndDate: new Date("2025-12-31"),
    prize: "🏆 Featured + 500 GrowCoins",
    participants: 62,
    status: "ended",
    submissions: [
      { id: "d1", title: "Frozen Dreams", creator: "IceQueen", creatorAvatar: "❄️", thumbnail: "https://picsum.photos/seed/frozen1/400/225", votes: 456, rank: 1 },
      { id: "d2", title: "Northern Lights", creator: "AuroraArt", creatorAvatar: "🌌", thumbnail: "https://picsum.photos/seed/aurora1/400/225", votes: 398, rank: 2 },
      { id: "d3", title: "Cozy Cabin", creator: "WarmHeart", creatorAvatar: "🏠", thumbnail: "https://picsum.photos/seed/cabin1/400/225", votes: 312, rank: 3 },
    ],
  },
  {
    id: "nov2025",
    title: "November 2025 Championship",
    theme: "Underwater Worlds",
    description: "Explore the depths of the ocean",
    startDate: new Date("2025-11-01"),
    endDate: new Date("2025-11-20"),
    votingEndDate: new Date("2025-11-30"),
    prize: "🏆 Featured + 500 GrowCoins",
    participants: 54,
    status: "ended",
    submissions: [
      { id: "n1", title: "Coral Kingdom", creator: "DeepDiver", creatorAvatar: "🐠", thumbnail: "https://picsum.photos/seed/coral1/400/225", votes: 523, rank: 1 },
    ],
  },
];

export default function TournamentsPage() {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [selectedTab, setSelectedTab] = useState<"current" | "past">("current");
  const [votedSubmissions, setVotedSubmissions] = useState<string[]>([]);

  // Countdown timer
  useEffect(() => {
    const targetDate = currentTournament.status === "active" 
      ? currentTournament.endDate 
      : currentTournament.votingEndDate;

    const updateCountdown = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff > 0) {
        setCountdown({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((diff % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Vote for submission
  const voteForSubmission = (submissionId: string) => {
    if (votedSubmissions.includes(submissionId)) return;
    setVotedSubmissions([...votedSubmissions, submissionId]);
    // In real app, would call API
  };

  // Get rank badge
  const getRankBadge = (rank?: number) => {
    if (!rank) return null;
    const badges: Record<number, string> = {
      1: "🥇",
      2: "🥈",
      3: "🥉",
    };
    return badges[rank] || null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🏆 Tournaments</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        {/* Hero - Current Tournament */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20" />
          <div className="relative max-w-7xl mx-auto px-4 py-12">
            <div className="flex flex-col lg:flex-row gap-8 items-center">
              {/* Tournament Info */}
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full mb-4">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                  </span>
                  <span className="text-primary font-medium">Active Tournament</span>
                </div>

                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  {currentTournament.title}
                </h2>
                
                <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
                  <TrophyIcon />
                  <span className="text-xl text-foreground">Theme: {currentTournament.theme}</span>
                </div>

                <p className="text-muted max-w-xl mb-6">
                  {currentTournament.description}
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-6">
                  <span className="px-3 py-1 bg-surface rounded-full text-sm text-muted">
                    👥 {currentTournament.participants} participants
                  </span>
                  <span className="px-3 py-1 bg-surface rounded-full text-sm text-muted">
                    {currentTournament.prize}
                  </span>
                </div>

                <Link 
                  href="/studio"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-full font-medium transition-colors"
                >
                  <PlayIcon />
                  Submit Your Entry
                </Link>
              </div>

              {/* Countdown */}
              <div className="bg-surface/50 backdrop-blur rounded-2xl p-6 border border-border">
                <p className="text-center text-muted mb-4">
                  {currentTournament.status === "active" ? "Submission ends in" : "Voting ends in"}
                </p>
                <div className="flex gap-4">
                  {[
                    { value: countdown.days, label: "Days" },
                    { value: countdown.hours, label: "Hours" },
                    { value: countdown.minutes, label: "Min" },
                    { value: countdown.seconds, label: "Sec" },
                  ].map(item => (
                    <div key={item.label} className="text-center">
                      <div className="w-16 h-16 bg-background rounded-xl flex items-center justify-center mb-2">
                        <span className="text-2xl font-bold text-foreground">
                          {item.value.toString().padStart(2, "0")}
                        </span>
                      </div>
                      <span className="text-xs text-muted">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 mt-8">
          <div className="flex gap-4 border-b border-border">
            <button
              onClick={() => setSelectedTab("current")}
              className={`px-4 py-3 font-medium transition-colors ${
                selectedTab === "current"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Current Submissions ({currentTournament.submissions.length})
            </button>
            <button
              onClick={() => setSelectedTab("past")}
              className={`px-4 py-3 font-medium transition-colors ${
                selectedTab === "past"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Past Tournaments
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          {selectedTab === "current" ? (
            /* Current Submissions */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentTournament.submissions.map((submission, index) => (
                <div 
                  key={submission.id}
                  className="group bg-surface rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video">
                    <img 
                      src={submission.thumbnail} 
                      alt={submission.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    
                    {/* Rank badge */}
                    {submission.rank && (
                      <div className="absolute top-2 left-2 text-3xl">
                        {getRankBadge(submission.rank)}
                      </div>
                    )}

                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-primary/90 rounded-full p-3">
                        <PlayIcon />
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground truncate">{submission.title}</h3>
                    
                    {/* Creator */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-lg">{submission.creatorAvatar}</span>
                      <span className="text-sm text-muted">{submission.creator}</span>
                    </div>

                    {/* Votes */}
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-sm text-muted">
                        {submission.votes} votes
                      </span>
                      <button
                        onClick={() => voteForSubmission(submission.id)}
                        disabled={votedSubmissions.includes(submission.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                          votedSubmissions.includes(submission.id)
                            ? "bg-primary/20 text-primary cursor-default"
                            : "bg-primary hover:bg-primary/90 text-white"
                        }`}
                      >
                        <VoteIcon />
                        {votedSubmissions.includes(submission.id) ? "Voted" : "Vote"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Past Tournaments */
            <div className="space-y-8">
              {pastTournaments.map(tournament => (
                <div key={tournament.id} className="bg-surface rounded-xl border border-border p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{tournament.title}</h3>
                      <p className="text-muted">Theme: {tournament.theme}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-background rounded-full text-sm text-muted">
                        👥 {tournament.participants} participants
                      </span>
                      <span className="px-3 py-1 bg-success/20 text-success rounded-full text-sm">
                        Completed
                      </span>
                    </div>
                  </div>

                  {/* Winners */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {tournament.submissions.slice(0, 3).map(submission => (
                      <div 
                        key={submission.id}
                        className="flex items-center gap-3 p-3 bg-background rounded-lg"
                      >
                        <span className="text-2xl">{getRankBadge(submission.rank)}</span>
                        <img 
                          src={submission.thumbnail} 
                          alt={submission.title}
                          className="w-16 h-10 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{submission.title}</p>
                          <p className="text-sm text-muted">{submission.creator}</p>
                        </div>
                        <span className="text-sm text-muted">{submission.votes} votes</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rules Section */}
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-surface rounded-xl border border-border p-6">
            <h3 className="text-xl font-bold text-foreground mb-4">📋 Tournament Rules</h3>
            <div className="grid md:grid-cols-2 gap-6 text-muted">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Submission Guidelines</h4>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Series must be created using GView Studio</li>
                  <li>Minimum 3 episodes required</li>
                  <li>Content must follow the monthly theme</li>
                  <li>Original content only - no plagiarism</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Voting & Prizes</h4>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Each user can vote once per submission</li>
                  <li>Winners announced at month end</li>
                  <li>Top 3 get featured on homepage</li>
                  <li>1st place wins 500 GrowCoins</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
