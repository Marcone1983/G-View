"use client";

import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🏆 Leaderboard</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8">Classifica Creator</h2>
          
          <div className="bg-surface rounded-xl border border-border overflow-hidden">
            <div className="grid grid-cols-4 gap-4 p-6 bg-background border-b border-border font-bold text-foreground">
              <div>Posizione</div>
              <div>Creator</div>
              <div>Punti</div>
              <div>Storie</div>
            </div>
            
            <div className="divide-y divide-border">
              <div className="grid grid-cols-4 gap-4 p-6 items-center hover:bg-background/50 transition-colors">
                <div className="text-2xl font-bold text-primary">🥇</div>
                <div className="text-foreground font-medium">Nessun creator</div>
                <div className="text-muted">0</div>
                <div className="text-muted">0</div>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-background rounded-lg border border-border">
            <p className="text-sm text-muted">
              <strong>Come salire in classifica:</strong> Crea storie di qualità, ricevi voti dalla community e partecipa ai tornei mensili.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
